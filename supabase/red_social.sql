-- Comunidad de Ímpetu: perfiles, seguir, me gusta y fotos.
-- Las tablas no tienen políticas: solo se usan a través de las funciones red_* (security definer),
-- que comprueban la sesión, los bloqueos y si el perfil es público o te aceptó.

create table public.red_perfiles (
  uid uuid primary key references auth.users(id) on delete cascade,
  usuario text not null unique check (usuario ~ '^[a-z0-9_.]{3,20}$'),
  nombre text not null check (char_length(nombre) between 1 and 40),
  deporte text check (char_length(deporte) <= 40),
  bio text check (char_length(bio) <= 160),
  foto text check (foto is null or foto ~ '^[0-9a-f-]{36}/avatar-[0-9a-z]{6,24}\.(webp|jpg)$'),
  publico boolean not null default false,
  menor boolean not null default true,
  stats jsonb not null default '[]'::jsonb check (jsonb_typeof(stats) = 'array' and pg_column_size(stats) < 4000),
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create table public.red_seguir (
  seguidor uuid not null references auth.users(id) on delete cascade,
  seguido uuid not null references auth.users(id) on delete cascade,
  aceptado boolean not null default false,
  creado timestamptz not null default now(),
  primary key (seguidor, seguido),
  check (seguidor <> seguido)
);
create index red_seguir_seguido on public.red_seguir (seguido, aceptado);
create table public.red_posts (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null references auth.users(id) on delete cascade,
  foto text not null check (foto ~ '^[0-9a-f-]{36}/[0-9a-z]{6,24}\.(webp|jpg)$'),
  texto text check (char_length(texto) <= 500),
  creado timestamptz not null default now()
);
create index red_posts_uid on public.red_posts (uid, creado desc);
create table public.red_likes (
  uid uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('perfil', 'post')),
  objetivo uuid not null,
  creado timestamptz not null default now(),
  primary key (uid, tipo, objetivo)
);
create index red_likes_obj on public.red_likes (tipo, objetivo);
create table public.red_bloqueos (
  uid uuid not null references auth.users(id) on delete cascade,
  bloqueado uuid not null references auth.users(id) on delete cascade,
  creado timestamptz not null default now(),
  primary key (uid, bloqueado)
);
create table public.red_denuncias (
  id bigint generated always as identity primary key,
  uid uuid references auth.users(id) on delete set null,
  tipo text not null check (tipo in ('perfil', 'post')),
  objetivo uuid not null,
  motivo text check (char_length(motivo) <= 300),
  creado timestamptz not null default now()
);
alter table public.red_perfiles enable row level security;
alter table public.red_seguir enable row level security;
alter table public.red_posts enable row level security;
alter table public.red_likes enable row level security;
alter table public.red_bloqueos enable row level security;
alter table public.red_denuncias enable row level security;

-- ---------- ayudas ----------
create function public.red_bloq(a uuid, b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.red_bloqueos where (uid = a and bloqueado = b) or (uid = b and bloqueado = a))
$$;
create function public.red_ve(v uuid, o uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select v is not null and (v = o or (not public.red_bloq(v, o) and (
    exists (select 1 from public.red_perfiles p where p.uid = o and p.publico)
    or exists (select 1 from public.red_seguir s where s.seguidor = v and s.seguido = o and s.aceptado))))
$$;
-- para las fotos: la carpeta es el uid del dueño; la foto de perfil la ve cualquiera con cuenta (salvo bloqueo)
create function public.red_ve_ruta(ruta text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare o uuid;
begin
  if auth.uid() is null or ruta !~ '^[0-9a-f-]{36}/' then return false; end if;
  o := split_part(ruta, '/', 1)::uuid;
  if split_part(ruta, '/', 2) like 'avatar-%' then return not public.red_bloq(auth.uid(), o); end if;
  return public.red_ve(auth.uid(), o);
end $$;
create function public.red_tarjeta(o uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('uid', p.uid, 'usuario', p.usuario, 'nombre', p.nombre, 'foto', p.foto, 'deporte', p.deporte, 'publico', p.publico)
  from public.red_perfiles p where p.uid = o
$$;
create function public.red_yo_ok() returns uuid language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Hace falta iniciar sesión'; end if;
  if not exists (select 1 from public.red_perfiles where uid = auth.uid()) then raise exception 'Primero crea tu perfil'; end if;
  return auth.uid();
end $$;
create function public.red_post_json(x public.red_posts) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', x.id, 'uid', x.uid, 'foto', x.foto, 'texto', x.texto, 'creado', x.creado,
    'likes', (select count(*) from public.red_likes l where l.tipo = 'post' and l.objetivo = x.id),
    'yo', exists (select 1 from public.red_likes l where l.tipo = 'post' and l.objetivo = x.id and l.uid = auth.uid()))
$$;

-- ---------- mi perfil ----------
create function public.red_yo() returns jsonb language sql stable security definer set search_path = '' as $$
  select case when auth.uid() is null then null else (
    select to_jsonb(p) || jsonb_build_object('solicitudes', (select count(*) from public.red_seguir s where s.seguido = p.uid and not s.aceptado))
    from public.red_perfiles p where p.uid = auth.uid()) end
$$;
create function public.red_guardar(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); u text := lower(trim(p->>'usuario')); n text := trim(p->>'nombre'); nuevo boolean; pub boolean; men boolean;
  st jsonb := coalesce(p->'stats', '[]'::jsonb);
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  if u is null or u !~ '^[a-z0-9_.]{3,20}$' then raise exception 'El usuario debe tener de 3 a 20 letras, números, punto o guion bajo'; end if;
  if n is null or n = '' then raise exception 'Escribe tu nombre'; end if;
  if exists (select 1 from public.red_perfiles where usuario = u and uid <> me) then raise exception 'Ese usuario ya está ocupado'; end if;
  if (p->>'foto') is not null and split_part(p->>'foto', '/', 1) <> me::text then raise exception 'Foto no válida'; end if;
  if jsonb_typeof(st) <> 'array' then st := '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('l', left(e->>'l', 40), 'v', left(e->>'v', 24))), '[]'::jsonb) into st
    from (select e from jsonb_array_elements(st) e where jsonb_typeof(e) = 'object' and e ? 'l' and e ? 'v' limit 12) s;
  nuevo := not exists (select 1 from public.red_perfiles where uid = me);
  men := coalesce((p->>'menor')::boolean, true);
  pub := coalesce((p->>'publico')::boolean, false);
  if nuevo and men then pub := false; end if;   -- los menores empiezan en privado
  insert into public.red_perfiles as r (uid, usuario, nombre, deporte, bio, foto, publico, menor, stats)
  values (me, u, left(n, 40), nullif(left(trim(p->>'deporte'), 40), ''), nullif(left(trim(p->>'bio'), 160), ''), p->>'foto', pub, men, st)
  on conflict (uid) do update set usuario = excluded.usuario, nombre = excluded.nombre, deporte = excluded.deporte, bio = excluded.bio,
    foto = excluded.foto, publico = excluded.publico, menor = excluded.menor, stats = excluded.stats, actualizado = now();
  if pub then update public.red_seguir set aceptado = true where seguido = me and not aceptado; end if;   -- al pasar a público se aceptan las solicitudes
  return public.red_yo();
end $$;
create function public.red_borrar_perfil() returns text[] language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); f text[];
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  select array_agg(foto) into f from (select foto from public.red_posts where uid = me union all select foto from public.red_perfiles where uid = me and foto is not null) x;
  delete from public.red_likes where uid = me or (tipo = 'perfil' and objetivo = me) or (tipo = 'post' and objetivo in (select id from public.red_posts where uid = me));
  delete from public.red_posts where uid = me;
  delete from public.red_seguir where seguidor = me or seguido = me;
  delete from public.red_bloqueos where uid = me;
  delete from public.red_perfiles where uid = me;
  return coalesce(f, '{}');
end $$;

-- ---------- buscar y ver ----------
create function public.red_buscar(q text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); t text := lower(trim(coalesce(q, '')));
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  t := replace(replace(replace(left(t, 40), '\', ''), '%', ''), '_', '\_');
  return coalesce((select jsonb_agg(public.red_tarjeta(p.uid) order by p.publico desc, p.actualizado desc) from (
    select p.uid, p.publico, p.actualizado from public.red_perfiles p
    where p.uid <> me and not public.red_bloq(me, p.uid)
      and (t = '' and p.publico or t <> '' and (p.usuario like t || '%' or lower(p.nombre) like '%' || t || '%'))
    order by p.publico desc, p.actualizado desc limit 30) p), '[]'::jsonb);
end $$;
create function public.red_perfil(o uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); p public.red_perfiles; ve boolean; r jsonb;
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  select * into p from public.red_perfiles where uid = o;
  if not found or exists (select 1 from public.red_bloqueos where uid = o and bloqueado = me) then return null; end if;
  ve := public.red_ve(me, o);
  r := public.red_tarjeta(o) || jsonb_build_object(
    'propio', me = o, 've', ve,
    'seguidores', (select count(*) from public.red_seguir where seguido = o and aceptado),
    'seguidos', (select count(*) from public.red_seguir where seguidor = o and aceptado),
    'publicaciones', (select count(*) from public.red_posts where uid = o),
    'likes', (select count(*) from public.red_likes where tipo = 'perfil' and objetivo = o),
    'yo_like', exists (select 1 from public.red_likes where tipo = 'perfil' and objetivo = o and uid = me),
    'sigo', coalesce((select case when aceptado then 'si' else 'pendiente' end from public.red_seguir where seguidor = me and seguido = o), 'no'),
    'me_sigue', exists (select 1 from public.red_seguir where seguidor = o and seguido = me and aceptado),
    'bloqueado', exists (select 1 from public.red_bloqueos where uid = me and bloqueado = o));
  if ve then
    r := r || jsonb_build_object('bio', p.bio, 'stats', p.stats,
      'posts', coalesce((select jsonb_agg(public.red_post_json(x) order by x.creado desc) from (select id from public.red_posts where uid = o order by creado desc limit 60) s join public.red_posts x on x.id = s.id), '[]'::jsonb));
  end if;
  return r;
end $$;
create function public.red_feed(antes timestamptz default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  return coalesce((select jsonb_agg(public.red_post_json(x) || jsonb_build_object('autor', public.red_tarjeta(x.uid)) order by x.creado desc) from (
    select x.id from public.red_posts x
    where (x.uid = me or exists (select 1 from public.red_seguir s where s.seguidor = me and s.seguido = x.uid and s.aceptado))
      and not public.red_bloq(me, x.uid) and (antes is null or x.creado < antes)
    order by x.creado desc limit 20) s join public.red_posts x on x.id = s.id), '[]'::jsonb);
end $$;
create function public.red_lista(o uuid, cual text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if not public.red_ve(me, o) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(public.red_tarjeta(q.u)) from (
    select case when cual = 'seguidos' then s.seguido else s.seguidor end u from public.red_seguir s
    where s.aceptado and (cual = 'seguidos' and s.seguidor = o or cual <> 'seguidos' and s.seguido = o)
    order by s.creado desc limit 300) q where not public.red_bloq(me, q.u)), '[]'::jsonb);
end $$;

-- ---------- seguir ----------
create function public.red_seguir(o uuid, si boolean) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := public.red_yo_ok(); pub boolean;
begin
  if not si then delete from public.red_seguir where seguidor = me and seguido = o; return 'no'; end if;
  if o = me or public.red_bloq(me, o) then raise exception 'No puedes seguir a este perfil'; end if;
  select publico into pub from public.red_perfiles where uid = o;
  if not found then raise exception 'Ese perfil no existe'; end if;
  insert into public.red_seguir (seguidor, seguido, aceptado) values (me, o, pub) on conflict do nothing;
  return (select case when aceptado then 'si' else 'pendiente' end from public.red_seguir where seguidor = me and seguido = o);
end $$;
create function public.red_solicitudes() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.red_tarjeta(s.seguidor) order by s.creado desc), '[]'::jsonb)
  from public.red_seguir s where auth.uid() is not null and s.seguido = auth.uid() and not s.aceptado
$$;
-- aceptar o rechazar una solicitud; con si = false también sirve para quitar a un seguidor
create function public.red_responder(o uuid, si boolean) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := public.red_yo_ok();
begin
  if si then update public.red_seguir set aceptado = true where seguidor = o and seguido = me;
  else delete from public.red_seguir where seguidor = o and seguido = me; end if;
end $$;

-- ---------- me gusta, fotos, bloqueos y denuncias ----------
create function public.red_like(tipo text, objetivo uuid, si boolean) returns bigint language plpgsql security definer set search_path = '' as $$
declare me uuid := public.red_yo_ok(); dueno uuid;
begin
  if tipo = 'perfil' then dueno := objetivo; elsif tipo = 'post' then select uid into dueno from public.red_posts where id = objetivo;
  else raise exception 'Tipo no válido'; end if;
  if dueno is null or (tipo = 'perfil' and dueno = me) or not public.red_ve(me, dueno) then raise exception 'No disponible'; end if;
  if si then insert into public.red_likes (uid, tipo, objetivo) values (me, tipo, objetivo) on conflict do nothing;
  else delete from public.red_likes l where l.uid = me and l.tipo = red_like.tipo and l.objetivo = red_like.objetivo; end if;
  return (select count(*) from public.red_likes l where l.tipo = red_like.tipo and l.objetivo = red_like.objetivo);
end $$;
create function public.red_publicar(foto text, texto text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := public.red_yo_ok(); x public.red_posts;
begin
  if split_part(foto, '/', 1) <> me::text then raise exception 'Foto no válida'; end if;
  if (select count(*) from public.red_posts where uid = me and creado > now() - interval '1 day') >= 30 then raise exception 'Ya publicaste 30 fotos hoy'; end if;
  insert into public.red_posts (uid, foto, texto) values (me, foto, nullif(left(trim(texto), 500), '')) returning * into x;
  return public.red_post_json(x);
end $$;
create function public.red_borrar_post(id uuid) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); f text;
begin
  delete from public.red_posts p where p.id = red_borrar_post.id and p.uid = me returning p.foto into f;
  if f is not null then delete from public.red_likes where tipo = 'post' and objetivo = red_borrar_post.id; end if;
  return f;
end $$;
create function public.red_bloquear(o uuid, si boolean) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  if o = me then return; end if;
  if si then
    insert into public.red_bloqueos (uid, bloqueado) values (me, o) on conflict do nothing;
    delete from public.red_seguir where (seguidor = me and seguido = o) or (seguidor = o and seguido = me);
  else delete from public.red_bloqueos where uid = me and bloqueado = o; end if;
end $$;
create function public.red_denunciar(tipo text, objetivo uuid, motivo text) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  if (select count(*) from public.red_denuncias d where d.uid = me and d.creado > now() - interval '1 day') >= 20 then raise exception 'Demasiadas denuncias hoy'; end if;
  insert into public.red_denuncias (uid, tipo, objetivo, motivo) values (me, tipo, objetivo, left(trim(motivo), 300));
end $$;

-- solo las funciones públicas se pueden llamar desde la app (y red_ve_ruta, que usan las políticas de las fotos)
revoke execute on function public.red_bloq(uuid, uuid), public.red_ve(uuid, uuid), public.red_tarjeta(uuid), public.red_yo_ok(), public.red_post_json(public.red_posts) from public, anon, authenticated;
revoke execute on function public.red_ve_ruta(text), public.red_yo(), public.red_guardar(jsonb), public.red_borrar_perfil(), public.red_buscar(text), public.red_perfil(uuid),
  public.red_feed(timestamptz), public.red_lista(uuid, text), public.red_seguir(uuid, boolean), public.red_solicitudes(), public.red_responder(uuid, boolean),
  public.red_like(text, uuid, boolean), public.red_publicar(text, text), public.red_borrar_post(uuid), public.red_bloquear(uuid, boolean), public.red_denunciar(text, uuid, text) from public, anon;
grant execute on function public.red_ve_ruta(text), public.red_yo(), public.red_guardar(jsonb), public.red_borrar_perfil(), public.red_buscar(text), public.red_perfil(uuid),
  public.red_feed(timestamptz), public.red_lista(uuid, text), public.red_seguir(uuid, boolean), public.red_solicitudes(), public.red_responder(uuid, boolean),
  public.red_like(text, uuid, boolean), public.red_publicar(text, text), public.red_borrar_post(uuid), public.red_bloquear(uuid, boolean), public.red_denunciar(text, uuid, text) to authenticated;

-- ---------- fotos: carpeta privada por usuario (máx. 1 MB, webp o jpg) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('red', 'red', false, 1048576, array['image/webp', 'image/jpeg']) on conflict (id) do nothing;
create policy red_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'red' and (storage.foldername(name))[1] = auth.uid()::text and name ~ '^[0-9a-f-]{36}/(avatar-)?[0-9a-z]{6,24}\.(webp|jpg)$');
create policy red_ver on storage.objects for select to authenticated
  using (bucket_id = 'red' and public.red_ve_ruta(name));
create policy red_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'red' and (storage.foldername(name))[1] = auth.uid()::text);
