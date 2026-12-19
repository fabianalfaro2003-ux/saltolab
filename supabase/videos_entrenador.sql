-- Vídeos del atleta a su entrenador.
-- El atleta unido al equipo graba o elige un vídeo corto (hasta 30 s); su teléfono lo pasa a 720p sin sonido y lo sube a un
-- depósito privado. Nadie lo lee directamente: la función «video» (con la clave de servicio) comprueba la clave del atleta,
-- del entrenador principal, del ayudante o del enlace de solo ver y devuelve un enlace firmado que vale 10 minutos.
-- Cada vídeo se borra solo a los 30 días. Un equipo guarda como máximo 300 MB a la vez.
-- La fila 'video' (fecha, duración, tamaño, nota del atleta) viaja con la sincronización de siempre; los comentarios del
-- entrenador son filas 'note' con ref = id del vídeo y s = segundo del vídeo, que el atleta ya recibe.

alter table public.items drop constraint items_kind_check;
alter table public.items add constraint items_kind_check check (kind = any (array['athlete', 'jump', 'sprint', 'body', 'session', 'wellness',
  'goal', 'test', 'injury', 'plan', 'routine', 'rm', 'event', 'note', 'att', 'food', 'water', 'mplan', 'group', 'seg', 'kudo', 'cmt', 'chal',
  'post', 'cfg', 'video']));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('videos', 'videos', false, 15728640, array['video/mp4', 'video/webm', 'video/quicktime'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
-- sin políticas para anon ni authenticated: solo la función «video» (clave de servicio) sube, firma y borra

-- el atleta también envía sus vídeos (además de lo que ya enviaba)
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

-- quién pide el vídeo: a = atleta (su enlace), h = entrenador principal (código del equipo),
-- c = ayudante o entrenador de solo ver (su clave personal), r = enlace de solo ver del equipo.
-- Devuelve la carpeta del equipo (no revela su clave), el atleta y si puede borrar.
create or replace function public.sl_video_acc(q text, tok text, ath text)
 returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare t text; a text := ath; del boolean := false; l public.coach_links;
begin
  if coalesce(tok, '') = '' or length(tok) > 80 then raise exception 'sin acceso'; end if;
  if q = 'a' then select x.team, x.athlete into t, a from public.athlete_links x where x.token = public.sl_team_key(tok); del := true;
  elsif q = 'h' then select x.team into t from public.teams x where x.team = public.sl_team_key(tok); del := true;
  elsif q = 'c' then
    select * into l from public.coach_links x where x.token = public.sl_team_key(tok);
    if found and public.sl_c_ve_ath(l, ath) then t := l.team; end if;
  elsif q = 'r' then select x.team into t from public.ro_links x where x.token = public.sl_team_key(tok);
  end if;
  if t is null or coalesce(a, '') !~ '^[A-Za-z0-9_-]{1,64}$' then raise exception 'sin acceso'; end if;
  if q <> 'a' and not exists (select 1 from public.items i where i.team = t and i.id = a and i.kind = 'athlete' and not i.deleted) then
    raise exception 'sin acceso'; end if;
  return jsonb_build_object('dir', substr(encode(extensions.digest(t || ':videos', 'sha256'), 'hex'), 1, 24), 'ath', a, 'del', del);
end $$;

-- bytes que ocupa ya la carpeta de un equipo
create or replace function public.sl_video_uso(dir text)
 returns bigint language sql stable security definer set search_path to '' as $$
  select coalesce(sum((o.metadata->>'size')::bigint), 0)::bigint from storage.objects o
  where o.bucket_id = 'videos' and o.name like sl_video_uso.dir || '/%'
$$;

-- vídeos de más de 30 días (la función los borra de a poco)
create or replace function public.sl_video_viejos(lim integer)
 returns setof text language sql stable security definer set search_path to '' as $$
  select o.name from storage.objects o where o.bucket_id = 'videos' and o.created_at < now() - interval '30 days'
  order by o.created_at limit least(greatest(lim, 1), 100)
$$;

revoke execute on function public.sl_video_acc(text, text, text), public.sl_video_uso(text), public.sl_video_viejos(integer) from public, anon, authenticated;
grant execute on function public.sl_video_acc(text, text, text), public.sl_video_uso(text), public.sl_video_viejos(integer) to service_role;
