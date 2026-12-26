-- Refuerzos de seguridad (lista del 26 de diciembre de 2026)
-- 1) las tablas dejan de tener permisos para la llave pública (ya estaban cerradas por RLS; esto es una segunda cerradura)
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
revoke execute on function public.sl_aviso_envia(), public.sl_aviso_item(), public.sl_aviso_red_tg(), public.sl_aviso_union(), public.sl_aviso_quiere(jsonb, text) from public, anon, authenticated;

-- 2) límites: un contador por cosa y ventana de tiempo. La conexión se guarda revuelta con un secreto y se borra al día siguiente
create table public.limites (k text primary key, desde timestamptz not null default now(), n bigint not null default 0);
alter table public.limites enable row level security;
revoke all on public.limites from public, anon, authenticated;
create function public.sl_limite(p_k text, p_n bigint, p_tope bigint, p_cada interval) returns void
language plpgsql security definer set search_path to '' as $$
declare v bigint;
begin
  if random() < 0.02 then delete from public.limites x where x.k in (select y.k from public.limites y where y.desde < now() - interval '25 hours' limit 500 for update skip locked); end if;
  insert into public.limites as x (k, n) values (p_k, p_n)
    on conflict (k) do update set n = case when x.desde < now() - p_cada then excluded.n else x.n + excluded.n end, desde = case when x.desde < now() - p_cada then now() else x.desde end
    returning n into v;
  if v > p_tope then raise exception 'limite: demasiados envíos seguidos, vuelve a intentarlo más tarde'; end if;
end $$;
create function public.sl_limite_ip(p_cosa text, p_n bigint, p_tope bigint, p_cada interval) returns void
language plpgsql security definer set search_path to '' as $$
declare ip text := nullif(nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-connecting-ip', '');   -- la pone Supabase, no quien llama
begin
  if ip is null then return; end if;
  if ip like '%:%' then ip := host(network(set_masklen(ip::inet, 64))); end if;   -- en IPv6 cada casa o celular tiene muchas direcciones: se cuenta el grupo
  perform public.sl_limite('ip:' || p_cosa || ':' || encode(extensions.hmac(ip || current_date::text, (select c.cron_secret from public.push_cfg c where c.id = 1), 'sha256'), 'hex'), p_n, p_tope, p_cada);
end $$;
-- lo que sube cada equipo, ayudante o atleta en un día (filas y megas), y cada conexión
create function public.sl_gasta(p_quien text, p_rows jsonb, p_filas bigint, p_megas bigint) returns void
language plpgsql security definer set search_path to '' as $$
declare b bigint := octet_length(p_rows::text);
begin
  perform public.sl_limite('f:' || p_quien, jsonb_array_length(p_rows), p_filas, interval '1 day');
  perform public.sl_limite('b:' || p_quien, b, p_megas * 1048576, interval '1 day');
  perform public.sl_limite_ip('megas', b, 300 * 1048576::bigint, interval '1 day');
end $$;
revoke execute on function public.sl_limite(text, bigint, bigint, interval), public.sl_limite_ip(text, bigint, bigint, interval), public.sl_gasta(text, jsonb, bigint, bigint) from public, anon, authenticated;

-- 3) la app no usa contraseñas: ninguna cuenta puede guardar una (si alguien registra el correo de otra persona, no se queda con una llave)
create function public.sl_sin_clave() returns trigger language plpgsql set search_path to '' as $$ begin new.encrypted_password := ''; return new; end $$;
revoke execute on function public.sl_sin_clave() from public, anon, authenticated;
create trigger sl_sin_clave before insert or update on auth.users for each row when (coalesce(new.encrypted_password, '') <> '') execute function public.sl_sin_clave();

-- 4) funciones con su límite; las invitaciones de equipo valen 30 días desde que el entrenador las abre
CREATE OR REPLACE FUNCTION public.sl_create_team(code text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if code is null or length(regexp_replace(code, '[^A-Za-z0-9]', '', 'g')) < 12 then
    raise exception 'código demasiado corto';
  end if;
  perform public.sl_limite_ip('equipo', 1, 60, interval '1 hour');
  insert into public.teams (team) values (public.sl_team_key(code));
end $function$
;
CREATE OR REPLACE FUNCTION public.sl_invite_info(invite text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare n text;
begin
  select i.gname into n from public.invites i where i.token = public.sl_team_key(invite) and i.created_at > now() - interval '30 days';
  if n is null then raise exception 'invitación no válida'; end if;
  return n;
end $function$
;
CREATE OR REPLACE FUNCTION public.sl_join(invite text, athlete text, data jsonb, token text, prev_token text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
#variable_conflict use_column
declare v public.invites; p_ath text := sl_join.athlete; own text; prev text := public.sl_team_key(prev_token);
begin
  select * into v from public.invites x where x.token = public.sl_team_key(invite) and x.created_at > now() - interval '30 days';
  if not found then raise exception 'invitación no válida'; end if;
  perform public.sl_limite_ip('union', 1, 200, interval '1 hour');
  if p_ath !~ '^[A-Za-z0-9_-]{1,64}$' then raise exception 'atleta inválido'; end if;
  if token is null or length(token) < 20 then raise exception 'enlace demasiado corto'; end if;
  if jsonb_typeof(data) <> 'object' or length(data::text) > 1000 then raise exception 'datos inválidos'; end if;
  if exists (select 1 from public.items i where i.team = v.team and i.id = p_ath and i.kind <> 'athlete') then raise exception 'atleta inválido'; end if;
  -- si el atleta ya existe, solo puede volver a unirse quien tiene su enlace anterior
  if exists (select 1 from public.items i where i.team = v.team and i.id = p_ath) then
    select o.owner into own from public.athlete_owners o where o.team = v.team and o.athlete = p_ath;
    if own is null or prev is null or prev <> own then raise exception 'atleta ya registrado'; end if;
  end if;
  insert into public.items as i (team, id, kind, data, deleted, u)
    values (v.team, p_ath, 'athlete', (data - 'id' - 'grp') || jsonb_build_object('id', p_ath, 'grp', v.grp), false,
            (extract(epoch from clock_timestamp()) * 1000)::bigint)
  on conflict (team, id) do update
    -- conserva lo que el entrenador anotó de ese atleta y actualiza solo lo que envía el atleta
    set data = coalesce(i.data, '{}'::jsonb) || excluded.data, deleted = false, u = excluded.u, updated_at = clock_timestamp()
    where i.kind = 'athlete';
  delete from public.athlete_links l where l.team = v.team and l.athlete = p_ath;
  insert into public.athlete_links (token, team, athlete, name)
    values (public.sl_team_key(token), v.team, p_ath, left(coalesce(data->>'name', 'Atleta'), 60));
  insert into public.athlete_owners (team, athlete, owner) values (v.team, p_ath, public.sl_team_key(token))
    on conflict (team, athlete) do update set owner = excluded.owner, updated_at = now();
  return v.gname;
end $function$
;
CREATE OR REPLACE FUNCTION public.sl_push_set(endpoint text, next_at timestamp with time zone, tz integer, texts jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if endpoint !~ '^(https://|fcm:)' or length(endpoint) > 1000 then raise exception 'suscripción no válida'; end if;
  if jsonb_typeof(texts) <> 'object' or pg_column_size(texts) > 6000 or abs(tz) > 900 then raise exception 'datos no válidos'; end if;
  -- los avisos web solo salen hacia los servicios de Google, Mozilla, Apple y Microsoft: nadie puede hacer que el servidor llame a otra dirección
  if endpoint !~ '^(fcm:|https://((fcm|android)\.googleapis\.com|jmt17\.google\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)/)' then raise exception 'suscripción no válida'; end if;
  if not exists (select 1 from public.push_subs x where x.endpoint = sl_push_set.endpoint) then perform public.sl_limite_ip('avisos', 1, 200, interval '1 hour'); end if;
  insert into public.push_subs as s (endpoint, next_at, tz, texts, updated_at, canal)
  values (sl_push_set.endpoint, sl_push_set.next_at, sl_push_set.tz, sl_push_set.texts, now(), case when sl_push_set.endpoint like 'fcm:%' then 'fcm' else 'web' end)
  on conflict on constraint push_subs_pkey do update set next_at = excluded.next_at, tz = excluded.tz, texts = excluded.texts, updated_at = now();
end $function$
;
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
  perform public.sl_gasta('e:' || t, rows, 100000, 100);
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
end $function$
;
create or replace function public.sl_c_push(token text, rows jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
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
  perform public.sl_gasta('c:' || l.id, rows, 50000, 50);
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
      -- un evento del calendario: quien solo lleva algunos equipos lo pone en uno de los suyos, no para todos
      if ok and rk = 'event' and not del and ath = 'equipo' and l.grps is not null then ok := coalesce(d->>'grp' = any(l.grps), false); end if;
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
end $$;
create or replace function public.sl_cuotas_push(code text, rows jsonb) returns integer
language plpgsql security definer set search_path to '' as $$
declare t text := public.sl_team_key(code); n integer;
begin
  if not exists (select 1 from public.teams where team = t) then raise exception 'equipo no encontrado'; end if;
  if jsonb_typeof(rows) is distinct from 'array' or jsonb_array_length(rows) > 1000 then raise exception 'lote inválido'; end if;
  perform public.sl_gasta('e:' || t, rows, 100000, 100);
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
  perform public.sl_gasta('a:' || l.token, rows, 20000, 20);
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
end $function$
;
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
  perform public.sl_gasta('a:' || l.token, jsonb_build_array(p_data), 20000, 20);
  insert into public.items as i (team, id, kind, data, deleted, u)
    values (l.team, p_id, p_kind, p_data || jsonb_build_object('athlete', l.athlete, 'id', p_id), false, p_u)
  on conflict (team, id) do update
    set data = excluded.data, deleted = false, u = excluded.u, updated_at = clock_timestamp()
    where i.kind = excluded.kind and i.data->>'athlete' = l.athlete and i.u < excluded.u;
end $function$
;
