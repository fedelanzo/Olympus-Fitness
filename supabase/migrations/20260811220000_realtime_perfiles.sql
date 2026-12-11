-- Habilita Realtime (postgres_changes) sobre perfiles: el panel Admin necesita
-- ver en vivo cuando se registra/aprueba un entrenador, sin refrescar la página.
alter publication supabase_realtime add table perfiles;
