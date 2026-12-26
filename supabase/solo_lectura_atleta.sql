-- Código de solo lectura por atleta: una familia ve solo a su hijo (o a sus hijos, hasta 4), nunca a los demás del equipo.
-- Antes un código enseñaba todo el equipo. Los códigos de antes (aths nulo) dejan de entregar datos.
-- Nunca salen por aquí: el muro (post, kudo, cmt), los retos y segmentos, la planificación del entrenador (cfg) ni las mensualidades.
-- Se puede ejecutar dos veces.
alter table public.ro_links add column if not exists id text not null default replace(gen_random_uuid()::text, '-', '');
alter table public.ro_links add column if not exists aths text[];
alter table public.ro_links add column if not exists creado timestamptz not null default now();
alter table public.ro_links drop constraint if exists ro_links_team_key;
create index if not exists ro_links_team on public.ro_links (team);

-- ¿este registro es de alguno de estos atletas?
create or replace function public.sl_ro_ve(p_team text, p_aths text[], i public.items) returns boolean
language sql stable security definer set search_path to '' as $$
  select coalesce(case
    when i.deleted or i.data is null then false
    when i.kind = 'athlete' then i.id = any(p_aths)
    when i.kind = 'group' then exists (select 1 from public.items a where a.team = p_team and a.id = any(p_aths) and a.kind = 'athlete' and not a.deleted and a.data ->> 'grp' = i.id)
    when i.kind = 'event' then i.data ->> 'athlete' = any(p_aths)
      or (i.data ->> 'type' = 'Competición' and exists (select 1 from unnest(p_aths) x where public.sl_ev_toca(p_team, i.data, x)))
    when i.kind = 'routine' then exists (select 1 from public.items p where p.team = p_team and p.kind = 'plan' and not p.deleted and p.data ->> 'athlete' = any(p_aths) and p.data ->> 'rt' = i.id)
    when i.kind = 'att' then i.data -> 'all' ?| p_aths or i.data -> 'ids' ?| p_aths
    when i.kind in ('jump', 'sprint', 'test', 'body', 'session', 'wellness', 'goal', 'injury', 'plan', 'rm', 'note', 'food', 'water', 'mplan', 'video') then i.data ->> 'athlete' = any(p_aths)
    else false end, false)
$$;
revoke execute on function public.sl_ro_ve(text, text[], public.items) from public, anon, authenticated;

-- crear: solo quien tiene el código del entrenador principal
create or replace function public.sl_ro_mk(code text, token text, aths text[]) returns text
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code); r text; a text[];
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  if token is null or length(regexp_replace(token, '[^A-Za-z0-9]', '', 'g')) < 12 then raise exception 'código demasiado corto'; end if;
  select array_agg(distinct i.id) into a from public.items i where i.team = t and i.kind = 'athlete' and not i.deleted and i.id = any(sl_ro_mk.aths);
  if a is null then raise exception 'elige un atleta'; end if;
  if cardinality(a) > 4 then raise exception 'elige hasta 4 atletas'; end if;
  if (select count(*) from public.ro_links l where l.team = t) >= 500 then raise exception 'demasiados códigos: quita los que ya no uses'; end if;
  insert into public.ro_links (token, team, aths) values (public.sl_team_key(sl_ro_mk.token), t, a) returning ro_links.id into r;
  return r;
end $$;

create or replace function public.sl_ro_list(code text) returns jsonb
language plpgsql stable security definer set search_path to '' as $$
declare t text := public.sl_team_key(code);
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'aths', l.aths, 'creado', l.creado) order by l.creado desc) from public.ro_links l where l.team = t), '[]'::jsonb);
end $$;

create or replace function public.sl_ro_del(code text, id text) returns void
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code);
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  delete from public.ro_links l where l.team = t and l.id = sl_ro_del.id;
end $$;

-- las apps sin actualizar llaman a esta: siguen pudiendo quitar los códigos, pero ya no crear uno que enseñe todo el equipo
create or replace function public.sl_ro_set(code text, token text) returns void
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code);
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  if token is not null then raise exception 'cierra y abre Ímpetu para actualizarla: ahora cada código es de un atleta'; end if;
  delete from public.ro_links l where l.team = t;
end $$;

create or replace function public.sl_ro_pull(token text, since timestamptz)
 returns table(id text, kind text, data jsonb, deleted boolean, u bigint, updated_at timestamptz)
language plpgsql stable security definer set search_path to '' as $$
declare l public.ro_links; d timestamptz := since - interval '5 minutes'; nuevo boolean := since < '2001-01-01'; a text[];
begin
  select * into l from public.ro_links x where x.token = public.sl_team_key(sl_ro_pull.token);
  if not found then raise exception 'equipo no encontrado'; end if;
  select array_agg(i.id) into a from public.items i where i.team = l.team and i.kind = 'athlete' and not i.deleted and i.id = any(l.aths);
  if a is null then raise exception 'código retirado'; end if;   -- un código de antes, o sus atletas ya no están
  return query
    select i.id, i.kind,
      case when not v.ve then null
        when i.kind = 'att' then i.data   -- asistencia: solo se dice si fue el suyo
          || jsonb_build_object('ids', (select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements_text(i.data -> 'ids') x where x = any(a)))
          || jsonb_build_object('all', (select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements_text(coalesce(i.data -> 'all', '[]'::jsonb)) x where x = any(a)))
        else i.data end,
      not v.ve, i.u, i.updated_at
    from public.items i cross join lateral (select public.sl_ro_ve(l.team, a, i) ve) v
    where i.team = l.team and i.kind not in ('cfg', 'post', 'kudo', 'cmt', 'chal', 'seg')
      and (i.updated_at > d
        -- una rutina vieja que se acaba de poner en su plan
        or (i.kind = 'routine' and exists (select 1 from public.items p where p.team = l.team and p.kind = 'plan' and not p.deleted and p.updated_at > d and p.data ->> 'athlete' = any(a) and p.data ->> 'rt' = i.id)))
      -- lo que no es suyo no sale; de lo borrado, y de un evento que dejó de tocarle, sale solo la marca (sin datos)
      and (v.ve or not nuevo and (i.deleted or i.kind = 'event'))
    order by i.updated_at;
end $$;

revoke execute on function public.sl_ro_mk(text, text, text[]), public.sl_ro_list(text), public.sl_ro_del(text, text), public.sl_ro_set(text, text), public.sl_ro_pull(text, timestamptz) from public;
grant execute on function public.sl_ro_mk(text, text, text[]), public.sl_ro_list(text), public.sl_ro_del(text, text), public.sl_ro_set(text, text), public.sl_ro_pull(text, timestamptz) to anon, authenticated, service_role;

-- los vídeos: con este código solo se abren los de sus atletas. Se parchea la función tal como esté, para no pisar otros cambios
do $$
declare f text := pg_get_functiondef('public.sl_video_acc(text,text,text)'::regprocedure);
  a constant text := $x$from public.ro_links x where x.token = public.sl_team_key(tok);$x$;
begin
  if position('x.aths' in f) > 0 then return; end if;
  if position(a in f) = 0 then raise exception 'sl_video_acc cambió: revisar antes de aplicar'; end if;
  execute replace(f, a, $x$from public.ro_links x where x.token = public.sl_team_key(tok) and ath = any(x.aths);$x$);
end $$;
