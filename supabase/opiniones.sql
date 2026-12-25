-- Opiniones: quien usa Ímpetu cuenta qué falla o qué le falta, y solo el dueño de la app las lee.
-- Son anónimas: no se guarda la cuenta, el correo, el equipo ni la IP. «tel» es la huella de un número al azar del teléfono,
-- solo sirve para frenar envíos repetidos y se borra al día siguiente. Cada opinión se borra sola al año.
-- Quién es el dueño no está en este archivo (el repositorio es público): se añade a mano su cuenta en app_duenos.

create table if not exists public.app_duenos (uid uuid primary key references auth.users (id) on delete cascade);
create table if not exists public.opiniones (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('falla', 'falta', 'otra')),
  texto text not null check (char_length(texto) between 3 and 1000),
  pantalla text not null default '' check (char_length(pantalla) <= 80),
  perfil text, version text, equipo text, idioma text, error text, tel text,
  leida timestamptz, hecha boolean not null default false, creado timestamptz not null default now());
create index if not exists opiniones_creado on public.opiniones (creado);
-- sin políticas: solo las funciones de abajo las tocan
alter table public.app_duenos enable row level security;
alter table public.opiniones enable row level security;
revoke all on public.app_duenos, public.opiniones from anon, authenticated;

create or replace function public.sl_es_dueno() returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.app_duenos d where d.uid = auth.uid())
$$;

-- cada hora: las de hace más de un año se borran y el número del teléfono se olvida al día siguiente
create or replace function public.sl_opiniones_limpia() returns void language sql security definer set search_path to '' as $$
  delete from public.opiniones where creado < now() - interval '1 year';
  update public.opiniones set tel = null where tel is not null and creado < now() - interval '1 day';
$$;

-- enviar: con cuenta o sin ella. Como mucho 10 al día por teléfono y 300 al día en total.
create or replace function public.sl_opinion(o jsonb) returns void language plpgsql security definer set search_path to '' as $$
declare t text; k text; s record; n integer := 0;
  c constant text := '[\x01-\x09\x0B-\x1F\x7F]';   -- caracteres de control, menos el salto de línea
begin
  if jsonb_typeof(o) is distinct from 'object' or pg_column_size(o) > 12000 then raise exception 'datos no válidos'; end if;
  t := btrim(regexp_replace(coalesce(o->>'texto', ''), c, ' ', 'g'), E' \n');
  if char_length(t) < 3 or char_length(t) > 1000 or coalesce(o->>'tipo', '') not in ('falla', 'falta', 'otra') or char_length(coalesce(o->>'tel', '')) not between 8 and 80 then raise exception 'datos no válidos'; end if;
  k := public.sl_team_key(o->>'tel');
  perform pg_advisory_xact_lock(hashtext('sl_opinion'));   -- de una en una, para que los límites se cumplan
  perform public.sl_opiniones_limpia();
  if exists (select 1 from public.opiniones x where x.tel = k and x.texto = t) then return; end if;   -- repetida: el teléfono no supo que ya había llegado
  if (select count(*) from public.opiniones x where x.tel = k) >= 10 then raise exception 'limite'; end if;
  if (select count(*) from public.opiniones x where x.creado > now() - interval '1 day') >= 300 then raise exception 'limite'; end if;
  insert into public.opiniones (tipo, texto, pantalla, perfil, version, equipo, idioma, error, tel) values (o->>'tipo', t,
    left(regexp_replace(coalesce(o->>'pantalla', ''), c || '|\n', ' ', 'g'), 80),
    case when o->>'perfil' in ('atleta', 'coach') then o->>'perfil' end,
    substring(o->>'version' from '^v[0-9]{1,6}$'), left(regexp_replace(o->>'equipo', c || '|\n', ' ', 'g'), 80),
    substring(o->>'idioma' from '^(es|en|pt)$'), nullif(left(regexp_replace(coalesce(o->>'error', ''), c, ' ', 'g'), 400), ''), k);
  -- aviso al teléfono del dueño, sin el texto (se lee en la app) y como mucho uno cada 10 minutos
  begin
    for s in select p.endpoint from public.push_subs p join public.app_duenos d on d.uid = p.uid
      where public.sl_aviso_quiere(p.prefs, 'opinion')
        and not exists (select 1 from public.push_cola q where q.endpoint = p.endpoint and q.tipo = 'opinion' and q.creado > now() - interval '10 minutes') loop
      perform public.sl_aviso_cola(s.endpoint, 'opinion', 'Ímpetu', 'Te llegó una opinión nueva. Toca para leerla.', 'opiniones', 'opinion'); n := n + 1;
    end loop;
    if n > 0 then perform public.sl_aviso_envia_ya(); end if;
  exception when others then raise warning 'aviso de opinión: %', sqlerrm;   -- la opinión se guarda aunque el aviso falle
  end;
end $$;

-- cuántas hay sin leer; null si quien pregunta no es el dueño
create or replace function public.sl_opiniones_yo() returns integer language sql stable security definer set search_path to '' as $$
  select case when public.sl_es_dueno() then (select count(*)::integer from public.opiniones where leida is null) end
$$;

-- las lee el dueño (las 500 más nuevas); al pedirlas quedan leídas, y «nueva» dice cuáles no lo estaban
create or replace function public.sl_opiniones() returns jsonb language plpgsql security definer set search_path to '' as $$
declare r jsonb;
begin
  if not public.sl_es_dueno() then raise exception 'no autorizado'; end if;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.creado desc, x.id desc), '[]') into r from (
    select o.id, o.tipo, o.texto, o.pantalla, o.perfil, o.version, o.equipo, o.idioma, o.error, o.hecha, o.creado, o.leida is null as nueva
    from public.opiniones o order by o.creado desc, o.id desc limit 500) x;
  update public.opiniones o set leida = now() where o.leida is null and o.id in (select (e->>'id')::bigint from jsonb_array_elements(r) e);
  return r;
end $$;

-- el dueño la marca como hecha, la vuelve a abrir o la borra
create or replace function public.sl_opinion_marca(id bigint, que text) returns void language plpgsql security definer set search_path to '' as $$
#variable_conflict use_column
begin
  if not public.sl_es_dueno() then raise exception 'no autorizado'; end if;
  if que = 'borrar' then delete from public.opiniones o where o.id = sl_opinion_marca.id;
  elsif que in ('hecha', 'abrir') then update public.opiniones o set hecha = que = 'hecha' where o.id = sl_opinion_marca.id;
  else raise exception 'datos no válidos'; end if;
end $$;

revoke all on function public.sl_es_dueno(), public.sl_opiniones_limpia() from public, anon, authenticated;
revoke all on function public.sl_opinion(jsonb), public.sl_opiniones_yo(), public.sl_opiniones(), public.sl_opinion_marca(bigint, text) from public, anon, authenticated;
grant execute on function public.sl_opinion(jsonb) to anon, authenticated;
grant execute on function public.sl_opiniones_yo(), public.sl_opiniones(), public.sl_opinion_marca(bigint, text) to authenticated;
select cron.schedule('impetu-opiniones', '23 * * * *', 'select public.sl_opiniones_limpia()');
