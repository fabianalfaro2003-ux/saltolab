-- Planes de Ímpetu: gratis, pro (entrenador) y club. Nace APAGADO: mientras planes_cfg.activo sea falso nadie tiene límites
-- nuevos, la IA sigue con sus 20 usos al mes y la app no enseña ningún plan (solo el dueño ve cómo quedarían).
-- Los precios y los topes viven en planes_cfg.cfg y se ponen a mano: el repositorio es público y aquí no van.
-- Encenderlo o apagarlo es cambiar planes_cfg.activo; no borra ni esconde datos de nadie.

create table if not exists public.planes_cfg (
  id integer primary key default 1 check (id = 1),
  activo boolean not null default false,
  desde timestamptz,    -- cuándo empezó: las cuentas de antes tienen todo hasta «gracia»
  gracia timestamptz,
  cfg jsonb not null default '{}' check (jsonb_typeof(cfg) = 'object'));
insert into public.planes_cfg (id) values (1) on conflict do nothing;
-- plan que tiene cada cuenta y hasta cuándo; sin fila (o vencido) es gratis
create table if not exists public.planes_cuenta (
  uid uuid primary key references auth.users (id) on delete cascade,
  plan text not null check (plan in ('pro', 'club')),
  hasta timestamptz not null, creado timestamptz not null default now());
-- de qué cuenta es cada equipo, para que el teléfono del atleta sepa qué incluye. Solo se anota con los planes encendidos.
create table if not exists public.planes_equipo (team text primary key, uid uuid not null references auth.users (id) on delete cascade);
create index if not exists planes_equipo_uid on public.planes_equipo (uid);
alter table public.planes_cfg enable row level security;
alter table public.planes_cuenta enable row level security;
alter table public.planes_equipo enable row level security;
revoke all on public.planes_cfg, public.planes_cuenta, public.planes_equipo from public, anon, authenticated;

-- 'libre' (apagado), 'gratis', 'pro' o 'club'
create or replace function public.sl_plan_de(p_uid uuid) returns text language sql stable security definer set search_path to '' as $$
  select case
    when not coalesce((select c.activo from public.planes_cfg c), false) then 'libre'
    when p_uid is null then 'gratis'
    when exists (select 1 from public.app_duenos d where d.uid = p_uid) then 'club'
    when exists (select 1 from public.planes_cfg c, auth.users u where u.id = p_uid and u.created_at < c.desde and now() < c.gracia) then 'club'
    else coalesce((select p.plan from public.planes_cuenta p where p.uid = p_uid and p.hasta > now()), 'gratis') end
$$;

-- lo que la app pregunta al abrir. «code» es el código de sincronización del entrenador principal, si tiene equipo.
create or replace function public.sl_plan_yo(code text default null) returns jsonb language plpgsql security definer set search_path to '' as $$
declare c public.planes_cfg; u uuid := auth.uid(); due boolean := public.sl_es_dueno(); k text;
begin
  select * into c from public.planes_cfg;
  if not coalesce(c.activo, false) then
    return case when due then jsonb_build_object('activo', false, 'dueno', true, 'cfg', c.cfg) else jsonb_build_object('activo', false) end;
  end if;
  if u is not null and char_length(coalesce(code, '')) between 8 and 80 then
    k := public.sl_team_key(code);
    if exists (select 1 from public.teams t where t.team = k) then
      insert into public.planes_equipo (team, uid) values (k, u) on conflict (team) do update set uid = excluded.uid where public.planes_equipo.uid <> excluded.uid;
    end if;
  end if;
  return jsonb_build_object('activo', true, 'dueno', due, 'cfg', c.cfg, 'plan', public.sl_plan_de(u),
    'hasta', (select p.hasta from public.planes_cuenta p where p.uid = u and p.hasta > now()));
end $$;

-- el teléfono del atleta pregunta por su equipo, con su propia llave. Llave desconocida = 'libre': no se le corta nada por error.
create or replace function public.sl_plan_atleta(token text) returns text language sql stable security definer set search_path to '' as $$
  select case when not coalesce((select c.activo from public.planes_cfg c), false) then 'libre'
    else coalesce((select public.sl_plan_de((select e.uid from public.planes_equipo e where e.team = l.team))
      from public.athlete_links l where l.token = public.sl_team_key(sl_plan_atleta.token)), 'libre') end
$$;

-- el dueño ve las cuentas con plan, y da, alarga o quita uno (para cuando alguien pague)
create or replace function public.sl_plan_lista() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.sl_es_dueno() then raise exception 'no autorizado'; end if;
  return jsonb_build_object('cuentas', (select count(*) from auth.users),
    'con', (select coalesce(jsonb_agg(jsonb_build_object('correo', u.email, 'plan', p.plan, 'hasta', p.hasta) order by p.hasta), '[]')
      from public.planes_cuenta p join auth.users u on u.id = p.uid));
end $$;
create or replace function public.sl_plan_dar(correo text, plan text, meses integer) returns timestamptz language plpgsql security definer set search_path to '' as $$
#variable_conflict use_variable
declare u uuid; h timestamptz;
begin
  if not public.sl_es_dueno() then raise exception 'no autorizado'; end if;
  select x.id into u from auth.users x where lower(x.email) = lower(btrim(correo));
  if u is null then raise exception 'sin cuenta'; end if;
  if meses = 0 then delete from public.planes_cuenta p where p.uid = u; return null; end if;
  if meses is null or meses not between 1 and 24 or plan is null or plan not in ('pro', 'club') then raise exception 'datos no válidos'; end if;
  insert into public.planes_cuenta as p (uid, plan, hasta) values (u, plan, now() + make_interval(months => meses))
    on conflict (uid) do update set plan = excluded.plan, hasta = greatest(p.hasta, now()) + make_interval(months => meses)
    returning p.hasta into h;
  return h;
end $$;

-- usos de la IA al mes: 20 para todos con los planes apagados, como hasta ahora; encendidos, los de cada plan
create or replace function public.sl_ia_usar(p_uid uuid) returns integer language plpgsql security definer set search_path to '' as $$
declare m text := to_char(now(), 'YYYY-MM'); k integer; pl text := public.sl_plan_de(p_uid); tope integer := 20;
begin
  if pl <> 'libre' then tope := coalesce((select (c.cfg #>> array[pl, 'ia'])::integer from public.planes_cfg c), 20); end if;
  if tope < 1 then raise exception 'límite mensual alcanzado'; end if;
  insert into public.ia_uso as x (uid, mes, n) values (p_uid, m, 1)
    on conflict (uid, mes) do update set n = x.n + 1 where x.n < tope
    returning x.n into k;
  if k is null then raise exception 'límite mensual alcanzado'; end if;
  return tope - k;
end $$;

revoke all on function public.sl_plan_de(uuid), public.sl_ia_usar(uuid) from public, anon, authenticated;
grant execute on function public.sl_ia_usar(uuid) to service_role;
revoke all on function public.sl_plan_yo(text), public.sl_plan_atleta(text), public.sl_plan_lista(), public.sl_plan_dar(text, text, integer) from public, anon, authenticated;
grant execute on function public.sl_plan_yo(text), public.sl_plan_atleta(text) to anon, authenticated;
grant execute on function public.sl_plan_lista(), public.sl_plan_dar(text, text, integer) to authenticated;
