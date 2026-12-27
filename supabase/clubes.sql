-- Clubes: un nivel por encima de los equipos. El club es un registro más de public.items (kind 'club': nombre y logo) y cada
-- equipo dice en cuál está (data.club = id del club; '' = salió del suyo). Sin clubes, nada cambia.
-- Aplicar ANTES de publicar la app: sin esto el servidor rechaza los clubes, y con ellos el resto de lo que suba ese teléfono.

alter table public.items drop constraint if exists items_kind_check;
alter table public.items add constraint items_kind_check check (kind = any (array['athlete', 'jump', 'sprint', 'body', 'session', 'wellness',
  'goal', 'test', 'injury', 'plan', 'routine', 'rm', 'event', 'note', 'att', 'food', 'water', 'mplan', 'group', 'seg', 'kudo', 'cmt', 'chal',
  'post', 'cfg', 'video', 'club']));

-- un teléfono con una versión anterior no conoce «club» y lo quita al editar un equipo (nombre, logo, deporte): aquí se conserva
create or replace function public.sl_grp_club() returns trigger language plpgsql set search_path to '' as $$
begin
  new.data := new.data || jsonb_build_object('club', old.data -> 'club'); return new;
end $$;
revoke execute on function public.sl_grp_club() from public, anon, authenticated;
drop trigger if exists sl_grp_club on public.items;
create trigger sl_grp_club before update on public.items for each row
  when (new.kind = 'group' and old.kind = 'group' and not new.deleted and old.data ? 'club' and not new.data ? 'club')
  execute function public.sl_grp_club();

-- quien solo lleva algunos equipos ve los clubes de esos equipos y ningún otro
create or replace function public.sl_c_ve(l public.coach_links, i public.items) returns boolean
  language sql stable security definer set search_path to '' as $$
  select l.grps is null
    or coalesce(case i.kind
      when 'athlete' then i.data->>'grp' = any(l.grps)
      when 'group' then i.id = any(l.grps)
      when 'club' then exists (select 1 from public.items g where g.team = l.team and g.kind = 'group' and not g.deleted and g.id = any(l.grps) and g.data->>'club' = i.id)
      when 'event' then case when i.data->>'athlete' = 'equipo' and i.data ? 'grp' then coalesce(i.data->>'grp' = any(l.grps), true)
        else public.sl_c_ve_ath(l, i.data->>'athlete') end
      else public.sl_c_ve_ath(l, i.data->>'athlete') end, false)
$$;
revoke execute on function public.sl_c_ve(public.coach_links, public.items) from public, anon, authenticated;

-- las demás funciones cambian en un punto cada una. Se parte de la que está puesta y se comprueba que el punto exista una sola vez
do $do$
declare c record; d text;
begin
  for c in select * from (values
    -- ayudantes: el club de sus equipos, también cuando el equipo entra a un club que ya existía
    ('sl_c_pull', $a$v text[] := '{}';$a$, $b$v text[] := '{}'; cl text[] := '{}'; cn text[] := '{}';   -- clubes de sus equipos, y los de equipos que acaban de cambiar$b$),
    ('sl_c_pull', $a$and a.data->>'grp' = any(l.grps);$a$, $b$and a.data->>'grp' = any(l.grps);
    select coalesce(array_agg(g.data->>'club'), '{}'), coalesce(array_agg(g.data->>'club') filter (where g.updated_at > since - interval '5 minutes'), '{}') into cl, cn
      from public.items g where g.team = l.team and g.kind = 'group' and not g.deleted and g.id = any(l.grps) and g.data->>'club' <> '';$b$),
    ('sl_c_pull', $a$when i.kind = 'group' then i.id = any(l.grps)$a$, $b$when i.kind = 'group' then i.id = any(l.grps)
        when i.kind = 'club' then i.id = any(cl)$b$),
    ('sl_c_pull', $a$i.updated_at > since - interval '5 minutes'
      and ($a$, $b$(i.updated_at > since - interval '5 minutes' or i.kind = 'club' and not i.deleted and i.id = any(cn))
      and ($b$),
    -- los clubes, como los equipos, solo los cambia el entrenador principal
    ('sl_c_push', $a$if rk = 'group' then ok := false;$a$, $b$if rk in ('group', 'club') then ok := false;$b$),
    -- el atleta y su familia no reciben en qué club está el equipo
    ('sl_athlete_pull', $a$select i.id, i.kind, i.data, i.u from$a$, $b$select i.id, i.kind, case when i.kind = 'group' then i.data - 'club' else i.data end, i.u from$b$),
    ('sl_ro_pull', $a$else i.data end,$a$, $b$when i.kind = 'group' then i.data - 'club'
        else i.data end,$b$),
    ('sl_ro_pull', $a$i.kind not in ('cfg', 'post',$a$, $b$i.kind not in ('cfg', 'club', 'post',$b$)
  ) x(f, a, b) loop
    select pg_get_functiondef(p.oid) into strict d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = c.f;
    if position(c.b in d) > 0 then continue; end if;   -- ya estaba
    if (length(d) - length(replace(d, c.a, ''))) <> length(c.a) then raise exception 'clubes: % no es como se esperaba (%)', c.f, c.a; end if;
    execute replace(d, c.a, c.b);
  end loop;
end $do$;
