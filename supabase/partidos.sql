-- Partidos y torneos (partidos.js). No hay tablas nuevas ni cambian los permisos:
--   · el partido y el torneo son eventos 'Competición' (data.mt / data.to): ya le llegan a todo el equipo, y no llevan datos de jugadores
--   · las cifras de cada jugador son mediciones suyas (kind 'test', test 'part'): el servidor solo se las da a él y a sus entrenadores
-- Lo único que cambia: un partido que se guarda cuando ya terminó no manda el aviso de «Competición nueva».
-- Se parchea la función tal como esté en ese momento, para no pisar cambios de otras migraciones. Se puede ejecutar dos veces.
do $$
declare f text := pg_get_functiondef('public.sl_aviso_item()'::regprocedure);
  a constant text := $x$new.kind = 'event' and nuevo and d ->> 'type' = 'Competición'$x$;
begin
  if position($x$d -> 'mt' ->> 'fin'$x$ in f) > 0 then return; end if;
  if position(a in f) = 0 then raise exception 'sl_aviso_item cambió: revisar antes de aplicar'; end if;
  execute replace(f, a, a || $x$ and d -> 'mt' ->> 'fin' is null$x$);
end $$;
