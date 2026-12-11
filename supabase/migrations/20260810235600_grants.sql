-- GRANTs a nivel de tabla para los roles de la Data API.
-- RLS por sí sola no alcanza: Postgres exige el GRANT del rol sobre la tabla
-- ANTES de evaluar las policies. Como el proyecto se creó con "Automatically
-- expose new tables" desactivado (a propósito, ver docs/backend-supabase.md),
-- ninguna tabla nueva tenía privilegios para `anon`/`authenticated` — las
-- policies ya escritas en 20260810234532_rls_policies.sql nunca llegaban a
-- evaluarse. Los privilegios de cada tabla siguen exactamente el criterio de
-- esa migración de RLS: solo se otorga lo que alguna policy ya permite.

grant usage on schema public to anon, authenticated;

-- perfiles: select propio + select público de entrenador aprobado (anon);
-- update propio/admin.
grant select on public.perfiles to anon, authenticated;
grant update on public.perfiles to authenticated;

-- clientes: select/insert/update propios o de la entrenadora asignada.
grant select, insert, update on public.clientes to authenticated;

-- ejercicios: select para cualquier logueado; insert/update de la entrenadora.
grant select, insert, update on public.ejercicios to authenticated;

-- rutinas / rutina_ejercicios: CRUD de la entrenadora, select del cliente asignado.
grant select, insert, update, delete on public.rutinas to authenticated;
grant select, insert, update, delete on public.rutina_ejercicios to authenticated;

-- asignaciones_rutina: select + CRUD de la entrenadora sobre sus clientes.
grant select, insert, update, delete on public.asignaciones_rutina to authenticated;

-- entrenamientos_registrados / progreso_*: CRUD del propio cliente, select de su entrenadora.
grant select, insert, update, delete on public.entrenamientos_registrados to authenticated;
grant select, insert, update, delete on public.progreso_corporal to authenticated;
grant select, insert, update, delete on public.progreso_fotos to authenticated;
grant select, insert, update, delete on public.progreso_ejercicio to authenticated;

-- pagos: select del cliente, CRUD de la entrenadora sobre sus clientes.
grant select, insert, update, delete on public.pagos to authenticated;

-- disponibilidad_entrenador: select para cualquier logueado, CRUD de la propia entrenadora.
grant select, insert, update, delete on public.disponibilidad_entrenador to authenticated;

-- turnos: select propio (cliente/entrenadora), insert/cancelación del cliente.
grant select, insert, update on public.turnos to authenticated;

-- prospectos: insert público (formulario de contacto sin cuenta), CRUD de la entrenadora.
grant insert on public.prospectos to anon;
grant select, insert, update, delete on public.prospectos to authenticated;

-- landing_*: lectura pública de lo publicado, CRUD de la propia entrenadora.
grant select on public.landing_perfil to anon, authenticated;
grant insert, update, delete on public.landing_perfil to authenticated;

grant select on public.landing_testimonios to anon, authenticated;
grant insert, update, delete on public.landing_testimonios to authenticated;

grant select on public.landing_galeria to anon, authenticated;
grant insert, update, delete on public.landing_galeria to authenticated;

grant select on public.landing_servicios to anon, authenticated;
grant insert, update, delete on public.landing_servicios to authenticated;
