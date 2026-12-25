-- Mensualidades del club: el entrenador principal anota quién pagó cada mes. Es solo un registro; Ímpetu no cobra ni mueve dinero.
--
-- Van en su propia tabla y no en public.items a propósito: todo lo que baja la app de un ayudante, de quien «solo ve», de un
-- enlace de solo lectura o de un atleta sale de items, así que nada de aquí les puede llegar. Solo entra quien tiene el código
-- de sincronización del equipo (el entrenador principal en sus teléfonos).
create table if not exists public.cuotas (
  team text not null references public.teams(team) on delete cascade,   -- al borrar la cuenta o el equipo se borran también
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,120}$'),
  data jsonb,
  deleted boolean not null default false,
  u bigint not null,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (team, id),
  check (data is null or octet_length(data::text) <= 6000)
);
create index if not exists cuotas_team_upd on public.cuotas (team, updated_at);
alter table public.cuotas enable row level security;
revoke all on public.cuotas from public, anon, authenticated;

create or replace function public.sl_cuotas_push(code text, rows jsonb) returns integer
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code); n integer;
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  if jsonb_typeof(rows) is distinct from 'array' or jsonb_array_length(rows) > 1000 then raise exception 'lote inválido'; end if;
  insert into public.cuotas as c (team, id, data, deleted, u)
    select distinct on (r->>'id') t, r->>'id',
      case when coalesce((r->>'deleted')::boolean, false) then null else r->'data' end,
      coalesce((r->>'deleted')::boolean, false), (r->>'u')::bigint
    from jsonb_array_elements(rows) r
    where coalesce((r->>'deleted')::boolean, false) or jsonb_typeof(r->'data') = 'object'
    order by r->>'id', (r->>'u')::bigint desc
  on conflict (team, id) do update set data = excluded.data, deleted = excluded.deleted, u = excluded.u, updated_at = clock_timestamp()
    where c.u < excluded.u;
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.sl_cuotas_pull(code text, since timestamptz)
returns table(id text, data jsonb, deleted boolean, u bigint, updated_at timestamptz)
language plpgsql stable security definer set search_path to '' as $$
declare t text := public.sl_team_key(code);
begin
  if not exists (select 1 from public.teams x where x.team = t) then raise exception 'equipo no encontrado'; end if;
  return query select c.id, c.data, c.deleted, c.u, c.updated_at from public.cuotas c
    where c.team = t and c.updated_at > since - interval '5 minutes' order by c.updated_at;   -- se repiten 5 minutos, como en sl_pull
end $$;
revoke execute on function public.sl_cuotas_push(text, jsonb), public.sl_cuotas_pull(text, timestamptz) from public;
grant execute on function public.sl_cuotas_push(text, jsonb), public.sl_cuotas_pull(text, timestamptz) to anon, authenticated;

-- Pasar el mando: igual que en entrenadores_equipo.sql, más las mensualidades (pasan al nuevo entrenador principal)
create or replace function public.sl_coach_transfer(code text, id text, newcode text, mytoken text, myname text) returns text
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code); nk text := public.sl_team_key(newcode); c public.coach_links; me text := public.sl_rid();
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  select * into c from public.coach_links x where x.team = t and x.id = sl_coach_transfer.id;
  if not found then raise exception 'entrenador no encontrado'; end if;
  if c.promo is not null then raise exception 'ya hay un traspaso pendiente'; end if;
  if newcode is null or length(regexp_replace(newcode, '[^A-Za-z0-9]', '', 'g')) < 12 then raise exception 'código demasiado corto'; end if;
  if mytoken is null or length(mytoken) < 24 then raise exception 'clave demasiado corta'; end if;
  insert into public.teams (team) values (nk);
  update public.items set team = nk where team = t;
  update public.cuotas set team = nk where team = t;
  update public.athlete_links set team = nk where team = t;
  update public.athlete_owners set team = nk where team = t;
  update public.invites set team = nk where team = t;
  update public.ro_links set team = nk where team = t;
  update public.coach_links set team = nk where team = t;
  update public.coach_invites set team = nk where team = t;
  update public.team_meta set team = nk where team = t;
  delete from public.teams where team = t;
  update public.coach_links x set promo = upper(trim(newcode)) where x.id = c.id;
  insert into public.coach_links (id, token, team, name, role, grps)
    values (me, public.sl_team_key(mytoken), nk, left(coalesce(nullif(trim(myname), ''), 'Entrenador'), 60), 'ayudante', null);
  insert into public.team_meta (team, head) values (nk, c.name) on conflict (team) do update set head = excluded.head;
  return me;
end $$;
