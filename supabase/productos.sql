-- Base de productos de Ímpetu: lo que el lector de códigos de barras no encuentra en Open Food Facts y alguien añade con los datos de la etiqueta.
-- Leer: cualquiera, con o sin cuenta (solo el producto de un código, o una búsqueda corta por nombre). Añadir o corregir: solo con cuenta.
-- Es una base propia e independiente: aquí solo entra lo que la gente copia de la etiqueta del envase, nunca datos traídos de Open Food Facts.
-- Quién añadió cada producto («por») sirve para corregir abusos y no se le muestra a nadie; si esa cuenta se borra, el producto queda sin autor.
-- Cada corrección guarda la versión anterior en productos_hist, y un producto con 3 avisos de «está mal» deja de mostrarse hasta que alguien lo corrija.

create table if not exists public.productos (
  code text primary key check (code ~ '^[0-9]{8,14}$'),
  n text not null check (char_length(n) between 2 and 60),
  m text not null default '' check (char_length(m) <= 40),
  k smallint not null check (k between 0 and 905),                 -- kcal por 100 g o 100 ml
  p real not null check (p between 0 and 100), f real not null check (f between 0 and 100), c real not null check (c between 0 and 100),
  s smallint not null default 0 check (s between 0 and 2000),       -- porción, en g o ml (0 = no se sabe)
  fi real check (fi between 0 and 100), az real check (az between 0 and 100), na integer check (na between 0 and 40000),   -- fibra, azúcares (g) y sodio (mg)
  por uuid references auth.users (id) on delete set null,
  mal integer not null default 0,
  creado timestamptz not null default now(), cambiado timestamptz not null default now(),
  check (p + f + c <= 105));
create table if not exists public.productos_hist (
  id bigint generated always as identity primary key, code text not null, dato jsonb not null,
  por uuid references auth.users (id) on delete set null, creado timestamptz not null default now());
create index if not exists productos_hist_code on public.productos_hist (code);
create table if not exists public.productos_mal (
  code text not null references public.productos (code) on delete cascade, uid uuid not null references auth.users (id) on delete cascade,
  creado timestamptz not null default now(), primary key (code, uid));
-- sin políticas: solo las funciones de abajo las tocan
alter table public.productos enable row level security;
alter table public.productos_hist enable row level security;
alter table public.productos_mal enable row level security;
revoke all on public.productos, public.productos_hist, public.productos_mal from public, anon, authenticated;

create or replace function public.sl_prod_json(x public.productos) returns jsonb language sql immutable set search_path to '' as $$
  select jsonb_strip_nulls(jsonb_build_object('code', x.code, 'n', x.n, 'm', x.m, 'k', x.k, 'p', x.p, 'f', x.f, 'c', x.c, 's', x.s, 'fi', x.fi, 'az', x.az, 'na', x.na))
$$;

-- el producto de un código, o null
create or replace function public.sl_prod_ver(p_code text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare x public.productos;
begin
  if p_code is null or p_code !~ '^[0-9]{8,14}$' then return null; end if;
  perform public.sl_limite_ip('prod', 1, 600, interval '1 hour');
  select * into x from public.productos t where t.code = p_code and t.mal < 3;
  if not found then return null; end if;
  return public.sl_prod_json(x);
end $$;

-- hasta 15 productos cuyo nombre o marca contiene lo escrito
create or replace function public.sl_prod_busca(p_q text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare q text := lower(btrim(coalesce(p_q, '')));
begin
  if char_length(q) < 2 or char_length(q) > 60 then return '[]'::jsonb; end if;
  perform public.sl_limite_ip('prodq', 1, 200, interval '1 hour');
  q := '%' || replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_') || '%';
  return coalesce((select jsonb_agg(public.sl_prod_json(t.x)) from (select x from public.productos x where x.mal < 3 and lower(x.n || ' ' || x.m) like q order by x.cambiado desc limit 15) t), '[]'::jsonb);
end $$;

-- añadir o corregir (con cuenta): como mucho 40 al día por cuenta
create or replace function public.sl_prod_pon(p_code text, p jsonb) returns void language plpgsql security definer set search_path to '' as $$
declare me uuid := auth.uid(); v public.productos; o public.productos;
  ctl constant text := '[\x01-\x1F\x7F<>]';
  num constant text := '^[0-9]{1,5}(\.[0-9]{1,3})?$';
begin
  if me is null then raise exception 'cuenta: entra con tu cuenta para añadir productos'; end if;
  if p_code is null or p_code !~ '^[0-9]{8,14}$' or jsonb_typeof(p) is distinct from 'object' or pg_column_size(p) > 2000 then raise exception 'datos no válidos'; end if;
  if coalesce(p->>'k', '') !~ num or coalesce(p->>'p', '') !~ num or coalesce(p->>'f', '') !~ num or coalesce(p->>'c', '') !~ num
    or coalesce(p->>'s', '0') !~ num or coalesce(p->>'fi', '0') !~ num or coalesce(p->>'az', '0') !~ num or coalesce(p->>'na', '0') !~ num then raise exception 'datos no válidos'; end if;
  v.code := p_code;
  v.n := left(btrim(regexp_replace(regexp_replace(coalesce(p->>'n', ''), ctl, ' ', 'g'), '\s+', ' ', 'g')), 60);
  v.m := left(btrim(regexp_replace(regexp_replace(coalesce(p->>'m', ''), ctl, ' ', 'g'), '\s+', ' ', 'g')), 40);
  v.k := round((p->>'k')::numeric); v.p := (p->>'p')::real; v.f := (p->>'f')::real; v.c := (p->>'c')::real;
  v.s := round(coalesce((p->>'s')::numeric, 0)); v.fi := (p->>'fi')::real; v.az := (p->>'az')::real; v.na := round((p->>'na')::numeric);
  if char_length(v.n) < 2 or v.k > 905 or v.p > 100 or v.f > 100 or v.c > 100 or v.p + v.f + v.c > 105 or v.s > 2000 or v.fi > 100 or v.az > 100 or v.na > 40000 then raise exception 'datos no válidos'; end if;
  perform public.sl_limite('prod:' || me, 1, 40, interval '1 day');
  select * into o from public.productos t where t.code = p_code for update;
  if found then
    if (o.n, o.m, o.k, o.p, o.f, o.c, o.s, o.fi, o.az, o.na) is not distinct from (v.n, v.m, v.k, v.p, v.f, v.c, v.s, v.fi, v.az, v.na) then return; end if;   -- igual que lo que hay: nada que hacer
    insert into public.productos_hist (code, dato, por) values (o.code, public.sl_prod_json(o), o.por);
    update public.productos t set n = v.n, m = v.m, k = v.k, p = v.p, f = v.f, c = v.c, s = v.s, fi = v.fi, az = v.az, na = v.na, por = me, mal = 0, cambiado = now() where t.code = p_code;
    delete from public.productos_mal t where t.code = p_code;
  else
    insert into public.productos (code, n, m, k, p, f, c, s, fi, az, na, por) values (v.code, v.n, v.m, v.k, v.p, v.f, v.c, v.s, v.fi, v.az, v.na, me);
  end if;
end $$;

-- avisar de que un producto está mal (con cuenta, una vez por cuenta y producto)
create or replace function public.sl_prod_mal(p_code text) returns void language plpgsql security definer set search_path to '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'cuenta: entra con tu cuenta para avisar'; end if;
  if p_code is null or p_code !~ '^[0-9]{8,14}$' or not exists (select 1 from public.productos t where t.code = p_code) then return; end if;
  perform public.sl_limite('prodmal:' || me, 1, 30, interval '1 day');
  insert into public.productos_mal (code, uid) values (p_code, me) on conflict do nothing;
  update public.productos t set mal = (select count(*) from public.productos_mal y where y.code = p_code) where t.code = p_code;
end $$;

revoke all on function public.sl_prod_json(public.productos), public.sl_prod_ver(text), public.sl_prod_busca(text), public.sl_prod_pon(text, jsonb), public.sl_prod_mal(text) from public, anon, authenticated;
grant execute on function public.sl_prod_ver(text), public.sl_prod_busca(text) to anon, authenticated;
grant execute on function public.sl_prod_pon(text, jsonb), public.sl_prod_mal(text) to authenticated;
