-- Brinco conversa con la IA: cuántas respuestas puede pedir cada cuenta al mes, aparte de los 20 usos de las otras funciones de IA.
-- Nace APAGADO. Todo se cambia aquí, sin publicar otra versión de la app: activa (encender o apagar), limite (respuestas al mes por cuenta),
-- tope (respuestas al mes entre todas las cuentas, para que el saldo no se vaya de golpe), modelo y voz (que Christian las diga en vivo).
-- Las cifras se ponen a mano: el repositorio es público y aquí no van.
create table if not exists public.charla_cfg (
  id integer primary key default 1 check (id = 1),
  activa boolean not null default false,
  limite integer not null default 0 check (limite >= 0),
  tope integer not null default 0 check (tope >= 0),
  modelo text not null default 'claude-haiku-5-5' check (modelo in ('claude-haiku-5-5', 'claude-sonnet-5-6', 'claude-opus-5-6')),
  voz boolean not null default false);
insert into public.charla_cfg (id) values (1) on conflict do nothing;
-- n: respuestas del mes. ent, sal y letras: tamaño de lo enviado, lo contestado y lo dicho en voz, para saber cuánto cuesta de verdad. Nunca el texto.
create table if not exists public.charla_uso (
  uid uuid not null references auth.users (id) on delete cascade, mes text not null,
  n integer not null default 0, ent bigint not null default 0, sal bigint not null default 0, letras bigint not null default 0,
  primary key (uid, mes));
create index if not exists charla_uso_mes on public.charla_uso (mes);
alter table public.charla_cfg enable row level security;
alter table public.charla_uso enable row level security;
revoke all on public.charla_cfg, public.charla_uso from public, anon, authenticated;

-- aparta una respuesta antes de llamar a la IA. Devuelve { no: 'apagada' | 'tope' | 'limite' } o { left, modelo, voz }
create or replace function public.sl_charla_usar(p_uid uuid) returns jsonb language plpgsql security definer set search_path to '' as $$
declare c public.charla_cfg; m text := to_char(now(), 'YYYY-MM'); k integer;
begin
  select * into c from public.charla_cfg where id = 1;
  if not coalesce(c.activa, false) then return jsonb_build_object('no', 'apagada'); end if;
  if (select coalesce(sum(u.n), 0) from public.charla_uso u where u.mes = m) >= c.tope then return jsonb_build_object('no', 'tope'); end if;
  if c.limite < 1 then return jsonb_build_object('no', 'limite'); end if;
  insert into public.charla_uso as x (uid, mes, n) values (p_uid, m, 1)
    on conflict (uid, mes) do update set n = x.n + 1 where x.n < c.limite returning x.n into k;
  if k is null then return jsonb_build_object('no', 'limite'); end if;
  return jsonb_build_object('left', c.limite - k, 'modelo', c.modelo, 'voz', c.voz);
end $$;
-- después: anota el tamaño, y devuelve la respuesta apartada si la IA falló
create or replace function public.sl_charla_anota(p_uid uuid, p_ent integer, p_sal integer, p_letras integer, p_devuelve boolean) returns void language sql security definer set search_path to '' as $$
  update public.charla_uso set n = greatest(n - case when p_devuelve then 1 else 0 end, 0), ent = ent + greatest(coalesce(p_ent, 0), 0), sal = sal + greatest(coalesce(p_sal, 0), 0), letras = letras + greatest(coalesce(p_letras, 0), 0)
  where uid = p_uid and mes = to_char(now(), 'YYYY-MM')
$$;
revoke all on function public.sl_charla_usar(uuid), public.sl_charla_anota(uuid, integer, integer, integer, boolean) from public, anon, authenticated;
grant execute on function public.sl_charla_usar(uuid), public.sl_charla_anota(uuid, integer, integer, integer, boolean) to service_role;
