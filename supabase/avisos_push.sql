-- Avisos al teléfono por lo que pasa en la app (además del aviso diario), al atleta y al entrenador.
-- Cada aviso entra en push_cola para cada teléfono que lo quiere; la función push-diario despierta al teléfono
-- (web: Web Push vacío y el service worker pide sus avisos con sl_push_pend; app de Android: FCM con el canal de sonido propio).

-- 1. Quién es cada teléfono y qué avisos quiere
alter table public.push_subs
  add column if not exists canal text not null default 'web',
  add column if not exists team text,
  add column if not exists athlete text,
  add column if not exists coach_id text,
  add column if not exists rol text,
  add column if not exists uid uuid,
  add column if not exists prefs jsonb not null default '{}'::jsonb,
  add column if not exists diario boolean not null default true;
do $$ begin
  alter table public.push_subs add constraint push_subs_canal check (canal in ('web', 'fcm'));
  alter table public.push_subs add constraint push_subs_rol check (rol is null or rol in ('coach', 'atleta'));
exception when duplicate_object then null; end $$;
create index if not exists push_subs_team on public.push_subs (team) where team is not null;
create index if not exists push_subs_uid on public.push_subs (uid) where uid is not null;

-- 2. Avisos pendientes (sin políticas: solo las funciones de abajo la tocan)
create table if not exists public.push_cola (
  id bigserial primary key,
  endpoint text not null references public.push_subs (endpoint) on delete cascade on update cascade,
  tipo text not null, titulo text not null, cuerpo text not null, ir text, tag text not null,
  creado timestamptz not null default now(), avisado timestamptz, enviado timestamptz);
alter table public.push_cola enable row level security;
create unique index if not exists push_cola_tag on public.push_cola (endpoint, tag) where enviado is null;
create index if not exists push_cola_pend on public.push_cola (endpoint) where enviado is null;

-- todos los avisos vienen encendidos salvo los «me gusta»
create or replace function public.sl_aviso_quiere(prefs jsonb, tipo text) returns boolean language sql immutable set search_path to '' as $$
  select coalesce(case when jsonb_typeof(prefs -> tipo) = 'boolean' then (prefs ->> tipo)::boolean end, tipo <> 'like')
$$;

-- encola un aviso; si ya hay uno igual sin enviar (mismo tag), lo reemplaza en vez de sumar otro
create or replace function public.sl_aviso_cola(p_ep text, p_tipo text, p_titulo text, p_cuerpo text, p_ir text, p_tag text) returns void
language plpgsql security definer set search_path to '' as $$
begin
  insert into public.push_cola (endpoint, tipo, titulo, cuerpo, ir, tag) values (p_ep, p_tipo, left(p_titulo, 60), left(p_cuerpo, 180), p_ir, left(p_tag, 120))
  on conflict (endpoint, tag) where enviado is null
  do update set titulo = excluded.titulo, cuerpo = excluded.cuerpo, ir = excluded.ir, creado = now(), avisado = null;
  perform set_config('sl.avisar', '1', true);
end $$;

-- 3. Al guardar algo del equipo: quién lo escribió lo dice sl.quien (lo ponen las funciones de sincronizar, iguales que antes salvo esa línea)
CREATE OR REPLACE FUNCTION public.sl_athlete_push(token text, kind text, id text, data jsonb, u bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
#variable_conflict use_column
declare l public.athlete_links; p_id text := sl_athlete_push.id; p_kind text := sl_athlete_push.kind; p_data jsonb := sl_athlete_push.data; p_u bigint := sl_athlete_push.u;
begin
  perform set_config('sl.quien', 'atleta', true);   -- para los avisos: esto lo escribió el atleta
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_push.token);
  if not found then raise exception 'enlace no válido'; end if;
  if p_kind not in ('wellness', 'session') then raise exception 'tipo no permitido'; end if;
  if p_id !~ '^[A-Za-z0-9_-]{1,64}$' then raise exception 'id inválido'; end if;
  if jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 2000 then raise exception 'datos inválidos'; end if;
  insert into public.items as i (team, id, kind, data, deleted, u)
    values (l.team, p_id, p_kind, p_data || jsonb_build_object('athlete', l.athlete, 'id', p_id), false, p_u)
  on conflict (team, id) do update
    set data = excluded.data, deleted = false, u = excluded.u, updated_at = clock_timestamp()
    where i.kind = excluded.kind and i.data->>'athlete' = l.athlete and i.u < excluded.u;
end $function$;

CREATE OR REPLACE FUNCTION public.sl_athlete_push_rows(token text, rows jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
#variable_conflict use_column
declare l public.athlete_links; r jsonb; n integer := 0; ru bigint;
begin
  perform set_config('sl.quien', 'atleta', true);   -- para los avisos: esto lo escribió el atleta
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_push_rows.token);
  if not found then raise exception 'enlace no válido'; end if;
  if jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 500 then raise exception 'lote inválido'; end if;
  for r in select * from jsonb_array_elements(rows) loop
    if r->>'kind' not in ('jump', 'sprint', 'test', 'body', 'wellness', 'session', 'post', 'kudo', 'cmt', 'injury', 'food', 'water', 'mplan', 'video')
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

CREATE OR REPLACE FUNCTION public.sl_c_push(token text, rows jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
#variable_conflict use_column
declare
  l public.coach_links := public.sl_c_link(token);
  r jsonb; o public.items; ok boolean; del boolean; ru bigint; rid text; rk text; d jsonb; ath text; mine boolean;
  n integer := 0; rej text[] := '{}';
  pk text[] := array['athlete', 'date', 'type', 'min', 'rpe', 'f', 'ds', 'cd', 'rt'];
begin
  perform set_config('sl.quien', 'coach', true);   -- para los avisos: esto lo escribió un entrenador
  if l.role <> 'ayudante' then raise exception 'solo lectura'; end if;
  if jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 1000 then raise exception 'lote inválido'; end if;
  for r in select * from jsonb_array_elements(rows) loop
    rid := r->>'id'; rk := r->>'kind'; del := coalesce((r->>'deleted')::boolean, false);
    if coalesce(rid, '') !~ '^[A-Za-z0-9_-]{1,64}$' or coalesce(r->>'u', '') !~ '^\d{1,15}$' then continue; end if;
    ru := (r->>'u')::bigint; d := case when del then null else r->'data' end;
    if not del and jsonb_typeof(d) is distinct from 'object' then rej := rej || rid; continue; end if;
    select * into o from public.items i where i.team = l.team and i.id = rid;
    if found and not public.sl_c_ve(l, o) and (o.deleted or o.kind <> 'athlete') then continue; end if;
    if found and o.u >= ru then continue; end if;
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
end $function$;

CREATE OR REPLACE FUNCTION public.sl_push(code text, rows jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare t text := public.sl_team_key(code); n integer;
begin
  perform set_config('sl.quien', 'coach', true);   -- para los avisos: esto lo escribió el entrenador
  if not exists (select 1 from public.teams where team = t) then
    raise exception 'equipo no encontrado';
  end if;
  if jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 1000 then
    raise exception 'lote inválido';
  end if;
  insert into public.items as i (team, id, kind, data, deleted, u)
    select distinct on (r->>'id')
      t, r->>'id', r->>'kind',
      case when coalesce((r->>'deleted')::boolean, false) then null else r->'data' end,
      coalesce((r->>'deleted')::boolean, false),
      (r->>'u')::bigint
    from jsonb_array_elements(rows) r
    order by r->>'id', (r->>'u')::bigint desc
  on conflict (team, id) do update
    set kind = excluded.kind, data = excluded.data, deleted = excluded.deleted,
        u = excluded.u, updated_at = clock_timestamp()
    where i.u < excluded.u;
  get diagnostics n = row_count;
  return n;
end $function$;


create or replace function public.sl_aviso_item() returns trigger language plpgsql security definer set search_path to '' as $$
declare
  q text := coalesce(current_setting('sl.quien', true), ''); d jsonb := new.data; ath text := new.data ->> 'athlete';
  nuevo boolean := tg_op = 'INSERT' or old.deleted; nom text; t text; c text; tp text; ir text; tg text; dia text; s record;
begin
  begin   -- un fallo aquí nunca debe frenar la sincronización
  if new.deleted or d is null or ath is null then return null; end if;
  if q = 'atleta' then   -- del atleta al entrenador
    select coalesce(nullif(a.data ->> 'name', ''), 'Un atleta') into nom from public.items a where a.team = new.team and a.id = ath and a.kind = 'athlete';
    nom := coalesce(nom, 'Un atleta');
    if new.kind = 'video' and nuevo then
      tp := 'video'; t := 'Vídeo nuevo'; c := nom || ' te envió un vídeo' || coalesce(': ' || nullif(left(d ->> 'txt', 80), ''), '.'); ir := 'videos'; tg := 'video:' || new.id;
    elsif new.kind = 'injury' and nuevo then
      tp := 'lesion'; t := 'Lesión registrada'; c := nom || ' registró una lesión' || coalesce(' (' || nullif(lower(d ->> 'zone'), 'otra') || ')', '') || '.'; ir := 'equipo'; tg := 'lesion:' || new.id;
    elsif new.kind = 'wellness' and (d ->> 'score') ~ '^\d+$' and (d ->> 'score')::int <= 12
          and (nuevo or coalesce((old.data ->> 'score')::int, 99) > 12) then
      tp := 'bienestar'; t := 'Bienestar bajo'; c := nom || ' marcó un bienestar bajo hoy: ' || (d ->> 'score') || ' de 25.'; ir := 'equipo'; tg := 'bien:' || ath || ':' || left(d ->> 'date', 10);
    elsif new.kind = 'test' and d ->> 'test' = 'enf' and nuevo then
      tp := 'enfermo'; t := 'Atleta enfermo'; c := nom || ' avisó que está enfermo.'; ir := 'equipo'; tg := 'enf:' || new.id;
    else return null; end if;
    for s in select p.endpoint, p.prefs from public.push_subs p where p.team = new.team and p.rol = 'coach'
        and (p.coach_id is null or exists (select 1 from public.coach_links cl where cl.id = p.coach_id and cl.team = p.team and public.sl_c_ve_ath(cl, ath))) loop
      if public.sl_aviso_quiere(s.prefs, tp) then perform public.sl_aviso_cola(s.endpoint, tp, t, c, ir, tg); end if;
    end loop;
  elsif q = 'coach' then   -- del entrenador al atleta
    dia := left(d ->> 'date', 10);
    if new.kind = 'plan' then
      if not nuevo and old.data is not distinct from new.data then return null; end if;
      if dia is null or dia < to_char(now() - interval '1 day', 'YYYY-MM-DD') then return null; end if;   -- lo ya pasado no avisa
      tp := 'plan'; t := 'Tu plan'; ir := 'plan'; tg := 'plan';
      c := case when dia = to_char(now() at time zone 'America/Bogota', 'YYYY-MM-DD') and d ->> 'type' is not null
        then 'Tu entrenador cambió la sesión de hoy: ' || (d ->> 'type') || '.' else 'Tu entrenador actualizó tu plan de entrenamiento.' end;
    elsif new.kind = 'routine' and nuevo then
      tp := 'plan'; t := 'Rutina nueva'; c := 'Tu entrenador te asignó una rutina' || coalesce(': ' || nullif(left(d ->> 'name', 40), ''), '.'); ir := 'plan'; tg := 'rutina:' || new.id;
    elsif new.kind = 'note' and nuevo then
      tp := 'nota';
      if exists (select 1 from public.items v where v.team = new.team and v.id = d ->> 'ref' and v.kind = 'video') then
        t := 'Comentario en tu vídeo'; c := 'Tu entrenador comentó tu vídeo: ' || left(d ->> 'text', 100); ir := 'videos';
      else t := 'Nota de tu entrenador'; c := left(d ->> 'text', 140); ir := 'home'; end if;
      tg := 'nota:' || new.id;
    elsif new.kind = 'event' and nuevo and d ->> 'type' = 'Competición' and dia >= to_char(now(), 'YYYY-MM-DD') then
      tp := 'evento'; t := 'Competición nueva'; ir := 'plan'; tg := 'evento:' || new.id;
      c := coalesce(nullif(d ->> 'name', ''), 'Competición') || ' el ' || to_char(dia::date, 'DD/MM/YYYY') || '.';
    else return null; end if;
    for s in select p.endpoint, p.prefs from public.push_subs p where p.team = new.team and p.rol = 'atleta' and (ath = 'equipo' or p.athlete = ath) loop
      if public.sl_aviso_quiere(s.prefs, tp) then perform public.sl_aviso_cola(s.endpoint, tp, t, c, ir, tg); end if;
    end loop;
  end if;
  exception when others then raise warning 'aviso: %', sqlerrm;
  end;
  return null;
end $$;

-- un atleta se une al equipo con su enlace
create or replace function public.sl_aviso_union() returns trigger language plpgsql security definer set search_path to '' as $$
declare s record;
begin
  begin   -- un fallo aquí nunca debe frenar la sincronización
  for s in select p.endpoint, p.prefs from public.push_subs p where p.team = new.team and p.rol = 'coach' and p.coach_id is null loop
    if public.sl_aviso_quiere(s.prefs, 'equipo') then
      perform public.sl_aviso_cola(s.endpoint, 'equipo', 'Equipo', left(new.name, 40) || ' se unió a tu equipo.', 'equipo', 'union:' || new.athlete);
    end if;
  end loop;
  exception when others then raise warning 'aviso: %', sqlerrm;
  end;
  return null;
end $$;

-- 4. Comunidad: comentarios, seguidores, retos y «me gusta» (por cuenta)
create or replace function public.sl_aviso_red(para uuid, de uuid, p_tipo text, p_titulo text, p_cuerpo text, p_tag text) returns void
language plpgsql security definer set search_path to '' as $$
declare s record; nom text;
begin
  if para is null or para = de or public.red_bloq(para, de) then return; end if;
  select coalesce(nullif(r.nombre, ''), r.usuario) into nom from public.red_perfiles r where r.uid = de;
  if nom is null then return; end if;
  for s in select p.endpoint, p.prefs from public.push_subs p where p.uid = para loop
    if public.sl_aviso_quiere(s.prefs, p_tipo) then perform public.sl_aviso_cola(s.endpoint, p_tipo, p_titulo, replace(p_cuerpo, '{}', nom), 'red', p_tag); end if;
  end loop;
end $$;

create or replace function public.sl_aviso_red_tg() returns trigger language plpgsql security definer set search_path to '' as $$
declare dueno uuid;
begin
  begin   -- un fallo aquí nunca debe frenar la sincronización
  if tg_table_name = 'red_comentarios' then
    select uid into dueno from public.red_posts where id = new.post;
    perform public.sl_aviso_red(dueno, new.uid, 'red', 'Comunidad', '{} comentó tu foto: ' || left(new.texto, 80), 'cmt:' || new.id);
  elsif tg_table_name = 'red_seguir' then
    if tg_op = 'INSERT' then
      perform public.sl_aviso_red(new.seguido, new.seguidor, 'red', 'Comunidad', case when new.aceptado then '{} empezó a seguirte.' else '{} quiere seguirte.' end, 'seg:' || new.seguidor || ':' || new.seguido);
    elsif new.aceptado and not old.aceptado then
      perform public.sl_aviso_red(new.seguidor, new.seguido, 'red', 'Comunidad', '{} aceptó tu solicitud.', 'acep:' || new.seguidor || ':' || new.seguido);
    end if;
  elsif tg_table_name = 'red_reto_part' then
    select creador into dueno from public.red_retos where id = new.reto;
    perform public.sl_aviso_red(new.uid, dueno, 'red', 'Reto', '{} te invitó a un reto.', 'reto:' || new.reto);
  elsif tg_table_name = 'red_likes' then
    if new.tipo = 'post' then select uid into dueno from public.red_posts where id = new.objetivo;
      perform public.sl_aviso_red(dueno, new.uid, 'like', 'Comunidad', 'A {} le gustó tu foto.', 'like:' || new.objetivo);
    elsif new.tipo = 'perfil' then
      perform public.sl_aviso_red(new.objetivo, new.uid, 'like', 'Comunidad', 'A {} le gustó tu perfil.', 'likep');
    end if;
  end if;
  exception when others then raise warning 'aviso: %', sqlerrm;
  end;
  return null;
end $$;

-- 5. Al terminar cada guardado, si quedó algún aviso en la cola, se despierta a la función que los envía (una sola vez)
create or replace function public.sl_aviso_envia() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  begin   -- un fallo aquí nunca debe frenar la sincronización
  if coalesce(current_setting('sl.avisar', true), '') = '1' then
    perform set_config('sl.avisar', '', true);
    perform net.http_post(url := 'https://vropwhnzmdqiigrtiapr.supabase.co/functions/v1/push-diario',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select cron_secret from public.push_cfg where id = 1)),
      body := '{"ya": true}'::jsonb);
  end if;
  exception when others then raise warning 'aviso: %', sqlerrm;
  end;
  return null;
end $$;

drop trigger if exists sl_aviso_item on public.items;
create trigger sl_aviso_item after insert or update on public.items for each row execute function public.sl_aviso_item();
drop trigger if exists sl_aviso_items_envia on public.items;
create trigger sl_aviso_items_envia after insert or update on public.items for each statement execute function public.sl_aviso_envia();
drop trigger if exists sl_aviso_union on public.athlete_links;
create trigger sl_aviso_union after insert on public.athlete_links for each row execute function public.sl_aviso_union();
drop trigger if exists sl_aviso_union_envia on public.athlete_links;
create trigger sl_aviso_union_envia after insert on public.athlete_links for each statement execute function public.sl_aviso_envia();
do $$ declare t text; begin
  foreach t in array array['red_comentarios', 'red_seguir', 'red_reto_part', 'red_likes'] loop
    execute format('drop trigger if exists sl_aviso on public.%I', t);
    execute format('create trigger sl_aviso after insert%s on public.%I for each row execute function public.sl_aviso_red_tg()', case when t = 'red_seguir' then ' or update' else '' end, t);
    execute format('drop trigger if exists sl_aviso_envia on public.%I', t);
    execute format('create trigger sl_aviso_envia after insert%s on public.%I for each statement execute function public.sl_aviso_envia()', case when t = 'red_seguir' then ' or update' else '' end, t);
  end loop;
end $$;

-- 6. Funciones que llama la app
-- las suscripciones de la app de Android empiezan por fcm:
create or replace function public.sl_push_set(endpoint text, next_at timestamptz, tz integer, texts jsonb)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if endpoint !~ '^(https://|fcm:)' or length(endpoint) > 1000 then raise exception 'suscripción no válida'; end if;
  if jsonb_typeof(texts) <> 'object' or pg_column_size(texts) > 6000 or abs(tz) > 900 then raise exception 'datos no válidos'; end if;
  insert into public.push_subs as s (endpoint, next_at, tz, texts, updated_at, canal)
  values (sl_push_set.endpoint, sl_push_set.next_at, sl_push_set.tz, sl_push_set.texts, now(), case when sl_push_set.endpoint like 'fcm:%' then 'fcm' else 'web' end)
  on conflict on constraint push_subs_pkey do update set next_at = excluded.next_at, tz = excluded.tz, texts = excluded.texts, updated_at = now();
end $$;

-- quién es este teléfono (con el mismo código o enlace que ya usa para sincronizar) y qué avisos quiere
create or replace function public.sl_avisos_yo(endpoint text, code text, ctok text, atok text, prefs jsonb, diario boolean)
returns text language plpgsql security definer set search_path to '' as $$
declare t text; a text; cid text; r text; l public.coach_links; al public.athlete_links;
begin
  if not exists (select 1 from public.push_subs s where s.endpoint = sl_avisos_yo.endpoint) then raise exception 'activa primero los avisos'; end if;
  if jsonb_typeof(prefs) <> 'object' or pg_column_size(prefs) > 1000 or exists (select 1 from jsonb_each(prefs) e where jsonb_typeof(e.value) <> 'boolean') then raise exception 'datos no válidos'; end if;
  if nullif(code, '') is not null then
    t := public.sl_team_key(code); if exists (select 1 from public.teams x where x.team = t) then r := 'coach'; else t := null; end if;
  elsif nullif(ctok, '') is not null then
    select * into l from public.coach_links x where x.token = public.sl_team_key(ctok);
    if found then t := l.team; cid := l.id; r := 'coach'; end if;
  elsif nullif(atok, '') is not null then
    select * into al from public.athlete_links x where x.token = public.sl_team_key(atok);
    if found then t := al.team; a := al.athlete; r := 'atleta'; end if;
  end if;
  update public.push_subs s set team = t, athlete = a, coach_id = cid, rol = r, uid = auth.uid(), prefs = sl_avisos_yo.prefs,
    diario = coalesce(sl_avisos_yo.diario, true), updated_at = now() where s.endpoint = sl_avisos_yo.endpoint;
  return r;
end $$;

-- aviso de prueba para este teléfono
create or replace function public.sl_avisos_prueba(endpoint text) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not exists (select 1 from public.push_subs s where s.endpoint = sl_avisos_prueba.endpoint) then raise exception 'activa primero los avisos'; end if;
  perform public.sl_aviso_cola(sl_avisos_prueba.endpoint, 'prueba', 'Ímpetu', 'Así suenan y se ven los avisos de Ímpetu.', 'home', 'prueba');
  perform public.sl_aviso_envia_ya();
end $$;
create or replace function public.sl_aviso_envia_ya() returns void language plpgsql security definer set search_path to '' as $$
begin
  perform set_config('sl.avisar', '', true);
  perform net.http_post(url := 'https://vropwhnzmdqiigrtiapr.supabase.co/functions/v1/push-diario',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select cron_secret from public.push_cfg where id = 1)),
    body := '{"ya": true}'::jsonb);
end $$;

-- el service worker pide sus avisos al despertar; quedan marcados como entregados
create or replace function public.sl_push_pend(endpoint text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare r jsonb;
begin
  with x as (
    update public.push_cola c set enviado = now() where c.endpoint = sl_push_pend.endpoint and c.enviado is null and c.creado > now() - interval '3 days'
    returning c.tipo, c.titulo, c.cuerpo, c.ir, c.tag, c.creado)
  select coalesce(jsonb_agg(jsonb_build_object('tipo', tipo, 'titulo', titulo, 'cuerpo', cuerpo, 'ir', ir, 'tag', tag) order by creado), '[]') into r from x;
  return r;
end $$;

-- 7. Para la función que envía (solo con la clave de servicio)
-- el aviso diario pasa a la cola: así hay un solo camino para enviar
create or replace function public.sl_push_due() returns setof text language sql security definer set search_path to '' as $$
  with due as (
    select endpoint, diario, texts ->> to_char(next_at + make_interval(mins => tz), 'YYYY-MM-DD') as txt
    from public.push_subs where next_at <= now() for update skip locked
  ), upd as (
    update public.push_subs s set next_at = s.next_at + interval '1 day' * (floor(extract(epoch from now() - s.next_at) / 86400) + 1)
    from due where s.endpoint = due.endpoint returning s.endpoint
  ), ins as (
    insert into public.push_cola (endpoint, tipo, titulo, cuerpo, ir, tag)
    select endpoint, 'diario', 'Ímpetu', left(txt, 180), 'home', 'diario' from due
    where diario and txt is not null and endpoint in (select endpoint from upd)
    on conflict (endpoint, tag) where enviado is null do update set cuerpo = excluded.cuerpo, creado = now(), avisado = null
    returning endpoint)
  select endpoint from ins
$$;

-- lo que hay que despertar: web = un empujón por teléfono; fcm = cada aviso va completo (no hay service worker)
create or replace function public.sl_push_por_enviar() returns jsonb language plpgsql security definer set search_path to '' as $$
declare r jsonb;
begin
  delete from public.push_cola where (enviado is not null and enviado < now() - interval '7 days') or creado < now() - interval '3 days';
  with x as (
    update public.push_cola c set avisado = now(), enviado = case when s.canal = 'fcm' then now() end
    from public.push_subs s where s.endpoint = c.endpoint and c.enviado is null and c.avisado is null
    returning c.endpoint, s.canal, c.tipo, c.titulo, c.cuerpo, c.ir, c.tag, c.creado)
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', endpoint, 'canal', canal, 'avisos', av)), '[]') into r from (
    select endpoint, canal, jsonb_agg(jsonb_build_object('tipo', tipo, 'titulo', titulo, 'cuerpo', cuerpo, 'ir', ir, 'tag', tag) order by creado) av from x group by 1, 2) y;
  return r;
end $$;

revoke all on function public.sl_push_due(), public.sl_push_por_enviar(), public.sl_aviso_cola(text, text, text, text, text, text),
  public.sl_aviso_red(uuid, uuid, text, text, text, text), public.sl_aviso_envia_ya() from public, anon, authenticated;
grant execute on function public.sl_push_due(), public.sl_push_por_enviar() to service_role;
grant execute on function public.sl_avisos_yo(text, text, text, text, jsonb, boolean), public.sl_avisos_prueba(text), public.sl_push_pend(text) to anon, authenticated;
