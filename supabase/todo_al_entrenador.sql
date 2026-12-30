-- Todo lo que el atleta registra le llega a su entrenador, y el entrenador se entera cuando llega algo nuevo.
-- 1) El atleta unido a un equipo puede enviar también sus metas (goal) y sus 1RM (rm). Lo demás ya viajaba.
-- 2) Lo que escribe el propio atleta queda marcado con o = 'a' (origen: atleta). Con eso la app del entrenador
--    sabe qué es una novedad que llegó del teléfono de un atleta y qué midió él mismo.
-- 3) Aviso nuevo al teléfono del entrenador (tipo 'registro'): un salto, un sprint, un test, una sesión o una medición
--    recién hechos. El texto no lleva cifras ni el nombre del test (se ve en la pantalla bloqueada). El historial
--    que sube de golpe al unirse no avisa (para eso está «se unió a tu equipo»). Se puede apagar en ⚙ › Avisos.
-- No hay tablas nuevas ni cambian los permisos. Se puede ejecutar dos veces.

-- 1 y 2) lo que envía la app del atleta
create or replace function public.sl_athlete_push_rows(token text, rows jsonb)
 returns integer
 language plpgsql
 security definer
 set search_path to ''
as $function$
#variable_conflict use_column
declare l public.athlete_links; r jsonb; n integer := 0; ru bigint; nom text;
begin
  perform set_config('sl.quien', 'atleta', true);   -- para los avisos: esto lo escribió el atleta
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_push_rows.token);
  if not found then raise exception 'enlace no válido'; end if;
  if jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 500 then raise exception 'lote inválido'; end if;
  perform public.sl_gasta('a:' || l.token, rows, 20000, 20);
  select left(nullif(trim(a.data->>'name'), ''), 40) into nom from public.items a where a.team = l.team and a.id = l.athlete and a.kind = 'athlete' and not a.deleted;
  nom := coalesce(nom, 'Atleta');
  for r in select * from jsonb_array_elements(rows) loop
    if r->>'kind' not in ('jump', 'sprint', 'test', 'body', 'wellness', 'session', 'post', 'kudo', 'cmt', 'injury', 'food', 'water', 'mplan', 'video', 'goal', 'rm')
       or coalesce(r->>'id', '') !~ '^[A-Za-z0-9_-]{1,64}$' or coalesce(r->>'u', '') !~ '^\d{1,15}$' then continue; end if;
    ru := (r->>'u')::bigint;
    if coalesce((r->>'deleted')::boolean, false) then
      update public.items i set deleted = true, data = null, u = ru, updated_at = clock_timestamp()
        where i.team = l.team and i.id = r->>'id' and i.kind = r->>'kind' and i.data->>'athlete' = l.athlete and i.u < ru;
    else
      -- una sesión con muchas series o un recorrido largo ocupa más que el resto
      if jsonb_typeof(r->'data') <> 'object' or length((r->'data')::text) > 4000 + 4000 * (r->>'kind' = 'session')::int then continue; end if;
      if r->>'kind' in ('post', 'kudo', 'cmt') then r := jsonb_set(r, '{data}', (r->'data') - 'co' || jsonb_build_object('by', nom));   -- firma quien es
      else r := jsonb_set(r, '{data}', (r->'data') || jsonb_build_object('o', 'a')); end if;   -- lo escribió el propio atleta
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

-- el enlace sencillo del atleta (bienestar y sesiones): también queda marcado como suyo
create or replace function public.sl_athlete_push(token text, kind text, id text, data jsonb, u bigint)
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
#variable_conflict use_column
declare l public.athlete_links; p_id text := sl_athlete_push.id; p_kind text := sl_athlete_push.kind; p_data jsonb := sl_athlete_push.data; p_u bigint := sl_athlete_push.u;
begin
  perform set_config('sl.quien', 'atleta', true);   -- para los avisos: esto lo escribió el atleta
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_push.token);
  if not found then raise exception 'enlace no válido'; end if;
  if p_kind not in ('wellness', 'session') then raise exception 'tipo no permitido'; end if;
  if p_id !~ '^[A-Za-z0-9_-]{1,64}$' then raise exception 'id inválido'; end if;
  if jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 2000 then raise exception 'datos inválidos'; end if;
  perform public.sl_gasta('a:' || l.token, jsonb_build_array(p_data), 20000, 20);
  insert into public.items as i (team, id, kind, data, deleted, u)
    values (l.team, p_id, p_kind, p_data || jsonb_build_object('athlete', l.athlete, 'id', p_id, 'o', 'a'), false, p_u)
  on conflict (team, id) do update
    set data = excluded.data, deleted = false, u = excluded.u, updated_at = clock_timestamp()
    where i.kind = excluded.kind and i.data->>'athlete' = l.athlete and i.u < excluded.u;
end $function$;

-- 3) el aviso nuevo. Se parchea la función tal como esté en ese momento, para no pisar cambios de otras migraciones.
do $do$
declare f text := pg_get_functiondef('public.sl_aviso_item()'::regprocedure);
  a text := $a$tp := 'enfermo'; t := 'Atleta enfermo'; c := nom || ' avisó que está enfermo.'; ir := 'equipo'; tg := 'enf:' || new.id;
    else return null; end if;$a$;
  b text := $b$tp := 'enfermo'; t := 'Atleta enfermo'; c := nom || ' avisó que está enfermo.'; ir := 'equipo'; tg := 'enf:' || new.id;
    elsif nuevo and new.kind in ('jump', 'sprint', 'test', 'session', 'body')
          and not (new.kind = 'test' and coalesce(d ->> 'test', '') in ('hrv', 'plio', 'warm'))
          and left(d ->> 'date', 10) >= to_char(now() - interval '2 days', 'YYYY-MM-DD') then   -- lo de antes (el historial que sube al unirse) no avisa
      tp := 'registro'; t := 'Registro nuevo'; ir := 'novedades'; tg := 'reg:' || ath;
      c := nom || ' registró ' || case new.kind when 'jump' then 'un salto' when 'sprint' then 'un sprint' when 'body' then 'una medición'
        when 'session' then case when d ->> 'type' in ('Carrera', 'Ciclismo', 'Caminata') then 'una actividad' else 'una sesión' end else 'un test' end || '.';
      -- varios seguidos del mismo atleta: un solo aviso que lo dice
      if exists (select 1 from public.push_cola q join public.push_subs p on p.endpoint = q.endpoint where p.team = new.team and q.tag = tg and q.enviado is null) then
        c := nom || ' tiene varios registros nuevos.'; end if;
    else return null; end if;$b$;
begin
  if position($$tp := 'registro'$$ in f) > 0 then return; end if;   -- ya estaba
  if position(a in f) = 0 then raise exception 'sl_aviso_item cambió: revisar antes de aplicar'; end if;
  execute replace(f, a, b);
end $do$;

-- Para deshacer: volver a crear sl_athlete_push_rows y sl_athlete_push como estaban (videos_entrenador.sql, proteccion.sql, avisos_push.sql)
-- y quitar de sl_aviso_item el bloque «elsif nuevo and new.kind in ('jump', …» hasta su «end if;».
