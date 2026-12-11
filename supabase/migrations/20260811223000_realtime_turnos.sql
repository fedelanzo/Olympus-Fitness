-- Habilita Realtime sobre turnos y disponibilidad_entrenador: la pantalla de
-- turnos del cliente necesita reflejar reservas/cancelaciones y cambios de
-- disponibilidad sin que nadie tenga que refrescar la página.
alter publication supabase_realtime add table turnos;
alter publication supabase_realtime add table disponibilidad_entrenador;
