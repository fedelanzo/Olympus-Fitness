-- Políticas de RLS. Todas las tablas ya tienen `enable row level security`
-- desde su propia migración de creación — acá solo se agregan las policies.
-- Fuente: docs/backend-supabase.md §3.3 (tabla de criterio por rol).

-- ============================================================ perfiles ===
create policy "perfiles: cada quien lee/edita su propia fila"
  on perfiles for select using (id = auth.uid());
create policy "perfiles: cada quien edita su propia fila"
  on perfiles for update using (id = auth.uid());

create policy "perfiles: admin lee todas"
  on perfiles for select using (rol_actual() = 'administrador');
create policy "perfiles: admin edita todas (aprobar / dar de baja)"
  on perfiles for update using (rol_actual() = 'administrador');

-- ============================================================ clientes ===
create policy "clientes: el propio cliente lee su fila"
  on clientes for select using (id = auth.uid());
create policy "clientes: su entrenador lee su fila"
  on clientes for select using (entrenador_id = auth.uid());

create policy "clientes: el propio cliente crea su fila al registrarse"
  on clientes for insert with check (id = auth.uid());

create policy "clientes: el propio cliente edita datos personales"
  on clientes for update using (id = auth.uid());
create policy "clientes: su entrenador edita objetivo/info física/estado"
  on clientes for update using (entrenador_id = auth.uid());

-- ============================================================ ejercicios ===
create policy "ejercicios: lectura para cualquier usuario logueado"
  on ejercicios for select using (auth.uid() is not null);

create policy "ejercicios: la entrenadora da de alta (RF-03)"
  on ejercicios for insert with check (rol_actual() = 'entrenador');
create policy "ejercicios: la entrenadora edita los que dio de alta"
  on ejercicios for update using (creado_por = auth.uid());

-- ============================================================= rutinas ===
create policy "rutinas: la entrenadora ve las propias"
  on rutinas for select using (entrenador_id = auth.uid());
create policy "rutinas: el cliente ve las que tiene asignadas"
  on rutinas for select using (
    exists (
      select 1 from asignaciones_rutina a
      where a.rutina_id = rutinas.id and a.cliente_id = auth.uid()
    )
  );

create policy "rutinas: CRUD de la entrenadora sobre las propias"
  on rutinas for all
  using (entrenador_id = auth.uid())
  with check (entrenador_id = auth.uid());

-- ==================================================== rutina_ejercicios ===
create policy "rutina_ejercicios: la entrenadora ve/edita las de sus rutinas"
  on rutina_ejercicios for all
  using (
    exists (
      select 1 from rutinas r
      where r.id = rutina_ejercicios.rutina_id and r.entrenador_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from rutinas r
      where r.id = rutina_ejercicios.rutina_id and r.entrenador_id = auth.uid()
    )
  );

create policy "rutina_ejercicios: el cliente ve las de su rutina asignada"
  on rutina_ejercicios for select using (
    exists (
      select 1 from asignaciones_rutina a
      where a.rutina_id = rutina_ejercicios.rutina_id and a.cliente_id = auth.uid()
    )
  );

-- ================================================== asignaciones_rutina ===
create policy "asignaciones_rutina: el cliente ve las propias"
  on asignaciones_rutina for select using (cliente_id = auth.uid());
create policy "asignaciones_rutina: la entrenadora ve las de sus clientes"
  on asignaciones_rutina for select using (
    exists (
      select 1 from clientes c
      where c.id = asignaciones_rutina.cliente_id and c.entrenador_id = auth.uid()
    )
  );

create policy "asignaciones_rutina: CRUD de la entrenadora sobre sus clientes"
  on asignaciones_rutina for all
  using (
    exists (
      select 1 from clientes c
      where c.id = asignaciones_rutina.cliente_id and c.entrenador_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from clientes c
      where c.id = asignaciones_rutina.cliente_id and c.entrenador_id = auth.uid()
    )
  );

-- ============================================ entrenamientos_registrados ===
create policy "entrenamientos_registrados: CRUD del propio cliente"
  on entrenamientos_registrados for all
  using (cliente_id = auth.uid())
  with check (cliente_id = auth.uid());
create policy "entrenamientos_registrados: lectura de su entrenadora"
  on entrenamientos_registrados for select using (
    exists (
      select 1 from clientes c
      where c.id = entrenamientos_registrados.cliente_id and c.entrenador_id = auth.uid()
    )
  );

-- ===================================================== progreso_corporal ===
create policy "progreso_corporal: CRUD del propio cliente"
  on progreso_corporal for all
  using (cliente_id = auth.uid())
  with check (cliente_id = auth.uid());
create policy "progreso_corporal: lectura de su entrenadora"
  on progreso_corporal for select using (
    exists (
      select 1 from clientes c
      where c.id = progreso_corporal.cliente_id and c.entrenador_id = auth.uid()
    )
  );

-- ======================================================== progreso_fotos ===
create policy "progreso_fotos: CRUD del propio cliente"
  on progreso_fotos for all
  using (cliente_id = auth.uid())
  with check (cliente_id = auth.uid());
create policy "progreso_fotos: lectura de su entrenadora"
  on progreso_fotos for select using (
    exists (
      select 1 from clientes c
      where c.id = progreso_fotos.cliente_id and c.entrenador_id = auth.uid()
    )
  );

-- ===================================================== progreso_ejercicio ===
create policy "progreso_ejercicio: CRUD del propio cliente"
  on progreso_ejercicio for all
  using (cliente_id = auth.uid())
  with check (cliente_id = auth.uid());
create policy "progreso_ejercicio: lectura de su entrenadora"
  on progreso_ejercicio for select using (
    exists (
      select 1 from clientes c
      where c.id = progreso_ejercicio.cliente_id and c.entrenador_id = auth.uid()
    )
  );

-- ================================================================ pagos ===
create policy "pagos: el cliente lee los propios"
  on pagos for select using (cliente_id = auth.uid());
create policy "pagos: CRUD de la entrenadora sobre sus clientes"
  on pagos for all
  using (
    exists (
      select 1 from clientes c
      where c.id = pagos.cliente_id and c.entrenador_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from clientes c
      where c.id = pagos.cliente_id and c.entrenador_id = auth.uid()
    )
  );

-- ============================================ disponibilidad_entrenador ===
create policy "disponibilidad_entrenador: lectura de cualquier usuario logueado"
  on disponibilidad_entrenador for select using (auth.uid() is not null);
create policy "disponibilidad_entrenador: CRUD de la propia entrenadora"
  on disponibilidad_entrenador for all
  using (entrenador_id = auth.uid())
  with check (entrenador_id = auth.uid());

-- ==================================================================== turnos ===
create policy "turnos: el cliente ve los propios"
  on turnos for select using (cliente_id = auth.uid());
create policy "turnos: la entrenadora ve los suyos"
  on turnos for select using (entrenador_id = auth.uid());

create policy "turnos: el cliente reserva"
  on turnos for insert with check (cliente_id = auth.uid());
create policy "turnos: el cliente cancela los propios"
  on turnos for update
  using (cliente_id = auth.uid())
  with check (cliente_id = auth.uid());

-- ============================================================ prospectos ===
create policy "prospectos: CRUD de la propia entrenadora"
  on prospectos for all
  using (entrenador_id = auth.uid())
  with check (entrenador_id = auth.uid());

-- El formulario de contacto de la landing lo llena un visitante sin cuenta
-- (RF-10 / UC-02) — necesita poder insertar sin estar logueado.
create policy "prospectos: cualquiera puede enviar el formulario de contacto"
  on prospectos for insert
  to anon, authenticated
  with check (true);

-- ========================================================= landing_perfil ===
create policy "landing_perfil: lectura pública"
  on landing_perfil for select using (true);
create policy "landing_perfil: CRUD de la propia entrenadora"
  on landing_perfil for all
  using (entrenador_id = auth.uid())
  with check (entrenador_id = auth.uid());

-- ==================================================== landing_testimonios ===
create policy "landing_testimonios: lectura pública de lo publicado"
  on landing_testimonios for select using (publicado = true);
create policy "landing_testimonios: la entrenadora ve todo lo propio"
  on landing_testimonios for select using (entrenador_id = auth.uid());
create policy "landing_testimonios: CRUD de la propia entrenadora"
  on landing_testimonios for all
  using (entrenador_id = auth.uid())
  with check (entrenador_id = auth.uid());

-- ======================================================== landing_galeria ===
create policy "landing_galeria: lectura pública de lo publicado"
  on landing_galeria for select using (publicado = true);
create policy "landing_galeria: la entrenadora ve todo lo propio"
  on landing_galeria for select using (entrenador_id = auth.uid());
create policy "landing_galeria: CRUD de la propia entrenadora"
  on landing_galeria for all
  using (entrenador_id = auth.uid())
  with check (entrenador_id = auth.uid());

-- ======================================================= landing_servicios ===
create policy "landing_servicios: lectura pública de lo publicado"
  on landing_servicios for select using (publicado = true);
create policy "landing_servicios: la entrenadora ve todo lo propio"
  on landing_servicios for select using (entrenador_id = auth.uid());
create policy "landing_servicios: CRUD de la propia entrenadora"
  on landing_servicios for all
  using (entrenador_id = auth.uid())
  with check (entrenador_id = auth.uid());
