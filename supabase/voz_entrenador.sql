-- El Entrenador con IA puede contestar con la voz de Christian (ElevenLabs), en vivo, si la persona la eligió.
-- Nace APAGADO. Se cambia aquí, sin publicar otra versión de la app: voz_ent (encender o apagar) y voz_ent_tope (letras al mes entre todas las cuentas,
-- para que los créditos de voz no se vayan de golpe y a Brinco le quede su parte). Las cifras se ponen a mano: el repositorio es público y aquí no van.
alter table public.charla_cfg add column if not exists voz_ent boolean not null default false;
alter table public.charla_cfg add column if not exists voz_ent_tope integer not null default 0 check (voz_ent_tope >= 0);
-- la cuenta del mes: cuántas letras se dijeron y en cuántas respuestas. Nunca el texto ni de quién fue.
create table if not exists public.voz_uso (mes text primary key, letras bigint not null default 0, n integer not null default 0);
alter table public.voz_uso enable row level security;
revoke all on public.voz_uso from public, anon, authenticated;

-- aparta las letras de una respuesta antes de pedir la voz: true si se puede decir. Con letras negativas devuelve las de una voz que no llegó a sonar.
create or replace function public.sl_voz_ent(p_letras integer) returns boolean language plpgsql security definer set search_path to '' as $$
declare c public.charla_cfg; m text := to_char(now(), 'YYYY-MM'); k bigint;
begin
  if p_letras is null or p_letras = 0 then return false; end if;
  if p_letras < 0 then
    update public.voz_uso set letras = greatest(letras + p_letras, 0), n = greatest(n - 1, 0) where mes = m;
    return false;
  end if;
  select * into c from public.charla_cfg where id = 1;
  if not coalesce(c.voz_ent, false) or p_letras > c.voz_ent_tope then return false; end if;
  insert into public.voz_uso as x (mes, letras, n) values (m, p_letras, 1)
    on conflict (mes) do update set letras = x.letras + p_letras, n = x.n + 1 where x.letras + p_letras <= c.voz_ent_tope returning x.letras into k;
  return k is not null;
end $$;
revoke all on function public.sl_voz_ent(integer) from public, anon, authenticated;
grant execute on function public.sl_voz_ent(integer) to service_role;
