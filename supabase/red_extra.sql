-- Comunidad: comentarios, avisos, ranking entre amigos y retos.
-- Igual que red_social.sql: tablas sin políticas, solo se usan a través de funciones red_* (security definer).

alter table public.red_perfiles add column avisos_visto timestamptz not null default now();
-- marcas en número para el ranking: solo las que cada uno muestra en su perfil (cmj, sj, atq, rsi, s10, s20, s30)
alter table public.red_perfiles add column marcas jsonb not null default '{}'::jsonb
  check (jsonb_typeof(marcas) = 'object' and pg_column_size(marcas) < 2000);

create table public.red_comentarios (
  id uuid primary key default gen_random_uuid(),
  post uuid not null references public.red_posts(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 300),
  creado timestamptz not null default now()
);
create index red_com_post on public.red_comentarios (post, creado);
create index red_com_uid on public.red_comentarios (uid, creado desc);

create table public.red_retos (
  id uuid primary key default gen_random_uuid(),
  creador uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('cmj', 'sj', 'atq', 'rsi', 's10', 's20', 's30')),
  inicio timestamptz not null default now(),
  fin timestamptz not null,
  creado timestamptz not null default now(),
  check (fin > inicio and fin <= inicio + interval '31 days')
);
create index red_retos_creador on public.red_retos (creador, creado desc);
create table public.red_reto_part (
  reto uuid not null references public.red_retos(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  dentro boolean not null default false,
  valor numeric check (valor is null or (valor > 0 and valor < 1000)),
  invitado timestamptz not null default now(),
  actualizado timestamptz,
  primary key (reto, uid)
);
create index red_reto_part_uid on public.red_reto_part (uid);
alter table public.red_comentarios enable row level security;
alter table public.red_retos enable row level security;
alter table public.red_reto_part enable row level security;

alter table public.red_denuncias drop constraint red_denuncias_tipo_check;
alter table public.red_denuncias add constraint red_denuncias_tipo_check check (tipo in ('perfil', 'post', 'comentario'));

-- ---------- las fotos ahora traen cuántos comentarios tienen ----------
create or replace function public.red_post_json(x public.red_posts) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', x.id, 'uid', x.uid, 'foto', x.foto, 'texto', x.texto, 'creado', x.creado,
    'likes', (select count(*) from public.red_likes l where l.tipo = 'post' and l.objetivo = x.id),
    'yo', exists (select 1 from public.red_likes l where l.tipo = 'post' and l.objetivo = x.id and l.uid = auth.uid()),
    'comentarios', (select count(*) from public.red_comentarios c where c.post = x.id and not public.red_bloq(auth.uid(), c.uid)))
$$;
-- una foto suelta (para abrirla desde un aviso)
create function public.red_post(id uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); x public.red_posts;
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  select * into x from public.red_posts p where p.id = red_post.id;
  if not found or not public.red_ve(me, x.uid) then return null; end if;
  return public.red_post_json(x) || jsonb_build_object('autor', public.red_tarjeta(x.uid));
end $$;

-- ---------- comentarios ----------
create function public.red_com_json(c public.red_comentarios, dueno uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'texto', c.texto, 'creado', c.creado, 'autor', public.red_tarjeta(c.uid),
    'borrar', c.uid = auth.uid() or dueno = auth.uid())
$$;
create function public.red_comentarios(p uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); d uuid;
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  select uid into d from public.red_posts where id = p;
  if d is null or not public.red_ve(me, d) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(public.red_com_json(c, d) order by c.creado) from (
    select * from public.red_comentarios x where x.post = p and not public.red_bloq(me, x.uid) order by x.creado desc limit 200) c), '[]'::jsonb);
end $$;
create function public.red_comentar(p uuid, texto text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := public.red_yo_ok(); d uuid; t text := trim(coalesce(texto, '')); c public.red_comentarios;
begin
  select uid into d from public.red_posts where id = p;
  if d is null or not public.red_ve(me, d) then raise exception 'No disponible'; end if;
  if t = '' then raise exception 'Escribe un comentario'; end if;
  if (select count(*) from public.red_comentarios x where x.uid = me and x.creado > now() - interval '1 hour') >= 60 then
    raise exception 'Has comentado mucho en poco tiempo. Espera un rato.'; end if;
  insert into public.red_comentarios (post, uid, texto) values (p, me, left(t, 300)) returning * into c;
  return public.red_com_json(c, d);
end $$;
-- lo borra quien lo escribió o el dueño de la foto
create function public.red_borrar_comentario(id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  delete from public.red_comentarios c where c.id = red_borrar_comentario.id
    and (c.uid = me or exists (select 1 from public.red_posts p where p.id = c.post and p.uid = me));
end $$;

-- ---------- avisos: se calculan de lo que ya hay (me gusta, seguidores, comentarios y retos) ----------
create function public.red_avisos() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('k', a.k, 'quien', public.red_tarjeta(a.quien), 'obj', a.obj, 'texto', a.texto, 'creado', a.creado) order by a.creado desc) from (
    select * from (
      select 'like_post' k, l.uid quien, l.objetivo obj, null::text texto, l.creado from public.red_likes l join public.red_posts p on l.tipo = 'post' and p.id = l.objetivo where p.uid = me and l.uid <> me
      union all select 'like_perfil', l.uid, null, null, l.creado from public.red_likes l where l.tipo = 'perfil' and l.objetivo = me
      union all select case when s.aceptado then 'sigue' else 'solicitud' end, s.seguidor, null, null, s.creado from public.red_seguir s where s.seguido = me
      union all select 'comentario', c.uid, c.post, left(c.texto, 80), c.creado from public.red_comentarios c join public.red_posts p on p.id = c.post where p.uid = me and c.uid <> me
      union all select 'reto', r.creador, r.id, r.tipo, rp.invitado from public.red_reto_part rp join public.red_retos r on r.id = rp.reto
        where rp.uid = me and r.creador <> me and not rp.dentro and r.fin > now()
    ) x where x.creado > now() - interval '30 days' and not public.red_bloq(me, x.quien) and exists (select 1 from public.red_perfiles q where q.uid = x.quien)
    order by x.creado desc limit 60) a), '[]'::jsonb);
end $$;
create function public.red_avisos_visto() returns void language sql security definer set search_path = '' as $$
  update public.red_perfiles set avisos_visto = now() where uid = auth.uid()
$$;
create or replace function public.red_yo() returns jsonb language sql stable security definer set search_path = '' as $$
  select case when auth.uid() is null then null else (
    select to_jsonb(p) || jsonb_build_object('solicitudes', (select count(*) from public.red_seguir s where s.seguido = p.uid and not s.aceptado),
      'avisos', (select count(*) from jsonb_array_elements(public.red_avisos()) e where (e->>'creado')::timestamptz > p.avisos_visto))
    from public.red_perfiles p where p.uid = auth.uid()) end
$$;

-- ---------- guardar el perfil ahora también guarda las marcas en número ----------
create or replace function public.red_guardar(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); u text := lower(trim(p->>'usuario')); n text := trim(p->>'nombre'); nuevo boolean; pub boolean; men boolean;
  st jsonb := coalesce(p->'stats', '[]'::jsonb); mk jsonb;
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  if u is null or u !~ '^[a-z0-9_.]{3,20}$' then raise exception 'El usuario debe tener de 3 a 20 letras, números, punto o guion bajo'; end if;
  if n is null or n = '' then raise exception 'Escribe tu nombre'; end if;
  if exists (select 1 from public.red_perfiles where usuario = u and uid <> me) then raise exception 'Ese usuario ya está ocupado'; end if;
  if (p->>'foto') is not null and split_part(p->>'foto', '/', 1) <> me::text then raise exception 'Foto no válida'; end if;
  if jsonb_typeof(st) <> 'array' then st := '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('l', left(e->>'l', 40), 'v', left(e->>'v', 24))), '[]'::jsonb) into st
    from (select e from jsonb_array_elements(st) e where jsonb_typeof(e) = 'object' and e ? 'l' and e ? 'v' limit 12) s;
  select coalesce(jsonb_object_agg(e.key, round(e.value::text::numeric, 3)), '{}'::jsonb) into mk
    from jsonb_each(case when jsonb_typeof(p->'marcas') = 'object' then p->'marcas' else '{}'::jsonb end) e
    where e.key in ('cmj', 'sj', 'atq', 'rsi', 's10', 's20', 's30') and jsonb_typeof(e.value) = 'number'
      and e.value::text::numeric > 0 and e.value::text::numeric < 1000;
  nuevo := not exists (select 1 from public.red_perfiles where uid = me);
  men := coalesce((p->>'menor')::boolean, true);
  pub := coalesce((p->>'publico')::boolean, false);
  if nuevo and men then pub := false; end if;   -- los menores empiezan en privado
  insert into public.red_perfiles as r (uid, usuario, nombre, deporte, bio, foto, publico, menor, stats, marcas)
  values (me, u, left(n, 40), nullif(left(trim(p->>'deporte'), 40), ''), nullif(left(trim(p->>'bio'), 160), ''), p->>'foto', pub, men, st, mk)
  on conflict (uid) do update set usuario = excluded.usuario, nombre = excluded.nombre, deporte = excluded.deporte, bio = excluded.bio,
    foto = excluded.foto, publico = excluded.publico, menor = excluded.menor, stats = excluded.stats, marcas = excluded.marcas, actualizado = now();
  if pub then update public.red_seguir set aceptado = true where seguido = me and not aceptado; end if;   -- al pasar a público se aceptan las solicitudes
  return public.red_yo();
end $$;
create or replace function public.red_borrar_perfil() returns text[] language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); f text[];
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  select array_agg(foto) into f from (select foto from public.red_posts where uid = me union all select foto from public.red_perfiles where uid = me and foto is not null) x;
  delete from public.red_likes where uid = me or (tipo = 'perfil' and objetivo = me) or (tipo = 'post' and objetivo in (select id from public.red_posts where uid = me));
  delete from public.red_comentarios where uid = me;
  delete from public.red_retos where creador = me;
  delete from public.red_reto_part where uid = me;
  delete from public.red_posts where uid = me;
  delete from public.red_seguir where seguidor = me or seguido = me;
  delete from public.red_bloqueos where uid = me;
  delete from public.red_perfiles where uid = me;
  return coalesce(f, '{}');
end $$;

-- ---------- ranking entre amigos: tú y la gente que sigues ----------
create function public.red_ranking(k text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); menos boolean := k in ('s10', 's20', 's30');
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  if k is null or k not in ('cmj', 'sj', 'atq', 'rsi', 's10', 's20', 's30') then raise exception 'Marca no válida'; end if;
  return coalesce((select jsonb_agg(public.red_tarjeta(x.uid) || jsonb_build_object('v', x.v, 'yo', x.uid = me)
      order by case when menos then x.v end asc, case when not menos then x.v end desc) from (
    select p.uid, (p.marcas->>k)::numeric v from public.red_perfiles p
    where jsonb_typeof(p.marcas->k) = 'number'
      and (p.uid = me or (exists (select 1 from public.red_seguir s where s.seguidor = me and s.seguido = p.uid and s.aceptado) and not public.red_bloq(me, p.uid)))
    limit 300) x), '[]'::jsonb);
end $$;

-- ---------- retos ----------
create function public.red_reto_ok(k text, v numeric) returns boolean language sql immutable set search_path = '' as $$
  select case when k in ('cmj', 'sj', 'atq') then v between 1 and 120 when k = 'rsi' then v between 0.05 and 5
    when k = 's10' then v between 1 and 5 when k = 's20' then v between 2 and 8 when k = 's30' then v between 3 and 10 else false end
$$;
-- invitas a gente que sigues o que te sigue; tú entras al crearlo
create function public.red_reto_crear(k text, dias int, invitados uuid[]) returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := public.red_yo_ok(); r uuid; n int;
begin
  if k is null or k not in ('cmj', 'sj', 'atq', 'rsi', 's10', 's20', 's30') then raise exception 'Marca no válida'; end if;
  if dias is null or dias not between 1 and 30 then raise exception 'Elige de 1 a 30 días'; end if;
  if coalesce(cardinality(invitados), 0) = 0 then raise exception 'Invita al menos a una persona'; end if;
  if cardinality(invitados) > 30 then raise exception 'Puedes invitar hasta 30 personas'; end if;
  if (select count(*) from public.red_retos x where x.creador = me and x.creado > now() - interval '1 day') >= 10 then raise exception 'Ya creaste 10 retos hoy'; end if;
  insert into public.red_retos (creador, tipo, fin) values (me, k, now() + make_interval(days => dias)) returning id into r;
  insert into public.red_reto_part (reto, uid, dentro) values (r, me, true);
  insert into public.red_reto_part (reto, uid)
    select r, i.u from (select distinct unnest(invitados) u) i
    where i.u <> me and not public.red_bloq(me, i.u) and exists (select 1 from public.red_perfiles q where q.uid = i.u)
      and (exists (select 1 from public.red_seguir s where s.seguidor = me and s.seguido = i.u and s.aceptado)
        or exists (select 1 from public.red_seguir s where s.seguidor = i.u and s.seguido = me and s.aceptado));
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Solo puedes retar a gente que sigues o que te sigue'; end if;
  return r;
end $$;
create function public.red_reto_responder(r uuid, si boolean) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := public.red_yo_ok();
begin
  if si then update public.red_reto_part rp set dentro = true where rp.reto = r and rp.uid = me
      and exists (select 1 from public.red_retos x where x.id = r and x.fin > now());
  else delete from public.red_reto_part rp where rp.reto = r and rp.uid = me; end if;
end $$;
-- la app manda tu mejor marca desde que empezó el reto (o null si aún no tienes)
create function public.red_reto_marca(r uuid, v numeric) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k text;
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  select tipo into k from public.red_retos x where x.id = r and now() between x.inicio and x.fin;
  if k is null then return; end if;
  if v is not null and not public.red_reto_ok(k, v) then raise exception 'Marca fuera de rango'; end if;
  update public.red_reto_part rp set valor = round(v, 3), actualizado = now() where rp.reto = r and rp.uid = me and rp.dentro;
end $$;
-- quien lo creó lo cancela para todos; el resto sale
create function public.red_reto_salir(r uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  if exists (select 1 from public.red_retos x where x.id = r and x.creador = me) then delete from public.red_retos x where x.id = r;
  else delete from public.red_reto_part rp where rp.reto = r and rp.uid = me; end if;
end $$;
-- tus retos (activos y los terminados hace menos de 30 días); de los demás solo se ve quien aceptó
create function public.red_retos() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'k', r.tipo, 'inicio', r.inicio, 'fin', r.fin, 'activo', r.fin > now(),
      'creador', public.red_tarjeta(r.creador), 'mio', r.creador = me, 'dentro', rp.dentro,
      'pendientes', (select count(*) from public.red_reto_part q where q.reto = r.id and not q.dentro),
      'gente', (select coalesce(jsonb_agg(public.red_tarjeta(q.uid) || jsonb_build_object('v', q.valor, 'yo', q.uid = me)
          order by case when r.tipo like 's%' then q.valor end asc nulls last, case when r.tipo not like 's%' then q.valor end desc nulls last), '[]'::jsonb)
        from public.red_reto_part q where q.reto = r.id and q.dentro and (q.uid = me or not public.red_bloq(me, q.uid))
          and exists (select 1 from public.red_perfiles z where z.uid = q.uid)))
      order by (r.fin > now()) desc, r.fin desc)
    from public.red_reto_part rp join public.red_retos r on r.id = rp.reto
    where rp.uid = me and r.fin > now() - interval '30 days'), '[]'::jsonb);
end $$;

-- ---------- permisos ----------
revoke execute on function public.red_com_json(public.red_comentarios, uuid), public.red_reto_ok(text, numeric) from public, anon, authenticated;
revoke execute on function public.red_post(uuid), public.red_comentarios(uuid), public.red_comentar(uuid, text), public.red_borrar_comentario(uuid),
  public.red_avisos(), public.red_avisos_visto(), public.red_ranking(text), public.red_reto_crear(text, int, uuid[]), public.red_reto_responder(uuid, boolean),
  public.red_reto_marca(uuid, numeric), public.red_reto_salir(uuid), public.red_retos() from public, anon;
grant execute on function public.red_post(uuid), public.red_comentarios(uuid), public.red_comentar(uuid, text), public.red_borrar_comentario(uuid),
  public.red_avisos(), public.red_avisos_visto(), public.red_ranking(text), public.red_reto_crear(text, int, uuid[]), public.red_reto_responder(uuid, boolean),
  public.red_reto_marca(uuid, numeric), public.red_reto_salir(uuid), public.red_retos() to authenticated;
