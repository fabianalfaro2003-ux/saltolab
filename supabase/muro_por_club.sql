-- El muro y el ranking que recibe cada atleta son los de su club: ni nombres, ni marcas, ni mensajes de los otros clubes del mismo entrenador.
-- Un atleta es del club de su equipo de hoy (si cambia de club, lo suyo va con él). Sin equipo, o con un equipo sin club, es «sin club» y ve a
-- los que están igual. Con un entrenador que no usa clubes, nada cambia. Va después de clubes.sql; sirve también con las versiones anteriores de la app.
-- Un mensaje o comentario de un entrenador dice para qué club es (data.club; '' = sin club) o no lo dice (todos).

-- el club si todavía existe; '' si se borró o no hay
create or replace function public.sl_club_vivo(p_team text, p_club text) returns text language sql stable security definer set search_path to '' as $$
  select coalesce((select c.id from public.items c where c.team = p_team and c.id = p_club and c.kind = 'club' and not c.deleted), '')
$$;
revoke execute on function public.sl_club_vivo(text, text) from public, anon, authenticated;

create or replace function public.sl_athlete_team(token text) returns table(id text, kind text, data jsonb, u bigint)
  language plpgsql stable security definer set search_path to '' as $$
declare l public.athlete_links; hay boolean; mio text; m text[] := '{}'; p text[];
begin
  select * into l from public.athlete_links x where x.token = public.sl_team_key(sl_athlete_team.token);
  if not found then raise exception 'enlace no válido'; end if;
  select exists (select 1 from public.items c where c.team = l.team and c.kind = 'club' and not c.deleted) into hay;
  if hay then
    -- m: los atletas de su club, él incluido. Un atleta borrado no es de ninguno (mio nulo) y no recibe a nadie
    with t as (select a.id, coalesce(c.id, '') club from public.items a
        left join public.items g on g.team = a.team and g.id = a.data->>'grp' and g.kind = 'group' and not g.deleted
        left join public.items c on c.team = g.team and c.id = g.data->>'club' and c.kind = 'club' and not c.deleted
      where a.team = l.team and a.kind = 'athlete' and not a.deleted)
    select x.club, (select array_agg(t.id) from t where t.club = x.club) into mio, m from t x where x.id = l.athlete;
    m := coalesce(m, '{}');
    select coalesce(array_agg(i.id), '{}') into p from public.items i
      where i.team = l.team and i.kind = 'post' and not i.deleted and i.updated_at > now() - interval '60 days'
        and case when i.data ? 'athlete' then i.data->>'athlete' = any(m) else not i.data ? 'club' or public.sl_club_vivo(l.team, i.data->>'club') = mio end;
  end if;
  return query
    select i.id, i.kind, case when i.kind in ('post', 'kudo', 'cmt') then i.data - 'club' - 'co' else i.data end, i.u from public.items i
    where i.team = l.team and not i.deleted and (
      (i.kind in ('post', 'kudo', 'cmt') and i.updated_at > now() - interval '60 days')
      or (i.kind in ('jump', 'sprint') and i.updated_at > now() - interval '365 days'))
      and (not hay or case i.kind when 'post' then i.id = any(p)
        when 'jump' then i.data->>'athlete' = any(m) when 'sprint' then i.data->>'athlete' = any(m)
        else i.data->>'act' = any(p) and case when i.data ? 'athlete' then i.data->>'athlete' = any(m)   -- comentarios y aplausos: también en un mensaje para todos los clubes
          else not i.data ? 'club' or public.sl_club_vivo(l.team, i.data->>'club') = mio end end)
    union all
    select a.id, a.kind, jsonb_build_object('name', a.data->>'name'), a.u from public.items a
    where a.team = l.team and a.kind = 'athlete' and not a.deleted and (not hay or a.id = any(m));
end $$;

-- los clubes de quien solo lleva algunos equipos ('' si alguno no tiene club)
create or replace function public.sl_c_clubes(l public.coach_links) returns text[] language sql stable security definer set search_path to '' as $$
  select coalesce(array_agg(distinct public.sl_club_vivo(l.team, g.data->>'club')), '{}') from public.items g
    where g.team = l.team and g.kind = 'group' and not g.deleted and g.id = any(l.grps)
$$;
revoke execute on function public.sl_c_clubes(public.coach_links) from public, anon, authenticated;

create or replace function public.sl_c_ve(l public.coach_links, i public.items) returns boolean
  language sql stable security definer set search_path to '' as $$
  select l.grps is null
    or coalesce(case i.kind
      when 'athlete' then i.data->>'grp' = any(l.grps)
      when 'group' then i.id = any(l.grps)
      when 'club' then exists (select 1 from public.items g where g.team = l.team and g.kind = 'group' and not g.deleted and g.id = any(l.grps) and g.data->>'club' = i.id)
      when 'event' then case when i.data->>'athlete' = 'equipo' and i.data ? 'grp' then coalesce(i.data->>'grp' = any(l.grps), true)
        else public.sl_c_ve_ath(l, i.data->>'athlete') end
      else public.sl_c_ve_ath(l, i.data->>'athlete')
        and (i.kind not in ('post', 'kudo', 'cmt') or i.data ? 'athlete' or not i.data ? 'club' or i.data->>'co' = l.id or public.sl_club_vivo(l.team, i.data->>'club') = any(public.sl_c_clubes(l))) end, false)
$$;
revoke execute on function public.sl_c_ve(public.coach_links, public.items) from public, anon, authenticated;

-- las demás cambian en unos puntos. Se parte de la que está puesta y se comprueba que cada punto exista una sola vez
do $do$
declare c record; d text;
begin
  for c in select * from (values
    -- el ayudante limitado recibe lo que los entrenadores escriben para sus clubes y para todos; también cuando su equipo entra a otro club
    ('sl_c_pull', $a$cn text[] := '{}';$a$, $b$cn text[] := '{}'; cm text[] := '{}';$b$),
    ('sl_c_pull', $a$and g.data->>'club' <> '';$a$, $b$and g.data->>'club' <> '';
    cm := public.sl_c_clubes(l);$b$),
    ('sl_c_pull', $a$else i.data->>'athlete' is null or i.data->>'athlete' = 'equipo' or i.data->>'athlete' = any(v) end, false) ve) z$a$,
      $b$when i.kind in ('post', 'kudo', 'cmt') and not i.data ? 'athlete' and i.data ? 'club' then i.data->>'co' = l.id or public.sl_club_vivo(l.team, i.data->>'club') = any(cm)
        else i.data->>'athlete' is null or i.data->>'athlete' = 'equipo' or i.data->>'athlete' = any(v) end, false) ve) z$b$),
    ('sl_c_pull', $a$or i.kind = 'club' and not i.deleted and i.id = any(cn))$a$, $b$or not i.deleted and (i.kind = 'club' and i.id = any(cn) or i.kind in ('post', 'cmt', 'kudo') and i.data->>'club' = any(cn)))$b$),
    -- lo que escribe un ayudante en el muro lleva su nombre («by» era su clave interna, y así lo veían los demás); quién es va en «co»
    ('sl_c_push', $a$n integer := 0; rej text[] := '{}';$a$, $b$n integer := 0; rej text[] := '{}'; cs text[];$b$),
    ('sl_c_push', $a$and not o.deleted and o.data->>'by' = l.id, false);$a$, $b$and not o.deleted and l.id = any(array[o.data->>'by', o.data->>'co']), false);$b$),
    ('sl_c_push', $a$    if d is not null then
      if not found$a$, $b$    if d is not null and rk in ('post', 'kudo', 'cmt') then
      d := (d - 'athlete') || jsonb_build_object('co', l.id);
      -- quien solo lleva algunos equipos escribe para sus clubes, nunca para todos. Una versión anterior de la app no dice para cuál: si es uno solo, es ese
      if l.grps is not null and (rk = 'post' or exists (select 1 from public.items x where x.team = l.team and x.id = d->>'act' and x.kind = 'post'))
          and exists (select 1 from public.items x where x.team = l.team and x.kind = 'club' and not x.deleted) then
        cs := public.sl_c_clubes(l);
        if not d ? 'club' and cardinality(cs) = 1 then d := d || jsonb_build_object('club', cs[1]); end if;
        if not coalesce(d->>'club' = any(cs), false) then rej := rej || rid; continue; end if;
      end if;
    elsif d is not null then
      if not found$b$)
  ) x(f, a, b) loop
    select pg_get_functiondef(p.oid) into strict d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = c.f;
    if position(c.b in d) > 0 then continue; end if;   -- ya estaba
    if (length(d) - length(replace(d, c.a, ''))) <> length(c.a) then raise exception 'muro: % no es como se esperaba (%)', c.f, c.a; end if;
    execute replace(d, c.a, c.b);
  end loop;
end $do$;
