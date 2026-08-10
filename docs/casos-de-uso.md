# Olympus Fitness — Diagrama y Casos de Uso (MVP)

Derivado de `Documento Base de Requisitos (MVP)`. Sirve de base para el diseño del modelo de datos en Supabase.

## 1. Diagrama de casos de uso

```mermaid
flowchart LR
  Visitante(["🧑 Visitante"])
  Cliente(["🧑 Cliente"])
  Entrenador(["🧑 Entrenador"])
  Admin(["🧑 Administrador"])

  subgraph SYS["Olympus Fitness"]
    direction TB
    UC01([Ver landing pública])
    UC02([Enviar formulario de contacto])
    UC03([Registrarse])
    UC04([Iniciar sesión])
    UC05([Recuperar contraseña])
    UC06([Consultar rutina activa])
    UC07([Registrar entrenamiento])
    UC08([Registrar progreso])
    UC09([Gestionar clientes])
    UC10([Consultar biblioteca de ejercicios])
    UC10b([Agregar ejercicio a la biblioteca])
    UC11([Crear rutina])
    UC12([Editar rutina])
    UC13([Eliminar rutina])
    UC14([Duplicar rutina])
    UC15([Asignar rutina])
    UC16([Programar rutina futura])
    UC16b([Activar rutina programada — proceso automático])
    UC17([Consultar progreso de clientes])
    UC18([Gestionar prospectos])
    UC19([Actualizar contenido público])
    UC20([Registrar estado de pago])
    UC21([Aprobar entrenador])
    UC22([Dar de baja entrenador])
    UC23([Dar de baja cliente])
    UC24([Definir disponibilidad semanal de turnos])
    UC25([Reservar turno])
    UC26([Cancelar turno])
  end

  Visitante --> UC01
  Visitante --> UC02

  Cliente --> UC03
  Cliente --> UC04
  Cliente --> UC05
  Cliente --> UC06
  Cliente --> UC07
  Cliente --> UC08
  Cliente --> UC25
  Cliente --> UC26

  Entrenador --> UC04
  Entrenador --> UC09
  Entrenador --> UC10
  Entrenador --> UC10b
  Entrenador --> UC11
  Entrenador --> UC12
  Entrenador --> UC13
  Entrenador --> UC14
  Entrenador --> UC15
  Entrenador --> UC16
  Entrenador --> UC17
  Entrenador --> UC18
  Entrenador --> UC19
  Entrenador --> UC20
  Entrenador --> UC24

  Admin --> UC21
  Admin --> UC22
  Admin --> UC23

  UC16 -.dispara.-> UC16b
  UC24 -.habilita.-> UC25
```

> `UC16b` no lo ejecuta ningún actor humano: corre cuando llega la `fecha_inicio` de una rutina asignada (cron / trigger en Supabase). Se incluye porque afecta el modelo de datos (RF-05).

---

## 2. Tabla de casos de uso

| ID | Actor | RF | Caso de uso |
|---|---|---|---|
| UC-01 | Visitante | RF-09 | Ver landing pública |
| UC-02 | Visitante | RF-10 | Enviar formulario de contacto |
| UC-03 | Cliente | RF-01 | Registrarse |
| UC-04 | Cliente / Entrenador | RF-01 | Iniciar sesión |
| UC-05 | Cliente | RF-01 | Recuperar contraseña |
| UC-06 | Cliente | RF-06 | Consultar rutina activa |
| UC-07 | Cliente | RF-07 | Registrar entrenamiento realizado |
| UC-08 | Cliente | RF-08 | Registrar progreso (peso, fotos, observaciones) |
| UC-09 | Entrenador | RF-02 | Gestionar clientes (alta/edición/baja) |
| UC-10 | Entrenador | RF-03 | Consultar biblioteca de ejercicios |
| UC-10b | Entrenador | RF-03 | Agregar ejercicio a la biblioteca |
| UC-11 | Entrenador | RF-04 | Crear rutina |
| UC-12 | Entrenador | RF-04 | Editar rutina |
| UC-13 | Entrenador | RF-04 | Eliminar rutina |
| UC-14 | Entrenador | RF-04 | Duplicar rutina |
| UC-15 | Entrenador | RF-04 | Asignar rutina a cliente |
| UC-16 | Entrenador | RF-05 | Programar fecha de inicio de una rutina |
| UC-16b | Sistema | RF-05 | Activar rutina programada / desactivar la anterior |
| UC-17 | Entrenador | RF-08 | Consultar progreso de clientes |
| UC-18 | Entrenador | RF-10 | Gestionar prospectos |
| UC-19 | Entrenador | RF-09 | Actualizar contenido público (landing) |
| UC-20 | Entrenador | RF-11 | Registrar estado de pago (pagado/pendiente) |
| UC-21 | Administrador | RF-01 | Aprobar entrenador |
| UC-22 | Administrador | RF-01 | Dar de baja entrenador (soft delete) |
| UC-23 | Administrador | RF-01 | Dar de baja cliente (soft delete) |
| UC-24 | Entrenador | RF-12 | Definir disponibilidad semanal de turnos |
| UC-25 | Cliente | RF-12 | Reservar turno |
| UC-26 | Cliente | RF-12 | Cancelar turno |

---

## 3. Flujos principales (casos críticos para el modelo de datos)

### UC-03 / UC-04 — Registro e inicio de sesión
1. El usuario completa email + contraseña (Supabase Auth).
2. Si es entrenador, el registro queda en estado **pendiente de aprobación** (no puede operar hasta que UC-21 lo apruebe).
3. Si es cliente, el registro queda activo pero sin rutina asignada hasta que el entrenador lo dé de alta (UC-09) y le asigne una rutina (UC-15).
4. Se crea el registro de `perfil` con `rol` (admin / entrenador / cliente), vinculado al `auth.users.id` de Supabase.

### UC-09 — Gestionar clientes
1. El entrenador crea un cliente con: nombre, apellido, email, teléfono, objetivo, info física, observaciones, estado de actividad, estado de pago.
2. El cliente puede o no tener cuenta de usuario propia (login) — el RF no lo aclara como obligatorio al alta; a definir si el alta de cliente crea el `auth.user` en el momento o el cliente se autorregistra y el entrenador lo "vincula" después.
3. Desactivar cliente = soft delete (`activo = false`), no borrado físico.

### UC-11 / UC-15 / UC-16 — Rutinas
1. El entrenador arma una rutina seleccionando ejercicios de la biblioteca (RF-03; el entrenador también puede agregar ejercicios nuevos a esa biblioteca, UC-10b).
2. Por cada ejercicio en la rutina define: orden, series, repeticiones, descanso, peso sugerido, observaciones → esto es una tabla intermedia `rutina_ejercicios` (rutina × ejercicio con esos atributos).
3. Al asignar la rutina a un cliente, se define `fecha_inicio`.
4. Regla de negocio (RF-05): un cliente tiene **una sola rutina activa** a la vez. Cuando llega `fecha_inicio` de una nueva asignación, el sistema desactiva la anterior y activa la nueva.
5. Todas las asignaciones históricas se conservan en base (tabla de asignaciones, no se pisan registros), pero el MVP solo consulta la que tiene `estado = activa`.

### UC-07 / UC-08 — Registro de entrenamiento y progreso
1. El cliente marca una sesión de rutina como completada, con fecha y observaciones.
2. Registra progreso: peso corporal, peso usado por ejercicio, observaciones, fotos (Supabase Storage).
3. El entrenador consulta esto en modo lectura (UC-17); no lo edita.

### UC-20 — Estado de pago
1. Campo manual en el registro de cliente: `pagado` / `pendiente`.
2. Sin lógica automática, sin pasarela — el entrenador lo cambia a mano.

### UC-21 / UC-22 / UC-23 — Administración
1. El administrador ve una lista de entrenadores en estado `pendiente` y los aprueba (`aprobado = true`) o no.
2. Baja de entrenador/cliente = soft delete (`activo = false`), preserva histórico para integridad referencial de rutinas/pagos/prospectos ya generados.

### UC-24 / UC-25 / UC-26 — Turnos
1. El entrenador define su disponibilidad como un patrón **semanal recurrente**: día de la semana + franjas de media hora (no fechas puntuales) — tabla `disponibilidad_entrenador`.
2. El cliente ve un calendario mensual; un día tiene franjas disponibles si su día de la semana está en la disponibilidad del entrenador **y** todavía quedan franjas de ese día sin reservar por otro cliente en esa fecha exacta.
3. Reservar (UC-25) crea una fila en `turnos` (`cliente_id`, `entrenador_id`, `fecha`, `hora`, `estado = 'confirmado'`). Un `unique(entrenador_id, fecha, hora)` evita que dos clientes reserven el mismo horario.
4. Cancelar (UC-26) pasa ese turno a `estado = 'cancelado'` (no se borra, para conservar histórico) y libera la franja para esa fecha.
5. Un turno es independiente de las rutinas y los pagos — no dispara ni depende de ningún otro flujo.

---

## 4. Preguntas abiertas antes de pasar a modelo de datos

- ¿El alta de cliente (UC-09) crea automáticamente su usuario de login, o el cliente se autorregistra (UC-03) y el entrenador lo vincula/completa datos después? Define si `clientes` y `auth.users` son 1:1 obligatorio o si puede haber clientes sin cuenta.
- ¿Un entrenador ve/gestiona solo sus propios clientes (multi-tenant desde ya) o al ser una sola entrenadora en el MVP no hace falta aislar por `entrenador_id`? Afecta las políticas de RLS.
- Prospectos (RF-10): ¿quedan asociados a un entrenador o son globales del sistema (dado que hay una sola entrenadora en el MVP)?
