-- El aviso de la sesión de hoy dice también cuánto dura y con qué esfuerzo, para el cartel (avisos.js lo lee del texto):
--   «Tu entrenador cambió la sesión de hoy: Fuerza · 60 min · esfuerzo 7 de 10.»
-- Son los mismos datos del plan que el atleta ya ve en su app; no se añade nada de salud, lesiones ni bienestar. No hay tablas nuevas ni cambian los permisos.
-- Se parchea la función tal como esté en ese momento, para no pisar cambios de otras migraciones. Se puede ejecutar dos veces.
do $$
declare f text := pg_get_functiondef('public.sl_aviso_item()'::regprocedure);
  a constant text := $x$'Tu entrenador cambió la sesión de hoy: ' || (d ->> 'type') || '.'$x$;
  b constant text := $x$'Tu entrenador cambió la sesión de hoy: ' || (d ->> 'type')
          || case when d ->> 'type' <> 'Descanso' and d ->> 'min' ~ '^[1-9]\d{0,2}$' then ' · ' || (d ->> 'min') || ' min' else '' end
          || case when d ->> 'type' <> 'Descanso' and d ->> 'rpe' ~ '^([1-9]|10)$' then ' · esfuerzo ' || (d ->> 'rpe') || ' de 10' else '' end || '.'$x$;
begin
  if position(' de 10' in f) > 0 then return; end if;
  if position(a in f) = 0 then raise exception 'sl_aviso_item cambió: revisar antes de aplicar'; end if;
  execute replace(f, a, b);
end $$;
