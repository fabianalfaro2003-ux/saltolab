-- La ficha del atleta unido a un equipo le llega a su entrenador también después de unirse.
-- Antes solo viajaba al unirse (sl_join); luego solo el deporte (sl_athlete_sport) y la foto (sl_athlete_photo).
-- El teléfono del atleta manda lo que cambió: peso, estatura, sexo, fecha de nacimiento (o edad) y puesto. El nombre no:
-- el de la lista del equipo lo decide el entrenador.
-- vacios = true (la primera vez desde un teléfono que ya estaba unido): solo rellena lo que la ficha del equipo no tiene,
-- para no pisar lo que el entrenador haya corregido.
create or replace function public.sl_athlete_ficha(token text, data jsonb, vacios boolean default false)
returns integer language plpgsql security definer set search_path to '' as $$
declare l public.athlete_links; d jsonb := '{}'; cur jsonb; k text; b date; e integer;
begin
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_ficha.token);
  if not found then raise exception 'enlace no válido'; end if;
  if jsonb_typeof(data) is distinct from 'object' or length(data::text) > 600 then raise exception 'datos inválidos'; end if;
  perform public.sl_gasta('a:' || l.token, jsonb_build_array(data), 20000, 20);
  -- solo campos conocidos y con valores posibles; lo demás se ignora
  if jsonb_typeof(data->'kg') = 'number' and (data->>'kg')::numeric between 15 and 300 then d := d || jsonb_build_object('kg', round((data->>'kg')::numeric, 1)::float8); end if;
  if jsonb_typeof(data->'cm') = 'number' and (data->>'cm')::numeric between 80 and 250 then d := d || jsonb_build_object('cm', round((data->>'cm')::numeric, 1)::float8); end if;
  if data->>'sex' in ('M', 'F') then d := d || jsonb_build_object('sex', data->>'sex'); end if;
  if jsonb_typeof(data->'birth') = 'string' and data->>'birth' ~ '^\d{4}-\d{2}-\d{2}$' then
    begin b := (data->>'birth')::date; exception when others then b := null; end;
    if b is not null then e := extract(year from age(current_date, b))::integer;
      if e between 5 and 99 then d := d || jsonb_build_object('birth', data->>'birth', 'age', e); end if; end if;
  end if;
  if not d ? 'age' and jsonb_typeof(data->'age') = 'number' and (data->>'age')::numeric between 5 and 99 then d := d || jsonb_build_object('age', floor((data->>'age')::numeric)); end if;
  if jsonb_typeof(data->'pos') = 'string' and length(data->>'pos') between 1 and 30 then d := d || jsonb_build_object('pos', data->>'pos'); end if;
  if d = '{}' then return 0; end if;
  select i.data into cur from public.items i where i.team = l.team and i.id = l.athlete and i.kind = 'athlete' and not i.deleted;
  if not found then return 0; end if;
  if vacios then
    for k in select jsonb_object_keys(d) loop
      if jsonb_typeof(cur->k) is not null and jsonb_typeof(cur->k) <> 'null' and not (k = 'age' and d ? 'birth' and not cur ? 'birth') then d := d - k; end if;
    end loop;
  elsif d ? 'age' and not d ? 'birth' and cur ? 'birth' then d := d - 'age';   -- con fecha de nacimiento, la edad sale de ella
  end if;
  if d = '{}' then return 0; end if;
  update public.items i
    set data = i.data || d, u = (extract(epoch from clock_timestamp()) * 1000)::bigint, updated_at = clock_timestamp()
    where i.team = l.team and i.id = l.athlete and i.kind = 'athlete' and not i.deleted;
  return (select count(*) from jsonb_object_keys(d))::integer;
end $$;
revoke execute on function public.sl_athlete_ficha(text, jsonb, boolean) from public;
grant execute on function public.sl_athlete_ficha(text, jsonb, boolean) to anon, authenticated;

-- Para deshacer: drop function public.sl_athlete_ficha(text, jsonb, boolean);
