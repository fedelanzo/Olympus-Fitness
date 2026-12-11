-- El entrenador podía leer clientes (objetivo/info física) pero no perfiles
-- (nombre/apellido) de sus propios clientes: sin esto, cualquier pantalla que
-- necesite mostrar el nombre de un cliente (rutinas asignadas, selector de
-- asignación, ficha) devuelve vacío por RLS aunque la query esté bien escrita.
create policy "perfiles: su entrenador lee las de sus clientes"
  on perfiles for select using (
    exists (
      select 1 from clientes c
      where c.id = perfiles.id and c.entrenador_id = auth.uid()
    )
  );
