-- Plan para atletas (Atleta Pro), además de Entrenador Pro y Club. Después de planes.sql. No enciende nada: planes_cfg.activo sigue como está.
-- Los precios y los topes van a mano en planes_cfg.cfg (clave «atleta»), nunca aquí: el repositorio es público.
alter table public.planes_cuenta drop constraint if exists planes_cuenta_plan_check;
alter table public.planes_cuenta add constraint planes_cuenta_plan_check check (plan in ('atleta', 'pro', 'club'));
create or replace function public.sl_plan_dar(correo text, plan text, meses integer) returns timestamptz language plpgsql security definer set search_path to '' as $$
#variable_conflict use_variable
declare u uuid; h timestamptz;
begin
  if not public.sl_es_dueno() then raise exception 'no autorizado'; end if;
  select x.id into u from auth.users x where lower(x.email) = lower(btrim(correo));
  if u is null then raise exception 'sin cuenta'; end if;
  if meses = 0 then delete from public.planes_cuenta p where p.uid = u; return null; end if;
  if meses is null or meses not between 1 and 24 or plan is null or plan not in ('atleta', 'pro', 'club') then raise exception 'datos no válidos'; end if;
  insert into public.planes_cuenta as p (uid, plan, hasta) values (u, plan, now() + make_interval(months => meses))
    on conflict (uid) do update set plan = excluded.plan, hasta = greatest(p.hasta, now()) + make_interval(months => meses)
    returning p.hasta into h;
  return h;
end $$;
