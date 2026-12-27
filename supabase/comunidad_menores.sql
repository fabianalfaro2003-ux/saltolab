-- Comunidad: un menor de 18 años no sale en el buscador ni en las listas de otras personas.
-- Lo encuentra quien escribe su usuario exacto, y ven quién es las personas con las que ya tiene trato (a quien siguió o quien aceptó).

-- ¿puede v ver quién es o? Los adultos, siempre; un menor, solo si v ya lo sigue o si él sigue (o pidió seguir) a v
create function public.red_halla(v uuid, o uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select v is not null and (v = o
    or not exists (select 1 from public.red_perfiles p where p.uid = o and p.menor)
    or exists (select 1 from public.red_seguir s where (s.seguidor = v and s.seguido = o and s.aceptado) or (s.seguidor = o and s.seguido = v)))
$$;
-- la tarjeta de alguien vista por v: si no puede saber quién es, va sin nombre, usuario, foto ni identificador
create function public.red_tarjeta_para(v uuid, o uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.red_halla(v, o) then public.red_tarjeta(o)
    else jsonb_build_object('uid', '', 'usuario', '', 'nombre', 'Perfil oculto', 'foto', null, 'deporte', null, 'publico', true, 'oculto', true) end
$$;
revoke execute on function public.red_halla(uuid, uuid), public.red_tarjeta_para(uuid, uuid) from public, anon, authenticated;

-- buscar: por nombre o por el comienzo del usuario salen los que v puede ver; con el usuario exacto (con o sin @), cualquiera.
-- Tiene un tope por cuenta para que no se puedan probar usuarios al azar
create or replace function public.red_buscar(q text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := auth.uid(); u text := ltrim(lower(trim(coalesce(q, ''))), '@'); t text;
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  t := replace(replace(replace(left(u, 40), '\', ''), '%', ''), '_', '\_');
  if t <> '' then
    begin perform public.sl_limite('busca:' || me, 1, 300, interval '1 hour');
    exception when raise_exception then raise exception 'Has buscado mucho en poco tiempo. Espera un rato.'; end;
  end if;
  return coalesce((select jsonb_agg(public.red_tarjeta(p.uid) order by (p.usuario = u) desc, p.publico desc, p.actualizado desc) from (
    select p.uid, p.usuario, p.publico, p.actualizado from public.red_perfiles p
    where p.uid <> me and not public.red_bloq(me, p.uid)
      and (p.usuario = u
        or (t = '' and p.publico or t <> '' and (p.usuario like t || '%' or lower(p.nombre) like '%' || t || '%'))
          and (not p.menor or public.red_halla(me, p.uid)))
    order by (p.usuario = u) desc, p.publico desc, p.actualizado desc limit 30) p), '[]'::jsonb);
end $$;

-- seguidores y seguidos: en las listas propias salen todos; en las de otra persona, solo los que v puede ver
create or replace function public.red_lista(o uuid, cual text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if not public.red_ve(me, o) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(public.red_tarjeta(q.u)) from (
    select case when cual = 'seguidos' then s.seguido else s.seguidor end u from public.red_seguir s
    where s.aceptado and (cual = 'seguidos' and s.seguidor = o or cual <> 'seguidos' and s.seguido = o)
    order by s.creado desc limit 300) q where not public.red_bloq(me, q.u) and (me = o or public.red_halla(me, q.u))), '[]'::jsonb);
end $$;

-- comentarios: el dueño de la foto siempre sabe quién escribe en ella; los demás, solo si pueden ver quién es
create or replace function public.red_com_json(c public.red_comentarios, dueno uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'texto', c.texto, 'creado', c.creado,
    'autor', case when dueno = auth.uid() then public.red_tarjeta(c.uid) else public.red_tarjeta_para(auth.uid(), c.uid) end,
    'borrar', c.uid = auth.uid() or dueno = auth.uid())
$$;

-- retos: la marca sale siempre; el nombre y la foto de cada participante, solo si v puede ver quién es
create or replace function public.red_retos() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'k', r.tipo, 'inicio', r.inicio, 'fin', r.fin, 'activo', r.fin > now(),
      'creador', public.red_tarjeta_para(me, r.creador), 'mio', r.creador = me, 'dentro', rp.dentro,
      'pendientes', (select count(*) from public.red_reto_part q where q.reto = r.id and not q.dentro),
      'gente', (select coalesce(jsonb_agg(public.red_tarjeta_para(me, q.uid) || jsonb_build_object('v', q.valor, 'yo', q.uid = me)
          order by case when r.tipo like 's%' then q.valor end asc nulls last, case when r.tipo not like 's%' then q.valor end desc nulls last), '[]'::jsonb)
        from public.red_reto_part q where q.reto = r.id and q.dentro and (q.uid = me or not public.red_bloq(me, q.uid))
          and exists (select 1 from public.red_perfiles z where z.uid = q.uid)))
      order by (r.fin > now()) desc, r.fin desc)
    from public.red_reto_part rp join public.red_retos r on r.id = rp.reto
    where rp.uid = me and r.fin > now() - interval '30 days'), '[]'::jsonb);
end $$;

-- fotos: cada quien maneja su carpeta; las de los demás solo se descargan de a una, con su dirección
alter policy red_ver on storage.objects using (bucket_id = 'red' and (
  (storage.foldername(name))[1] = (select auth.uid())::text
  or storage.allow_only_operation('object.get_authenticated') and public.red_ve_ruta(name)));
