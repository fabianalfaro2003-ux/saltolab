-- Las competiciones que crea un entrenador llegan a la app de cada atleta a quien le tocan, y el aviso solo a ellos.
--
-- Un evento del calendario (kind 'event') es de:
--   · un atleta:            data.athlete = su id
--   · un equipo del club:   data.athlete = 'equipo' y data.grp = el id del equipo
--   · todos los atletas:    data.athlete = 'equipo' sin data.grp
-- Antes no se guardaba el equipo (el aviso salía para todos) y el atleta no recibía nada de lo marcado 'equipo'.
-- Las fases del grupo (pretemporada, descarga…) siguen siendo solo del entrenador: al atleta ya le llegan en su plan.

-- ¿le toca este evento a este atleta?
create or replace function public.sl_ev_toca(p_team text, d jsonb, p_ath text) returns boolean
language sql stable security definer set search_path to '' as $$
  select d ->> 'athlete' = p_ath
    or (d ->> 'athlete' = 'equipo' and (d ->> 'grp' is null
      or exists (select 1 from public.items a where a.team = p_team and a.id = p_ath and a.kind = 'athlete' and not a.deleted and a.data ->> 'grp' = d ->> 'grp')))
$$;
revoke execute on function public.sl_ev_toca(text, jsonb, text) from public, anon, authenticated;

-- 1. Lo que baja la app del atleta: igual que antes, más las competiciones de su equipo y las de todos
create or replace function public.sl_athlete_pull(token text)
 returns table(id text, kind text, data jsonb, u bigint)
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare l public.athlete_links;
begin
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_pull.token);
  if not found then raise exception 'enlace no válido'; end if;
  return query
    select i.id, i.kind, i.data, i.u from public.items i
    where i.team = l.team and not i.deleted
      and ((i.data->>'athlete' = l.athlete and i.kind in ('jump', 'sprint', 'test', 'wellness', 'session', 'body', 'plan', 'rm', 'note', 'injury', 'event'))
        or (i.kind = 'event' and i.data->>'type' = 'Competición' and public.sl_ev_toca(l.team, i.data, l.athlete))
        or i.kind = 'routine'
        or (i.kind = 'group' and i.id = (select a.data->>'grp' from public.items a
              where a.team = l.team and a.id = l.athlete and a.kind = 'athlete' and not a.deleted)))
    order by i.u;
end $function$;

-- 2. Entrenadores invitados a algunos equipos: ven los eventos de sus equipos y los de todos, no los de otros equipos
create or replace function public.sl_c_ve(l public.coach_links, i public.items) returns boolean language sql stable security definer set search_path to '' as $$
  select l.grps is null
    or case i.kind
      when 'athlete' then i.data->>'grp' = any(l.grps)
      when 'group' then i.id = any(l.grps)
      when 'event' then case when i.data->>'athlete' = 'equipo' and i.data ? 'grp' then coalesce(i.data->>'grp' = any(l.grps), true)
        else public.sl_c_ve_ath(l, i.data->>'athlete') end
      else public.sl_c_ve_ath(l, i.data->>'athlete') end
$$;

-- 3. Subida de un ayudante: solo cambia la regla de los eventos (lo demás es igual que en avisos_push.sql)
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
end $function$;

-- 4. Avisos: el de «Competición nueva» va solo a los atletas a quienes les toca y abre la lista de competiciones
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
      tp := 'evento'; t := 'Competición nueva'; ir := 'compe'; tg := 'evento:' || new.id;
      c := coalesce(nullif(d ->> 'name', ''), 'Competición') || ' el ' || to_char(dia::date, 'DD/MM/YYYY') || '.';
    else return null; end if;
    for s in select p.endpoint, p.prefs from public.push_subs p where p.team = new.team and p.rol = 'atleta'
        and case when new.kind = 'event' then public.sl_ev_toca(new.team, d, p.athlete) else ath = 'equipo' or p.athlete = ath end loop
      if public.sl_aviso_quiere(s.prefs, tp) then perform public.sl_aviso_cola(s.endpoint, tp, t, c, ir, tg); end if;
    end loop;
  end if;
  exception when others then raise warning 'aviso: %', sqlerrm;
  end;
  return null;
end $$;

-- 5. Lo ya guardado por un macrociclo: hasta ahora sus fechas quedaban marcadas para todo el equipo aunque fuera de un atleta o
-- de un solo equipo. La planificación guardada dice de quién era cada una. No crea ni borra nada, y no manda avisos (sl.quien vacío).
do $$ declare c record; m record; begin
  for c in select i.team, i.data ->> 'v' as v from public.items i where i.id = 'cfg_ent' and i.kind = 'cfg' and not i.deleted loop
    begin
      for m in select e.key as para, e.value -> 'ids' -> 'e' as ev from jsonb_each((c.v::jsonb) -> 'macros') e
          where jsonb_typeof(e.value -> 'ids' -> 'e') = 'array' and e.key ~ '^[ag]:.' loop
        update public.items i set u = greatest(i.u + 1, (extract(epoch from clock_timestamp()) * 1000)::bigint), updated_at = clock_timestamp(),
            data = i.data || case left(m.para, 1) when 'a' then jsonb_build_object('athlete', substr(m.para, 3)) else jsonb_build_object('grp', substr(m.para, 3)) end
          where i.team = c.team and i.kind = 'event' and not i.deleted and i.data ->> 'athlete' = 'equipo' and not i.data ? 'grp'
            and i.id in (select jsonb_array_elements_text(m.ev));
      end loop;
    exception when others then raise warning 'planificación que no se pudo leer: %', sqlerrm;
    end;
  end loop;
end $$;
