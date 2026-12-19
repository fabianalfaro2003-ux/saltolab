-- Varios entrenadores por equipo: el principal (quien tiene el código de sincronización) invita a ayudantes y a
-- entrenadores que solo ven. Cada uno entra con su propia clave; el servidor decide qué puede ver y cambiar.
--
-- Ayudante: ve a los atletas de los equipos que le asigne el principal (o de todos) y puede registrar saltos, sprints,
-- tests, bienestar, sesiones, lesiones y notas, crear sus propias clases y planes, y preparar la clase de una sesión que
-- ya está en el plan (sin cambiar tipo, minutos, RPE ni fase). Puede añadir atletas a sus equipos y corregir sus datos.
-- No puede: borrar atletas ni cambiarlos de equipo, tocar equipos, el macrociclo ni la planificación del principal,
-- cambiar ni borrar lo que registró otro entrenador o el propio atleta, invitar atletas ni entrenadores.
-- Solo ver: ve lo mismo que un ayudante y no cambia nada.

create table if not exists public.coach_links (
  id text primary key,
  token text not null unique,
  team text not null references public.teams(team) on delete cascade,
  name text not null,
  role text not null check (role in ('ayudante', 'lector')),
  grps text[],
  promo text,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create index if not exists coach_links_team on public.coach_links(team);

create table if not exists public.coach_invites (
  id text primary key,
  token text not null unique,
  team text not null references public.teams(team) on delete cascade,
  name text not null,
  role text not null check (role in ('ayudante', 'lector')),
  grps text[],
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index if not exists coach_invites_team on public.coach_invites(team);

create table if not exists public.team_meta (
  team text primary key references public.teams(team) on delete cascade,
  head text
);

alter table public.coach_links enable row level security;
alter table public.coach_invites enable row level security;
alter table public.team_meta enable row level security;
revoke all on public.coach_links, public.coach_invites, public.team_meta from anon, authenticated;

-- ---------- ayudas ----------
create or replace function public.sl_rid() returns text language sql volatile set search_path to '' as $$
  select substr(encode(extensions.gen_random_bytes(8), 'hex'), 1, 12)
$$;

create or replace function public.sl_c_grps(g text[]) returns text[] language plpgsql immutable set search_path to '' as $$
begin
  if g is null or cardinality(g) = 0 then return null; end if;
  if cardinality(g) > 50 or exists (select 1 from unnest(g) x where x !~ '^[A-Za-z0-9_-]{1,64}$') then raise exception 'equipos no válidos'; end if;
  return g;
end $$;

create or replace function public.sl_c_link(tok text) returns public.coach_links language plpgsql security definer set search_path to '' as $$
declare l public.coach_links;
begin
  select * into l from public.coach_links x where x.token = public.sl_team_key(tok);
  if not found then raise exception 'acceso retirado'; end if;
  if l.seen_at < now() - interval '1 hour' then update public.coach_links set seen_at = now() where id = l.id; end if;
  return l;
end $$;

-- el atleta (o la fila) está en un equipo que este entrenador puede ver
create or replace function public.sl_c_ve_ath(l public.coach_links, ath text) returns boolean language sql stable security definer set search_path to '' as $$
  select l.grps is null or ath is null or ath = 'equipo'
    or exists (select 1 from public.items a where a.team = l.team and a.id = ath and a.kind = 'athlete' and not a.deleted and a.data->>'grp' = any(l.grps))
$$;

create or replace function public.sl_c_ve(l public.coach_links, i public.items) returns boolean language sql stable security definer set search_path to '' as $$
  select l.grps is null
    or case i.kind
      when 'athlete' then i.data->>'grp' = any(l.grps)
      when 'group' then i.id = any(l.grps)
      else public.sl_c_ve_ath(l, i.data->>'athlete') end
$$;

-- ---------- lo que hace el principal (con el código de sincronización) ----------
create or replace function public.sl_coach_list(code text, head text default null) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code);
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  if nullif(trim(head), '') is not null then
    insert into public.team_meta (team, head) values (t, left(trim(head), 60)) on conflict (team) do update set head = excluded.head;
  end if;
  delete from public.coach_invites v where v.team = t and v.expires_at < now();
  return jsonb_build_object(
    'coaches', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'role', c.role, 'grps', c.grps, 'seen', c.seen_at,
        'pend', c.promo is not null) order by c.created_at) from public.coach_links c where c.team = t), '[]'::jsonb),
    'invites', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'name', v.name, 'role', v.role, 'grps', v.grps, 'exp', v.expires_at)
        order by v.created_at) from public.coach_invites v where v.team = t), '[]'::jsonb));
end $$;

create or replace function public.sl_coach_invite(code text, invite text, name text, role text, grps text[]) returns text
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code); i text := public.sl_rid();
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  if invite is null or length(regexp_replace(invite, '[^A-Za-z0-9]', '', 'g')) < 16 then raise exception 'código demasiado corto'; end if;
  if role not in ('ayudante', 'lector') then raise exception 'rol no válido'; end if;
  if nullif(trim(name), '') is null then raise exception 'falta el nombre'; end if;
  if (select count(*) from public.coach_links c where c.team = t) + (select count(*) from public.coach_invites v where v.team = t and v.expires_at > now()) >= 30
    then raise exception 'demasiados entrenadores'; end if;
  insert into public.coach_invites (id, token, team, name, role, grps)
    values (i, public.sl_team_key(invite), t, left(trim(name), 60), role, public.sl_c_grps(grps));
  return i;
end $$;

create or replace function public.sl_coach_invite_del(code text, id text) returns void
language plpgsql security definer set search_path to '' as $$
begin
  delete from public.coach_invites v where v.team = public.sl_team_key(code) and v.id = sl_coach_invite_del.id;
end $$;

create or replace function public.sl_coach_set(code text, id text, role text, grps text[]) returns void
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code);
begin
  if role not in ('ayudante', 'lector') then raise exception 'rol no válido'; end if;
  update public.coach_links c set role = sl_coach_set.role, grps = public.sl_c_grps(sl_coach_set.grps)
    where c.team = t and c.id = sl_coach_set.id;
  if not found then raise exception 'entrenador no encontrado'; end if;
end $$;

create or replace function public.sl_coach_remove(code text, id text) returns void
language plpgsql security definer set search_path to '' as $$
begin
  delete from public.coach_links c where c.team = public.sl_team_key(code) and c.id = sl_coach_remove.id;
  if not found then raise exception 'entrenador no encontrado'; end if;
end $$;

-- Pasar el mando: el equipo cambia de código (el anterior deja de servir en todos los teléfonos), el elegido recibe el
-- código nuevo la próxima vez que abra la app y quien era principal queda como ayudante con su propia clave.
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

-- ---------- lo que hace cada entrenador invitado (con su propia clave) ----------
create or replace function public.sl_coach_invite_info(invite text) returns jsonb
language plpgsql stable security definer set search_path to '' as $$
declare v public.coach_invites;
begin
  select * into v from public.coach_invites x where x.token = public.sl_team_key(invite) and x.expires_at > now();
  if not found then raise exception 'invitación no válida'; end if;
  return jsonb_build_object('role', v.role, 'head', (select m.head from public.team_meta m where m.team = v.team), 'name', v.name);
end $$;

create or replace function public.sl_coach_join(invite text, token text, name text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare v public.coach_invites; i text := public.sl_rid();
begin
  select * into v from public.coach_invites x where x.token = public.sl_team_key(invite) and x.expires_at > now();
  if not found then raise exception 'invitación no válida'; end if;
  if token is null or length(token) < 24 then raise exception 'clave demasiado corta'; end if;
  delete from public.coach_invites x where x.id = v.id;
  insert into public.coach_links (id, token, team, name, role, grps)
    values (i, public.sl_team_key(token), v.team, left(coalesce(nullif(trim(name), ''), v.name), 60), v.role, v.grps);
  return jsonb_build_object('id', i, 'role', v.role, 'grps', v.grps, 'head', (select m.head from public.team_meta m where m.team = v.team));
end $$;

-- su rol y equipos actuales; si le pasaron el mando, recibe una sola vez el código nuevo y deja de usar su clave
create or replace function public.sl_c_info(token text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare l public.coach_links := public.sl_c_link(token); h text;
begin
  select m.head into h from public.team_meta m where m.team = l.team;
  if l.promo is not null then
    delete from public.coach_links where id = l.id;
    return jsonb_build_object('promo', l.promo);
  end if;
  return jsonb_build_object('id', l.id, 'role', l.role, 'grps', l.grps, 'name', l.name, 'head', h);
end $$;

create or replace function public.sl_c_leave(token text) returns void
language plpgsql security definer set search_path to '' as $$
begin
  delete from public.coach_links where token = public.sl_team_key(sl_c_leave.token);
end $$;

create or replace function public.sl_c_pull(token text, since timestamptz)
returns table(id text, kind text, data jsonb, deleted boolean, u bigint, updated_at timestamptz)
language plpgsql security definer set search_path to '' as $$
declare l public.coach_links := public.sl_c_link(token);
begin
  return query
    select i.id, i.kind,
      case when i.deleted or not public.sl_c_ve(l, i) then null else i.data end,
      -- un atleta de otro equipo llega como borrado, así desaparece si lo cambiaron de equipo
      i.deleted or (i.kind = 'athlete' and not public.sl_c_ve(l, i)),
      i.u, i.updated_at
    from public.items i
    where i.team = l.team and i.updated_at > since - interval '5 minutes'
      and (i.deleted or i.kind = 'athlete' or public.sl_c_ve(l, i))
    order by i.updated_at;
end $$;

-- lo que hay ahora en el servidor de estas filas (para deshacer en el teléfono un cambio no permitido)
create or replace function public.sl_c_get(token text, ids text[])
returns table(id text, kind text, data jsonb, deleted boolean, u bigint, updated_at timestamptz)
language plpgsql security definer set search_path to '' as $$
declare l public.coach_links := public.sl_c_link(token);
begin
  if cardinality(ids) > 1000 then raise exception 'lote inválido'; end if;
  return query
    select i.id, i.kind, case when i.deleted or not public.sl_c_ve(l, i) then null else i.data end,
      i.deleted or not public.sl_c_ve(l, i), i.u, i.updated_at
    from public.items i where i.team = l.team and i.id = any(ids);
end $$;

create or replace function public.sl_c_push(token text, rows jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
#variable_conflict use_column
declare
  l public.coach_links := public.sl_c_link(token);
  r jsonb; o public.items; ok boolean; del boolean; ru bigint; rid text; rk text; d jsonb; ath text; mine boolean;
  n integer := 0; rej text[] := '{}';
  -- lo que define una sesión del plan: un ayudante puede prepararle la clase, no cambiarla
  pk text[] := array['athlete', 'date', 'type', 'min', 'rpe', 'f', 'ds', 'cd', 'rt'];
begin
  if l.role <> 'ayudante' then raise exception 'solo lectura'; end if;
  if jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 1000 then raise exception 'lote inválido'; end if;
  for r in select * from jsonb_array_elements(rows) loop
    rid := r->>'id'; rk := r->>'kind'; del := coalesce((r->>'deleted')::boolean, false);
    if coalesce(rid, '') !~ '^[A-Za-z0-9_-]{1,64}$' or coalesce(r->>'u', '') !~ '^\d{1,15}$' then continue; end if;
    ru := (r->>'u')::bigint; d := case when del then null else r->'data' end;
    if not del and jsonb_typeof(d) is distinct from 'object' then rej := rej || rid; continue; end if;
    select * into o from public.items i where i.team = l.team and i.id = rid;
    if found and not public.sl_c_ve(l, o) and (o.deleted or o.kind <> 'athlete') then continue; end if;   -- fuera de sus equipos: se ignora
    if found and o.u >= ru then continue; end if;   -- ya hay algo más nuevo: llegará al bajar
    ok := false; mine := coalesce(found and not o.deleted and o.data->>'by' = l.id, false);
    if rk = 'group' then ok := false;
    elsif rk = 'cfg' then ok := rid = 'cfg_mis_' || l.id and not del;
    elsif rk = 'athlete' then
      ok := not del and (l.grps is null or d->>'grp' = any(l.grps))
        and (not found or (o.kind = 'athlete' and not o.deleted and (o.data->>'grp') is not distinct from (d->>'grp')));
    else
      ath := coalesce(d->>'athlete', o.data->>'athlete');
      ok := public.sl_c_ve_ath(l, ath) and (not found or o.kind = rk);
      if ok and found and not o.deleted and not mine then
        ok := rk = 'plan' and not del
          and (select coalesce(jsonb_object_agg(k, o.data->k), '{}') from unnest(pk) k where o.data ? k)
            = (select coalesce(jsonb_object_agg(k, d->k), '{}') from unnest(pk) k where d ? k);
      end if;
    end if;
    if not ok then rej := rej || rid; continue; end if;
    -- quien lo creó queda anotado: así solo él (o el principal) puede cambiarlo después
    if d is not null then
      if not found or o.deleted or mine then d := d || jsonb_build_object('by', l.id);
      elsif o.data ? 'by' then d := d || jsonb_build_object('by', o.data->'by');
      else d := d - 'by'; end if;
    end if;
    begin
      insert into public.items as i (team, id, kind, data, deleted, u) values (l.team, rid, rk, d, del, ru)
        on conflict (team, id) do update set kind = excluded.kind, data = excluded.data, deleted = excluded.deleted, u = excluded.u, updated_at = clock_timestamp()
        where i.u < excluded.u;
      n := n + 1;
    exception when check_violation or not_null_violation then rej := rej || rid;
    end;
  end loop;
  return jsonb_build_object('n', n, 'rej', to_jsonb(rej));
end $$;

revoke execute on function public.sl_c_link(text), public.sl_c_ve(public.coach_links, public.items), public.sl_c_ve_ath(public.coach_links, text),
  public.sl_rid(), public.sl_c_grps(text[]) from public, anon, authenticated;
