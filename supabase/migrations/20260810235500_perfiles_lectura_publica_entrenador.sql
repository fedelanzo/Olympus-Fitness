-- El alta de cliente necesita poder ver qué entrenador/a hay disponible
-- (paso "Elegí tu entrenadora") antes de estar autenticado. Mismo criterio
-- que landing_perfil: la identidad de la entrenadora aprobada es pública.
create policy "perfiles: lectura pública de entrenador aprobado"
  on perfiles for select
  to anon, authenticated
  using (rol = 'entrenador' and estado_entrenador = 'aprobado');
