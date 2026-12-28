-- Refuerzo de la revisión del 27 de diciembre: nombres del muro, avisos de enlaces retirados y topes de uso.
-- Parte de las funciones tal como están en línea y se detiene, sin cambiar nada, si alguna no es como se esperaba.
begin;
create function pg_temp.cambia(f regprocedure, de text, a text) returns void language plpgsql as $$
declare d text := pg_get_functiondef(f);
begin
  if position(a in d) > 0 then return; end if;   -- ya estaba puesto
  if (length(d) - length(replace(d, de, ''))) <> length(de) then raise exception '% no es como se esperaba', f; end if;
  execute replace(d, de, a);
end $$;

-- 1. Muro: cada mensaje, comentario o aplauso sale con el nombre que esa persona tiene en el equipo, no con el que mande su teléfono
select pg_temp.cambia('public.sl_athlete_push_rows(text,jsonb)',
  $q$declare l public.athlete_links; r jsonb; n integer := 0; ru bigint;$q$,
  $q$declare l public.athlete_links; r jsonb; n integer := 0; ru bigint; nom text;$q$);
select pg_temp.cambia('public.sl_athlete_push_rows(text,jsonb)',
  $q$  for r in select * from jsonb_array_elements(rows) loop$q$,
  $q$  select left(nullif(trim(a.data->>'name'), ''), 40) into nom from public.items a where a.team = l.team and a.id = l.athlete and a.kind = 'athlete' and not a.deleted;
  nom := coalesce(nom, 'Atleta');
  for r in select * from jsonb_array_elements(rows) loop$q$);
select pg_temp.cambia('public.sl_athlete_push_rows(text,jsonb)',
  $q$      insert into public.items as i (team, id, kind, data, deleted, u)$q$,
  $q$      if r->>'kind' in ('post', 'kudo', 'cmt') then r := jsonb_set(r, '{data}', (r->'data') - 'co' || jsonb_build_object('by', nom)); end if;   -- firma quien es
      insert into public.items as i (team, id, kind, data, deleted, u)$q$);
select pg_temp.cambia('public.sl_c_push(text,jsonb)',
  $q$      d := (d - 'athlete') || jsonb_build_object('co', l.id);$q$,
  $q$      d := (d - 'athlete') || jsonb_build_object('co', l.id, 'by', left(l.name, 40));$q$);

-- 2. Al retirar o cambiar el enlace de un atleta, el teléfono que lo tenía deja de recibir los avisos del equipo.
--    El teléfono con el enlace nuevo se apunta solo al abrir la app.
create or replace function public.sl_enlace_fuera() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.push_cola c using public.push_subs s
    where s.rol = 'atleta' and s.team = old.team and s.athlete = old.athlete and c.endpoint = s.endpoint and c.enviado is null and c.tipo in ('plan', 'nota', 'evento');
  update public.push_subs s set team = null, athlete = null, rol = null where s.rol = 'atleta' and s.team = old.team and s.athlete = old.athlete;
  return null;
end $$;
revoke execute on function public.sl_enlace_fuera() from public, anon, authenticated, service_role;
drop trigger if exists sl_enlace_fuera on public.athlete_links;
create trigger sl_enlace_fuera after delete on public.athlete_links for each row execute function public.sl_enlace_fuera();

-- 3. Comunidad: tope de solicitudes de seguir por hora
select pg_temp.cambia('public.red_seguir(uuid,boolean)',
  $q$  insert into public.red_seguir (seguidor, seguido, aceptado)$q$,
  $q$  begin perform public.sl_limite('seguir:' || me, 1, 60, interval '1 hour');
  exception when raise_exception then raise exception 'Has seguido a mucha gente en poco tiempo. Espera un rato.'; end;
  insert into public.red_seguir (seguidor, seguido, aceptado)$q$);

-- 4. Charla con IA: tope de intentos al día por cuenta, salgan bien o no
select pg_temp.cambia('public.sl_charla_usar(uuid)',
  $q$  insert into public.charla_uso as x (uid, mes, n) values (p_uid, m, 1)$q$,
  $q$  begin perform public.sl_limite('charla:' || p_uid, 1, 60, interval '1 day');
  exception when raise_exception then return jsonb_build_object('no', 'dia'); end;
  insert into public.charla_uso as x (uid, mes, n) values (p_uid, m, 1)$q$);

-- 5. Opiniones: tope por conexión, para que nadie llene el buzón de los demás
select pg_temp.cambia('public.sl_opinion(jsonb)',
  $q$  insert into public.opiniones (tipo, texto,$q$,
  $q$  perform public.sl_limite_ip('opinion', 1, 40, interval '1 day');
  insert into public.opiniones (tipo, texto,$q$);

-- 6. Fotos de Comunidad: tope por cuenta (80 al día y 600 en total)
create or replace function public.red_cabe() returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and count(*) < 600 and count(*) filter (where o.created_at > now() - interval '1 day') < 80
  from storage.objects o where o.bucket_id = 'red' and o.name like auth.uid()::text || '/%'
$$;
revoke execute on function public.red_cabe() from public, anon;
grant execute on function public.red_cabe() to authenticated;
alter policy red_subir on storage.objects with check (bucket_id = 'red' and (storage.foldername(name))[1] = (auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/(avatar-)?[0-9a-z]{6,24}\.(webp|jpg)$' and public.red_cabe());
commit;
