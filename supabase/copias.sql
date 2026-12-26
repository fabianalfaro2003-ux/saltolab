-- Copias de seguridad: registro de cada copia (sin datos de nadie) y lista corta de lo que la gente borró a propósito.
create table if not exists public.copias (
  id uuid primary key, tipo text not null check (tipo in ('datos', 'fotos')), bytes bigint not null,
  filas jsonb not null default '{}', hecha timestamptz not null default now(), guardada timestamptz
);
-- Si algún día se recupera una copia, lo que está aquí no se devuelve. Se guarda 40 días: más que las copias, que duran 30.
create table if not exists public.copias_borrado (tipo text not null, clave text not null, cuando timestamptz not null default now(), primary key (tipo, clave));
alter table public.copias enable row level security;
alter table public.copias_borrado enable row level security;
revoke all on public.copias, public.copias_borrado from public, anon, authenticated;

-- Solo cuenta lo que borra una persona con su sesión abierta. Un borrado por error desde el panel no tiene sesión, y eso sí hay que poder recuperarlo.
create or replace function public.sl_copias_borrado() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if auth.uid() is not null then
    insert into public.copias_borrado (tipo, clave) values (tg_argv[0], to_jsonb(old)->>tg_argv[1]) on conflict (tipo, clave) do update set cuando = now();
  end if;
  return null;
end $$;
revoke all on function public.sl_copias_borrado() from public, anon, authenticated, service_role;
create or replace trigger sl_copias_borrado after delete on public.accounts for each row execute function public.sl_copias_borrado('cuenta', 'uid');
create or replace trigger sl_copias_borrado after delete on public.teams for each row execute function public.sl_copias_borrado('equipo', 'team');
create or replace trigger sl_copias_borrado after delete on public.red_perfiles for each row execute function public.sl_copias_borrado('comunidad', 'uid');
create or replace trigger sl_copias_borrado after delete on public.red_posts for each row execute function public.sl_copias_borrado('foto', 'id');
create or replace trigger sl_copias_borrado after delete on public.red_comentarios for each row execute function public.sl_copias_borrado('comentario', 'id');

select cron.schedule('impetu-copias', '17 9 * * *', $$delete from public.copias where hecha < now() - interval '60 days'; delete from public.copias_borrado where cuando < now() - interval '40 days'$$);
