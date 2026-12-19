-- Atleta unido al equipo de su entrenador:
-- 1) puede enviarle también sus lesiones y, si lo activa, su alimentación (injury, food, water, mplan)
-- 2) recibe las lesiones y las fechas de su calendario que su entrenador le pone a él (injury, event propio).
--    Las competiciones del grupo le llegan dentro de cada sesión del plan (campo cd), así no recibe las de otros grupos.
create or replace function public.sl_athlete_push_rows(token text, rows jsonb)
 returns integer
 language plpgsql
 security definer
 set search_path to ''
as $function$
#variable_conflict use_column
declare l public.athlete_links; r jsonb; n integer := 0; ru bigint;
begin
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_push_rows.token);
  if not found then raise exception 'enlace no válido'; end if;
  if jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 500 then raise exception 'lote inválido'; end if;
  for r in select * from jsonb_array_elements(rows) loop
    if r->>'kind' not in ('jump', 'sprint', 'test', 'body', 'wellness', 'session', 'post', 'kudo', 'cmt', 'injury', 'food', 'water', 'mplan')
       or coalesce(r->>'id', '') !~ '^[A-Za-z0-9_-]{1,64}$' or coalesce(r->>'u', '') !~ '^\d{1,15}$' then continue; end if;
    ru := (r->>'u')::bigint;
    if coalesce((r->>'deleted')::boolean, false) then
      update public.items i set deleted = true, data = null, u = ru, updated_at = clock_timestamp()
        where i.team = l.team and i.id = r->>'id' and i.kind = r->>'kind' and i.data->>'athlete' = l.athlete and i.u < ru;
    else
      if jsonb_typeof(r->'data') <> 'object' or length((r->'data')::text) > 4000 then continue; end if;
      insert into public.items as i (team, id, kind, data, deleted, u)
        values (l.team, r->>'id', r->>'kind', (r->'data') || jsonb_build_object('athlete', l.athlete, 'id', r->>'id'), false, ru)
      on conflict (team, id) do update
        set data = excluded.data, deleted = false, u = excluded.u, updated_at = clock_timestamp()
        where i.kind = excluded.kind and i.data->>'athlete' = l.athlete and i.u < excluded.u;
    end if;
    n := n + 1;
  end loop;
  return n;
end $function$;

create or replace function public.sl_athlete_pull(token text)
 returns table(id text, kind text, data jsonb, u bigint)
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare l public.athlete_links;
begin
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_pull.token);
  if not found then raise exception 'enlace no válido'; end if;
  -- lo suyo (mediciones, plan, 1RM, mensajes y lesiones), las rutinas del equipo (plantillas),
  -- su calendario y su propio equipo (nombre, deporte y logo)
  return query
    select i.id, i.kind, i.data, i.u from public.items i
    where i.team = l.team and not i.deleted
      and ((i.data->>'athlete' = l.athlete and i.kind in ('jump', 'sprint', 'test', 'wellness', 'session', 'body', 'plan', 'rm', 'note', 'injury', 'event'))
        or i.kind = 'routine'
        or (i.kind = 'group' and i.id = (select a.data->>'grp' from public.items a
              where a.team = l.team and a.id = l.athlete and a.kind = 'athlete' and not a.deleted)))
    order by i.u;
end $function$;
