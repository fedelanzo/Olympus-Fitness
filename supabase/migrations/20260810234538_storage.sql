-- Buckets de Storage. Ningún upload es real hoy en el front (son dropzones
-- decorativas) — esto deja el backend listo para cuando se cablee cada una.
-- Fuente: docs/backend-supabase.md §4. Convención de carpeta: {bucket}/{user_id}/...

insert into storage.buckets (id, name, public) values
  ('fotos-progreso', 'fotos-progreso', false),
  ('avatares', 'avatares', false),
  ('ejercicios', 'ejercicios', true),
  ('landing-galeria', 'landing-galeria', true),
  ('landing-testimonios', 'landing-testimonios', true);

-- ===================================================== fotos-progreso ===
create policy "fotos-progreso: el cliente lee/sube/borra en su propia carpeta"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'fotos-progreso' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'fotos-progreso' and (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================ avatares ===
create policy "avatares: cada usuario lee/sube/borra el propio"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = auth.uid()::text);

-- =========================================================== ejercicios ===
create policy "ejercicios: lectura pública (biblioteca la ve cualquiera logueado)"
  on storage.objects for select
  using (bucket_id = 'ejercicios');
create policy "ejercicios: la entrenadora sube/edita/borra"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'ejercicios' and rol_actual() = 'entrenador');
create policy "ejercicios: la entrenadora borra lo suyo"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'ejercicios' and rol_actual() = 'entrenador');

-- ===================================================== landing-galeria ===
create policy "landing-galeria: lectura pública"
  on storage.objects for select
  using (bucket_id = 'landing-galeria');
create policy "landing-galeria: la entrenadora sube/borra en su carpeta"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'landing-galeria' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'landing-galeria' and (storage.foldername(name))[1] = auth.uid()::text);

-- ================================================= landing-testimonios ===
create policy "landing-testimonios: lectura pública"
  on storage.objects for select
  using (bucket_id = 'landing-testimonios');
create policy "landing-testimonios: la entrenadora sube/borra en su carpeta"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'landing-testimonios' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'landing-testimonios' and (storage.foldername(name))[1] = auth.uid()::text);
