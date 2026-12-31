-- Comunidad: mensajes entre amigos (chat de a dos).
-- Quién puede escribirle a quién: dos personas que SE SIGUEN LAS DOS (cada una aceptó a la otra), las dos de 18 años o más,
-- sin bloqueos, con el chat encendido. Todo se comprueba aquí, en cada mensaje; la app solo lo muestra.
-- La edad es la que cada uno dice en su perfil. Quien dijo que es menor y luego cambia la respuesta espera 30 días, aunque borre el perfil y lo cree otra vez.
-- Solo texto. Los mensajes duran 12 meses y no entran en las copias de seguridad (ver FUERA en functions/respaldo).
-- Tablas sin políticas, como las demás de Comunidad: solo se usan a través de funciones que comprueban la sesión.
begin;
create function pg_temp.cambia(f regprocedure, de text, a text) returns void language plpgsql as $$
declare d text := pg_get_functiondef(f);
begin
  if position(a in d) > 0 then return; end if;   -- ya estaba puesto
  if (length(d) - length(replace(d, de, ''))) <> length(de) then raise exception '% no es como se esperaba', f; end if;
  execute replace(d, de, a);
end $$;

-- ---------- tablas ----------
create table public.red_chats (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  creado timestamptz not null default now(),
  unique (a, b), check (a < b)
);
create index red_chats_b on public.red_chats (b);
create table public.red_chat_gente (   -- lo de cada uno en esa conversación
  chat uuid not null references public.red_chats(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  leido bigint not null default 0,      -- hasta qué mensaje leyó
  desde bigint not null default 0,      -- «Borrar chat»: los de antes ya no los ve
  silencio boolean not null default false,
  visto_en timestamptz,                 -- la última vez que tuvo la conversación abierta: mientras la mira no se le avisa
  primary key (chat, uid)
);
create index red_chat_gente_uid on public.red_chat_gente (uid);
create table public.red_mensajes (
  id bigint generated always as identity primary key,
  chat uuid not null references public.red_chats(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  texto text check (char_length(texto) between 1 and 1000),   -- null: quien lo escribió lo borró
  cid text not null check (cid ~ '^[a-z0-9]{8,40}$'),         -- lo pone el teléfono: si reintenta, no se repite
  creado timestamptz not null default now(),
  unique (chat, uid, cid)
);
create index red_mensajes_chat on public.red_mensajes (chat, id desc);
create index red_mensajes_uid on public.red_mensajes (uid);
create index red_mensajes_creado on public.red_mensajes (creado);
create table public.red_chat_reglas (   -- sobrevive a borrar el perfil de Comunidad
  uid uuid primary key references auth.users(id) on delete cascade,
  menor_dijo timestamptz,   -- la última vez que dijo tener menos de 18
  cerrado timestamptz       -- el dueño de la app le cerró el chat por una denuncia
);
alter table public.red_chats enable row level security;
alter table public.red_chat_gente enable row level security;
alter table public.red_mensajes enable row level security;
alter table public.red_chat_reglas enable row level security;
revoke all on public.red_chats, public.red_chat_gente, public.red_mensajes, public.red_chat_reglas from public, anon, authenticated;
alter table public.red_perfiles add column chat boolean not null default true;
insert into public.red_chat_reglas (uid, menor_dijo) select uid, now() from public.red_perfiles where menor;

-- denuncias: ahora también de un chat, con la copia de los mensajes que ve quien denuncia
alter table public.red_denuncias add column prueba jsonb, add column hecha boolean not null default false, add column leida timestamptz;
alter table public.red_denuncias drop constraint red_denuncias_tipo_check;
alter table public.red_denuncias add constraint red_denuncias_tipo_check check (tipo in ('perfil', 'post', 'comentario', 'chat'));

-- ---------- quién puede ----------
create function public.red_adulto(u uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.red_perfiles p where p.uid = u and not p.menor)
    and not exists (select 1 from public.red_chat_reglas r where r.uid = u and r.menor_dijo > now() - interval '30 days')
$$;
create function public.red_amigos(x uuid, y uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.red_seguir s where s.aceptado and ((s.seguidor = x and s.seguido = y) or (s.seguidor = y and s.seguido = x))) = 2
$$;
-- la conversación se ve (para leer lo que ya había)
create function public.red_chat_ve(x uuid, y uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select x is not null and x <> y and public.red_adulto(x) and public.red_adulto(y) and not public.red_bloq(x, y)
$$;
create function public.red_chat_puede(x uuid, y uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select public.red_chat_ve(x, y) and public.red_amigos(x, y)
    and (select count(*) from public.red_perfiles p where p.uid in (x, y) and p.chat) = 2
    and not exists (select 1 from public.red_chat_reglas r where r.uid in (x, y) and r.cerrado is not null)
$$;
-- cómo está el chat para una persona: si · menor · espera (dijo ser menor hace menos de 30 días) · cerrado (por una denuncia) · apagado
create function public.red_chat_estado(u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('e', case when p.menor then 'menor' when r.menor_dijo > now() - interval '30 days' then 'espera'
      when r.cerrado is not null then 'cerrado' when not p.chat then 'apagado' else 'si' end,
    'hasta', case when not p.menor and r.menor_dijo > now() - interval '30 days' then r.menor_dijo + interval '30 days' end)
  from public.red_perfiles p left join public.red_chat_reglas r on r.uid = p.uid where p.uid = u
$$;
create function public.red_chat_id(x uuid, y uuid) returns uuid language sql stable security definer set search_path = '' as $$
  select c.id from public.red_chats c where c.a = least(x, y) and c.b = greatest(x, y)
$$;
-- cuántos mensajes sin leer (los chats silenciados no cuentan)
create function public.red_chat_nuevos(u uuid) returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.red_chat_gente g join public.red_chats c on c.id = g.chat join public.red_mensajes m on m.chat = g.chat
  where g.uid = u and not g.silencio and m.uid <> u and m.texto is not null and m.id > greatest(g.leido, g.desde)
    and public.red_chat_ve(u, case when c.a = u then c.b else c.a end)
$$;

-- al decir que es menor queda anotado cuándo; al borrar el perfil se borran sus conversaciones, para los dos
create function public.red_perfil_chat() returns trigger language plpgsql security definer set search_path = '' as $$
declare u uuid := case when tg_op = 'DELETE' then old.uid else new.uid end;
begin
  if (tg_op <> 'DELETE' and new.menor) or (tg_op <> 'INSERT' and old.menor) then
    if exists (select 1 from auth.users x where x.id = u) then   -- si se está borrando la cuenta entera, no queda nada que anotar
      insert into public.red_chat_reglas as r (uid, menor_dijo) values (u, now()) on conflict (uid) do update set menor_dijo = now();
    end if;
  end if;
  if tg_op = 'DELETE' then delete from public.red_chats c where c.a = u or c.b = u; end if;
  return null;
end $$;
create trigger red_perfil_chat after insert or update of menor or delete on public.red_perfiles for each row execute function public.red_perfil_chat();

-- ---------- leer ----------
create function public.red_chat_msj(m public.red_mensajes) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'yo', m.uid = auth.uid(), 'texto', m.texto, 'cid', case when m.uid = auth.uid() then m.cid end, 'creado', m.creado)
$$;
-- mis conversaciones, la más reciente primero
create function public.red_chat_lista() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('quien', public.red_tarjeta(x.o), 'ultimo', public.red_chat_msj(x.m), 'silencio', x.silencio, 'puede', public.red_chat_puede(me, x.o),
      'nuevos', (select count(*) from public.red_mensajes n where n.chat = x.chat and n.uid <> me and n.texto is not null and n.id > greatest(x.leido, x.desde))) order by (x.m).id desc)
    from (select g.chat, g.leido, g.desde, g.silencio, case when c.a = me then c.b else c.a end o, u.m
      from public.red_chat_gente g join public.red_chats c on c.id = g.chat
        cross join lateral (select m from public.red_mensajes m where m.chat = g.chat and m.id > g.desde order by m.id desc limit 1) u
      where g.uid = me order by (u.m).id desc limit 200) x
    where public.red_chat_ve(me, x.o)), '[]'::jsonb);
end $$;
-- los amigos a los que puedo escribir
create function public.red_chat_amigos() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  return coalesce((select jsonb_agg(public.red_tarjeta(p.uid) order by lower(p.nombre)) from (
    select q.uid, q.nombre from public.red_seguir s join public.red_perfiles q on q.uid = s.seguido
    where s.seguidor = me and s.aceptado and public.red_chat_puede(me, s.seguido) limit 500) p), '[]'::jsonb);
end $$;
-- una conversación con «o». Sin más, los últimos 40; «despues»: los que llegaron después de ese; «antes»: los 40 anteriores a ese.
-- Al pedirla queda leída (leer = false para mirar sin marcar). null = no hay conversación que se pueda ver.
create function public.red_chat_ver(o uuid, despues bigint default null, antes bigint default null, leer boolean default true) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := auth.uid(); g public.red_chat_gente; h public.red_chat_gente; r jsonb; ult bigint; k uuid;
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  if o is null or not public.red_chat_ve(me, o) then return null; end if;
  k := public.red_chat_id(me, o);
  select * into g from public.red_chat_gente x where x.chat = k and x.uid = me;
  select * into h from public.red_chat_gente x where x.chat = k and x.uid = o;
  select coalesce(jsonb_agg(public.red_chat_msj(q.m) order by (q.m).id), '[]'::jsonb), max((q.m).id) into r, ult from (
    select m from public.red_mensajes m where m.chat = k and m.id > greatest(g.desde, coalesce(despues, 0)) and (antes is null or m.id < antes)
    order by case when despues is null then m.id end desc, m.id asc limit case when despues is null then 40 else 200 end) q;
  if leer and k is not null then
    if ult > g.leido then
      update public.red_chat_gente x set leido = ult, visto_en = now() where x.chat = k and x.uid = me and x.leido < ult;
      delete from public.push_cola c using public.push_subs s where s.uid = me and c.endpoint = s.endpoint and c.tag = 'chat:' || k and c.enviado is null;
    elsif g.visto_en is null or g.visto_en < now() - interval '10 seconds' then update public.red_chat_gente x set visto_en = now() where x.chat = k and x.uid = me; end if;
  end if;
  return jsonb_build_object('mensajes', r, 'puede', public.red_chat_puede(me, o), 'amigos', public.red_amigos(me, o), 'silencio', coalesce(g.silencio, false), 'visto', coalesce(h.leido, 0))
    || case when despues is null then jsonb_build_object('quien', public.red_tarjeta(o),
        'mas', exists (select 1 from public.red_mensajes m where m.chat = k and m.id > g.desde and m.id < (r->0->>'id')::bigint)) else '{}'::jsonb end
    || jsonb_build_object('borrados', coalesce((select jsonb_agg(z.id) from (select m.id from public.red_mensajes m where m.chat = k and m.texto is null and m.id > g.desde order by m.id desc limit 200) z), '[]'::jsonb));
end $$;

-- ---------- escribir ----------
create function public.red_chat_enviar(o uuid, texto text, cid text) returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare me uuid := public.red_yo_ok(); k uuid; m public.red_mensajes;
  t text := btrim(regexp_replace(coalesce(red_chat_enviar.texto, ''), '[\x01-\x09\x0B-\x1F\x7F]', ' ', 'g'), E' \n');   -- sin caracteres de control, menos el salto de línea
begin
  if t = '' then raise exception 'Escribe un mensaje'; end if;
  if char_length(t) > 1000 then raise exception 'El mensaje es demasiado largo'; end if;
  if red_chat_enviar.cid is null or red_chat_enviar.cid !~ '^[a-z0-9]{8,40}$' then raise exception 'Mensaje no válido'; end if;
  if o is null or not public.red_chat_puede(me, o) then raise exception 'Ahora no pueden escribirse por aquí'; end if;
  begin perform public.sl_limite('chat:' || me, 1, 40, interval '1 minute'); perform public.sl_limite('chatdia:' || me, 1, 1500, interval '1 day');
  exception when raise_exception then raise exception 'Has enviado muchos mensajes en poco tiempo. Espera un rato.'; end;
  k := public.red_chat_id(me, o);
  if k is null then
    begin perform public.sl_limite('chatnuevo:' || me, 1, 30, interval '1 day');
    exception when raise_exception then raise exception 'Has empezado muchas conversaciones hoy. Prueba mañana.'; end;
    insert into public.red_chats (a, b) values (least(me, o), greatest(me, o)) on conflict (a, b) do nothing;
    k := public.red_chat_id(me, o);
    insert into public.red_chat_gente (chat, uid) values (k, me), (k, o) on conflict do nothing;
  end if;
  perform 1 from public.red_chats c where c.id = k for update;   -- de uno en uno: así los números de los mensajes salen en orden y ninguno se queda sin llegar
  insert into public.red_mensajes (chat, uid, texto, cid) values (k, me, t, red_chat_enviar.cid) on conflict (chat, uid, cid) do nothing returning * into m;
  if m.id is null then select * into m from public.red_mensajes x where x.chat = k and x.uid = me and x.cid = red_chat_enviar.cid;
  else update public.red_chat_gente x set leido = greatest(x.leido, m.id), visto_en = now() where x.chat = k and x.uid = me; end if;
  return public.red_chat_msj(m);
end $$;
-- borrar un mensaje mío, para los dos: el texto desaparece y queda «Mensaje borrado»
create function public.red_chat_borrar(id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Hace falta iniciar sesión'; end if;
  update public.red_mensajes m set texto = null where m.id = red_chat_borrar.id and m.uid = auth.uid();
end $$;
-- vaciar la conversación solo para mí; lo que ya vaciaron los dos se borra de verdad
create function public.red_chat_vaciar(o uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k uuid := public.red_chat_id(me, o);
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  update public.red_chat_gente x set desde = coalesce((select max(m.id) from public.red_mensajes m where m.chat = k), x.desde) where x.chat = k and x.uid = me;
  delete from public.red_mensajes m where m.chat = k and m.id <= (select min(x.desde) from public.red_chat_gente x where x.chat = k);
end $$;
create function public.red_chat_silencio(o uuid, si boolean) returns void language sql security definer set search_path = '' as $$
  update public.red_chat_gente x set silencio = coalesce(si, false) where x.uid = auth.uid() and x.chat = public.red_chat_id(auth.uid(), o)
$$;
-- encender o apagar el chat entero
create function public.red_chat_poner(si boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := public.red_yo_ok();
begin
  update public.red_perfiles set chat = coalesce(si, true) where uid = me;
  return public.red_chat_estado(me);
end $$;

-- ---------- denunciar ----------
-- va la copia de los últimos 40 mensajes que ve quien denuncia; se puede bloquear en el mismo paso
create function public.red_chat_denunciar(o uuid, motivo text, bloquear boolean) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k uuid := public.red_chat_id(me, o); g public.red_chat_gente; j jsonb;
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  select * into g from public.red_chat_gente x where x.chat = k and x.uid = me;
  if g.uid is null then raise exception 'No disponible'; end if;
  if (select count(*) from public.red_denuncias d where d.uid = me and d.creado > now() - interval '1 day') >= 20 then raise exception 'Demasiadas denuncias hoy'; end if;
  select jsonb_agg(jsonb_build_object('d', q.uid = me, 't', q.texto, 'c', q.creado) order by q.id) into j from (
    select * from public.red_mensajes m where m.chat = k and m.id > g.desde order by m.id desc limit 40) q;
  insert into public.red_denuncias (uid, tipo, objetivo, motivo, prueba) values (me, 'chat', o, left(trim(motivo), 300), j);
  if bloquear then perform public.red_bloquear(o, true); end if;
end $$;

-- ---------- avisos al teléfono: nunca llevan el texto del mensaje (se ven con la pantalla bloqueada) ----------
create function public.red_mensaje_aviso() returns trigger language plpgsql security definer set search_path = '' as $$
declare para uuid; nom text; s record; g public.red_chat_gente;
begin
  begin   -- un fallo aquí nunca debe frenar el mensaje
  select case when c.a = new.uid then c.b else c.a end into para from public.red_chats c where c.id = new.chat;
  select * into g from public.red_chat_gente x where x.chat = new.chat and x.uid = para;
  if g.silencio or g.visto_en > now() - interval '20 seconds' then return null; end if;   -- silenciado, o lo está leyendo ahora
  select p.nombre into nom from public.red_perfiles p where p.uid = new.uid;
  for s in select p.endpoint, p.prefs from public.push_subs p where p.uid = para loop
    if public.sl_aviso_quiere(s.prefs, 'chat') and not exists (select 1 from public.push_cola q where q.endpoint = s.endpoint and q.tag = 'chat:' || new.chat and q.creado > now() - interval '1 minute') then
      perform public.sl_aviso_cola(s.endpoint, 'chat', 'Comunidad', nom || ' te escribió un mensaje.', 'mensajes', 'chat:' || new.chat);
    end if;
  end loop;
  exception when others then raise warning 'aviso de chat: %', sqlerrm;
  end;
  return null;
end $$;
create trigger sl_aviso after insert on public.red_mensajes for each row execute function public.red_mensaje_aviso();
create trigger sl_aviso_envia after insert on public.red_mensajes for each statement execute function public.sl_aviso_envia();
-- al dueño de la app, cuando llega una denuncia de cualquier tipo (sin decir de quién)
create function public.red_denuncia_aviso() returns trigger language plpgsql security definer set search_path = '' as $$
declare s record;
begin
  begin
  for s in select p.endpoint, p.prefs from public.push_subs p join public.app_duenos d on d.uid = p.uid loop
    if public.sl_aviso_quiere(s.prefs, 'denuncia') then perform public.sl_aviso_cola(s.endpoint, 'denuncia', 'Ímpetu', 'Te llegó una denuncia de Comunidad.', 'denuncias', 'denuncia'); end if;
  end loop;
  exception when others then raise warning 'aviso de denuncia: %', sqlerrm;
  end;
  return null;
end $$;
create trigger sl_aviso after insert on public.red_denuncias for each row execute function public.red_denuncia_aviso();
create trigger sl_aviso_envia after insert on public.red_denuncias for each statement execute function public.sl_aviso_envia();

-- ---------- denuncias recibidas: solo el dueño de la app ----------
create function public.sl_denuncias_yo() returns integer language sql stable security definer set search_path = '' as $$
  select case when public.sl_es_dueno() then (select count(*)::integer from public.red_denuncias where leida is null) end
$$;
create function public.sl_denuncias() returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  if not public.sl_es_dueno() then raise exception 'no autorizado'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'tipo', x.tipo, 'motivo', x.motivo, 'creado', x.creado, 'hecha', x.hecha, 'nueva', x.leida is null, 'prueba', x.prueba,
      'de', public.red_tarjeta(x.uid), 'a', public.red_tarjeta(x.quien), 'texto', x.texto,
      'cerrado', exists (select 1 from public.red_chat_reglas g where g.uid = x.quien and g.cerrado is not null)) order by x.id desc), '[]'::jsonb) into r
  from (select d.*, case when d.tipo in ('perfil', 'chat') then d.objetivo else coalesce(p.uid, c.uid) end quien, coalesce(p.texto, c.texto) texto
    from public.red_denuncias d left join public.red_posts p on d.tipo = 'post' and p.id = d.objetivo left join public.red_comentarios c on d.tipo = 'comentario' and c.id = d.objetivo
    order by d.id desc limit 200) x;
  update public.red_denuncias d set leida = now() where d.leida is null and d.id in (select (e->>'id')::bigint from jsonb_array_elements(r) e);
  return r;
end $$;
-- hecha · abrir · borrar · cerrar (esa persona ya no puede usar el chat) · reabrir
create function public.sl_denuncia_marca(id bigint, que text) returns void language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare u uuid;
begin
  if not public.sl_es_dueno() then raise exception 'no autorizado'; end if;
  if que = 'borrar' then delete from public.red_denuncias d where d.id = sl_denuncia_marca.id;
  elsif que in ('hecha', 'abrir') then update public.red_denuncias d set hecha = que = 'hecha' where d.id = sl_denuncia_marca.id;
  elsif que in ('cerrar', 'reabrir') then
    select case when d.tipo in ('perfil', 'chat') then d.objetivo when d.tipo = 'post' then (select p.uid from public.red_posts p where p.id = d.objetivo) else (select c.uid from public.red_comentarios c where c.id = d.objetivo) end
      into u from public.red_denuncias d where d.id = sl_denuncia_marca.id;
    if u is null or not exists (select 1 from auth.users x where x.id = u) then raise exception 'esa cuenta ya no existe'; end if;
    insert into public.red_chat_reglas as r (uid, cerrado) values (u, case when que = 'cerrar' then now() end) on conflict (uid) do update set cerrado = excluded.cerrado;
  else raise exception 'datos no válidos'; end if;
end $$;

-- ---------- lo que ya había: mi perfil dice cuántos mensajes nuevos hay y cómo está mi chat; el perfil de otro, si puedo escribirle ----------
select pg_temp.cambia('public.red_yo()', $q$jsonb_build_object('solicitudes',$q$, $q$jsonb_build_object('mensajes', public.red_chat_nuevos(p.uid), 'chat_estado', public.red_chat_estado(p.uid), 'solicitudes',$q$);
select pg_temp.cambia('public.red_perfil(uuid)', $q$    'propio', me = o, 've', ve,$q$, $q$    'propio', me = o, 've', ve, 'chat', public.red_chat_puede(me, o),$q$);

-- ---------- cada día: fuera los mensajes de hace más de 12 meses y la copia que llevaban las denuncias de hace más de un año ----------
create function public.red_chat_limpia() returns void language sql security definer set search_path = '' as $$
  delete from public.red_mensajes where creado < now() - interval '12 months';
  delete from public.red_chats c where c.creado < now() - interval '1 day' and not exists (select 1 from public.red_mensajes m where m.chat = c.id);
  update public.red_denuncias set prueba = null where prueba is not null and creado < now() - interval '1 year';
$$;
select cron.schedule('impetu-chat', '37 8 * * *', 'select public.red_chat_limpia()');

-- ---------- permisos ----------
revoke all on function public.red_adulto(uuid), public.red_amigos(uuid, uuid), public.red_chat_ve(uuid, uuid), public.red_chat_puede(uuid, uuid), public.red_chat_estado(uuid), public.red_chat_id(uuid, uuid),
  public.red_chat_nuevos(uuid), public.red_perfil_chat(), public.red_chat_msj(public.red_mensajes), public.red_mensaje_aviso(), public.red_denuncia_aviso(), public.red_chat_limpia() from public, anon, authenticated;
revoke all on function public.red_chat_lista(), public.red_chat_amigos(), public.red_chat_ver(uuid, bigint, bigint, boolean), public.red_chat_enviar(uuid, text, text), public.red_chat_borrar(bigint), public.red_chat_vaciar(uuid),
  public.red_chat_silencio(uuid, boolean), public.red_chat_poner(boolean), public.red_chat_denunciar(uuid, text, boolean), public.sl_denuncias_yo(), public.sl_denuncias(), public.sl_denuncia_marca(bigint, text) from public, anon;
grant execute on function public.red_chat_lista(), public.red_chat_amigos(), public.red_chat_ver(uuid, bigint, bigint, boolean), public.red_chat_enviar(uuid, text, text), public.red_chat_borrar(bigint), public.red_chat_vaciar(uuid),
  public.red_chat_silencio(uuid, boolean), public.red_chat_poner(boolean), public.red_chat_denunciar(uuid, text, boolean), public.sl_denuncias_yo(), public.sl_denuncias(), public.sl_denuncia_marca(bigint, text) to authenticated;
commit;
