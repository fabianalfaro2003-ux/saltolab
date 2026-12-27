-- Retos: gana quien más salta o quien tiene más RSI; solo en los sprints (10, 20 y 30 m) gana el menor tiempo.
-- Antes, el Squat jump («sj») se ordenaba como un sprint por empezar por «s». Solo cambia el orden; las marcas guardadas y quién se ve siguen igual.
create or replace function public.red_retos() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Hace falta iniciar sesión'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'k', r.tipo, 'inicio', r.inicio, 'fin', r.fin, 'activo', r.fin > now(),
      'creador', public.red_tarjeta_para(me, r.creador), 'mio', r.creador = me, 'dentro', rp.dentro,
      'pendientes', (select count(*) from public.red_reto_part q where q.reto = r.id and not q.dentro),
      'gente', (select coalesce(jsonb_agg(public.red_tarjeta_para(me, q.uid) || jsonb_build_object('v', q.valor, 'yo', q.uid = me)
          order by case when r.tipo in ('s10', 's20', 's30') then q.valor end asc nulls last, case when r.tipo not in ('s10', 's20', 's30') then q.valor end desc nulls last), '[]'::jsonb)
        from public.red_reto_part q where q.reto = r.id and q.dentro and (q.uid = me or not public.red_bloq(me, q.uid))
          and exists (select 1 from public.red_perfiles z where z.uid = q.uid)))
      order by (r.fin > now()) desc, r.fin desc)
    from public.red_reto_part rp join public.red_retos r on r.id = rp.reto
    where rp.uid = me and r.fin > now() - interval '30 days'), '[]'::jsonb);
end $$;
