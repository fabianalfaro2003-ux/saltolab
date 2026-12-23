-- Recordatorios de Brinco, la mascota: cada teléfono con avisos activados guarda aquí los que vienen (los calcula la app)
-- y, a su hora, pasan a push_cola como cualquier otro aviso. La función push-diario no cambia.
create table if not exists public.push_rec (
  endpoint text not null references public.push_subs (endpoint) on delete cascade on update cascade,
  tag text not null, at timestamptz not null, texto text not null, ir text not null default 'home',
  primary key (endpoint, tag));
alter table public.push_rec enable row level security;   -- sin políticas: solo la tocan las funciones de abajo
revoke all on public.push_rec from anon, authenticated;
create index if not exists push_rec_at on public.push_rec (at);

-- la app manda su lista completa; reemplaza la anterior (menos los que se dejaron para «en 1 hora»)
create or replace function public.sl_rec_set(endpoint text, rows jsonb) returns integer language plpgsql security definer set search_path to '' as $$
#variable_conflict use_column
declare n integer;
begin
  if not exists (select 1 from public.push_subs s where s.endpoint = sl_rec_set.endpoint) then raise exception 'activa primero los avisos'; end if;
  if jsonb_typeof(rows) is distinct from 'array' or jsonb_array_length(rows) > 200 or pg_column_size(rows) > 60000 then raise exception 'datos no válidos'; end if;
  delete from public.push_rec r where r.endpoint = sl_rec_set.endpoint and r.tag not like 'luego:%';
  insert into public.push_rec (endpoint, tag, at, texto, ir)
    select distinct on (x.tag) sl_rec_set.endpoint, x.tag, x.at, left(x.texto, 180), case when x.ir in ('home', 'plan', 'clase', 'sesion', 'cmj', 'maleta', 'bienestar') then x.ir else 'home' end
    from jsonb_to_recordset(rows) as x (tag text, at timestamptz, texto text, ir text)
    where x.tag ~ '^[A-Za-z0-9:_-]{1,80}$' and x.tag not like 'luego:%' and coalesce(x.texto, '') <> '' and x.at > now() and x.at < now() + interval '35 days'
    order by x.tag, x.at;
  get diagnostics n = row_count;
  return n;
end $$;

-- botón «En 1 hora» de la notificación (como mucho 5 a la vez por teléfono)
create or replace function public.sl_rec_luego(endpoint text, texto text, ir text) returns void language plpgsql security definer set search_path to '' as $$
#variable_conflict use_column
begin
  if not exists (select 1 from public.push_subs s where s.endpoint = sl_rec_luego.endpoint) or coalesce(sl_rec_luego.texto, '') = '' then return; end if;
  if (select count(*) from public.push_rec r where r.endpoint = sl_rec_luego.endpoint and r.tag like 'luego:%') >= 5 then return; end if;
  insert into public.push_rec (endpoint, tag, at, texto, ir) values (sl_rec_luego.endpoint, 'luego:' || md5(sl_rec_luego.texto), now() + interval '1 hour', left(sl_rec_luego.texto, 180),
    case when sl_rec_luego.ir in ('home', 'plan', 'clase', 'sesion', 'cmj', 'maleta', 'bienestar') then sl_rec_luego.ir else 'home' end)
  on conflict on constraint push_rec_pkey do update set at = excluded.at;
end $$;

-- cada minuto: los que ya llegaron a su hora pasan a la cola y, si hubo alguno, se despierta a push-diario.
-- Uno con más de 2 horas de retraso (servidor caído) ya no se manda: a destiempo molesta más de lo que ayuda.
create or replace function public.sl_rec_vence() returns integer language plpgsql security definer set search_path to '' as $$
declare r record; n integer := 0;
begin
  for r in delete from public.push_rec p where p.at <= now() returning p.* loop
    if r.at > now() - interval '2 hours' then perform public.sl_aviso_cola(r.endpoint, 'mascota', 'Brinco', r.texto, r.ir, 'rec:' || r.tag); n := n + 1; end if;
  end loop;
  if n > 0 then perform public.sl_aviso_envia_ya(); end if;
  return n;
end $$;

revoke all on function public.sl_rec_vence() from public, anon, authenticated;
revoke all on function public.sl_rec_set(text, jsonb), public.sl_rec_luego(text, text, text) from public;
grant execute on function public.sl_rec_set(text, jsonb), public.sl_rec_luego(text, text, text) to anon, authenticated;
select cron.schedule('impetu-mascota', '* * * * *', 'select public.sl_rec_vence()');
