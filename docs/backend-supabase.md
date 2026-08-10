# Olympus Fitness — Especificación de Backend (Supabase)

Este documento es el resultado de estudiar **todo** el front ya construido (`src/`) contra `prd.md`, `casos-de-uso.md` y `modelo-datos.md`, pantalla por pantalla, para dejar asentado exactamente qué tiene que hacer el backend y cómo armarlo en Supabase. No reemplaza a `modelo-datos.md` (que sigue siendo la referencia del ER original) — lo **completa y corrige** con lo que apareció al mirar el código real.

**Cómo leer esto:** la Sección 1 son las decisiones de producto que aparecieron al comparar el front real contra el PRD — ya están **tomadas** (2026-08-10, ver `prd.md`) y el resto del documento (2 a 7) está armado en base a ellas.

---

## 1. Decisiones tomadas (2026-08-10)

Al comparar el front real contra el PRD y `modelo-datos.md` aparecieron contradicciones. Ninguna era un bug de código — eran decisiones de producto sin cerrar. Estas ya se resolvieron; el detalle completo de cada una quedó en `prd.md` (RF-12, RF-03 revertido, y §9 "Estado de implementación").

### 1.1 Turnos entra al MVP — el PRD se actualizó

`prd.md` §6 marcaba "Agenda de turnos. Reservas online." como fuera de alcance, pero ya existía una vista completa (`/app/turnos` + "Definir disponibilidad" del entrenador) construida a pedido tuyo. **Decisión: el front manda.** Se agregó `RF-12 Gestión de turnos` a `prd.md` y se sacó la exclusión de §6. La Sección 3.2 de este documento ya asume que turnos tiene tablas reales.

### 1.2 Disponibilidad del entrenador y turnos del cliente quedan vinculados

Existían dos modelos de "disponibilidad" desconectados: el panel del entrenador (semanal recurrente, por día de la semana) y lo que leía la vista de turnos del cliente (por fecha específica, objeto suelto en `lib/data.ts`). **Decisión: se vinculan usando el modelo semanal recurrente como única fuente de verdad** — para saber si una fecha tiene cupo se cruza su día de la semana contra `disponibilidad_entrenador` y se restan las franjas ya tomadas en `turnos` para esa fecha exacta (detalle en 3.2). El objeto `turnosDisponibilidad` de `lib/data.ts` deja de ser la fuente y pasa a ser derivado.

### 1.3 Biblioteca de ejercicios: el CRUD de la entrenadora queda

`prd.md` RF-03 prohibía CRUD de usuario; el front ya tenía el formulario completo de alta. **Decisión: el CRUD queda** (RF-03 se actualizó en `prd.md` para reflejarlo). La Sección 3.3 le da RLS de escritura al entrenador sobre `ejercicios`.

### 1.4 Registro de entrenamiento: se mantienen los dos flujos, cada uno a su tabla

`/app/rutina` (registro por-ejercicio) y `/app/rutina/registrar` (registro de sesión completa) son dos RF distintos del PRD (RF-08 y RF-07 respectivamente), no un duplicado a unificar. **Decisión: quedan separados** — RF-07 → `entrenamientos_registrados`, RF-08 → `progreso_ejercicio` (Sección 3.1). Pendiente de **front**: `/app/rutina/registrar` no llama a nada todavía (ver `prd.md` §9).

### 1.5 Pantallas que faltan por completo

Prospectos, carga de progreso (peso/fotos), CRUD de testimonios/servicios/galería, duplicar rutina, persistencia real de "asignar rutina", y edición de objetivo/info física del cliente — ninguna tiene UI funcional hoy. La clasificación de cada una (qué corresponde a front y qué a back) vive en `prd.md §9`, para no duplicarla en dos documentos. Ninguna bloquea armar el schema — las tablas ya están pensadas — pero si el objetivo es un backend que el front realmente use de punta a punta, esas pantallas hay que construirlas primero.

---

## 2. Auth (Supabase Auth)

- **Login**: email + contraseña (`supabase.auth.signInWithPassword`). Hoy `/acceso` no llama a Supabase en absoluto — los inputs no tienen `value`/`onChange`, y los 3 botones de "Modo demo" son los que realmente navegan (seteando el rol en el store local). Falta cablear el form real.
- **Registro cliente**: paso 1 elige "Soy cliente" → paso 2 elige entrenadora (hoy hardcodeado a una sola card, `trainer.nombre`) → paso 3 nombre/email/contraseña → `supabase.auth.signUp` + insert en `perfiles` (rol=cliente) + insert en `clientes` con `entrenador_id` ya resuelto desde el paso 2.
- **Registro entrenador**: nombre/email → `supabase.auth.signUp` + insert en `perfiles` (rol=entrenador, `aprobado=false` o mejor `estado='pendiente'`, ver más abajo) → pantalla de "pendiente de aprobación", sin acceso al panel hasta que el admin lo apruebe.
- **Recuperar contraseña**: `supabase.auth.resetPasswordForEmail(email)`. Hoy `/recuperar-password` solo cambia un `useState` local a "enviado" sin llamar nada.
- **Cambiar contraseña** (ya lo dejamos anotado en `modelo-datos.md §5`): `supabase.auth.updateUser({ password })` desde el desplegable de perfil del cliente.
- **Aprobar/rechazar entrenador** (admin, `/admin/aprobaciones`): el front tiene **dos** botones, "Aprobar" y "Rechazar" — pero `casos-de-uso.md` (UC-21) solo contempla aprobar. Con un simple `aprobado boolean`, rechazar y "todavía no revisado" son indistinguibles. Cambiar `perfiles.aprobado boolean` por `perfiles.estado_entrenador text check (estado_entrenador in ('pendiente','aprobado','rechazado'))` (solo aplica si `rol='entrenador'`), así "Rechazar" puede dejar el registro marcado sin borrar la cuenta.
- **Roles**: `perfiles.rol` (`admin | entrenador | cliente`) — sin cambios respecto a `modelo-datos.md`.

---

## 3. Schema (delta sobre `modelo-datos.md`)

Todo lo que sigue son **cambios/agregados** sobre el ER que ya está en `modelo-datos.md §1`. Las tablas que no se mencionan acá quedan tal cual estaban.

### 3.1 Ajustes a tablas existentes

```sql
-- perfiles: reemplazar `aprobado boolean` por estado explícito (ver §2)
alter table perfiles drop column aprobado;
alter table perfiles add column estado_entrenador text
  check (estado_entrenador in ('pendiente','aprobado','rechazado'));
-- null si rol <> 'entrenador'

-- rutina_ejercicios: falta la intensidad por-asignación que ya usa el editor de rutinas
alter table rutina_ejercicios add column intensidad text
  check (intensidad in ('Baja','Media','Alta')) default 'Media';

-- pagos: el modelo original solo tenía mes/anio/estado — la UI real de "Imputar pago"
-- necesita monto, medio de pago y fecha de vencimiento propios
alter table pagos add column monto numeric not null default 0;
alter table pagos add column medio_pago text;
alter table pagos add column fecha_vencimiento date;
-- fecha_registro ya existía; se usa como "fecha del pago"

-- landing_perfil: falta el título público de la entrenadora (nombre ya sale de perfiles)
alter table landing_perfil add column titulo text;
```

### 3.2 Turnos y disponibilidad (tablas nuevas — no existían en el ER original)

```sql
-- Disponibilidad semanal recurrente que define la entrenadora
create table disponibilidad_entrenador (
  id uuid primary key default gen_random_uuid(),
  entrenador_id uuid not null references perfiles(id),
  dia_semana smallint not null check (dia_semana between 0 and 6), -- 0=domingo, igual que Date.getDay()
  horario time not null,           -- una fila por franja de media hora
  created_at timestamptz default now(),
  unique (entrenador_id, dia_semana, horario)
);

-- Turnos reservados por el cliente
create table turnos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes(id),
  entrenador_id uuid not null references perfiles(id),
  fecha date not null,
  hora time not null,
  estado text not null default 'confirmado' check (estado in ('confirmado','cancelado')),
  created_at timestamptz default now(),
  unique (entrenador_id, fecha, hora) -- evita que dos clientes reserven el mismo horario
);
```

Para saber si una fecha específica tiene cupo: tomar `dia_semana = fecha_especifica.getDay()`, cruzar contra `disponibilidad_entrenador`, y restar las franjas que ya tengan un `turnos` con `estado='confirmado'` en esa `fecha` exacta. Esto reemplaza al objeto estático `turnosDisponibilidad` de `lib/data.ts`.

### 3.3 RLS — políticas concretas (afinando el criterio general de `modelo-datos.md §3`)

| Tabla | Cliente | Entrenador | Admin |
|---|---|---|---|
| `perfiles` | lee/edita solo su propia fila | lee su propia fila | lee/edita todas (para aprobar/dar de baja) |
| `clientes` | lee/edita solo su propia fila (excepto `entrenador_id`) | lee/edita las filas donde `entrenador_id = auth.uid()` | sin acceso |
| `ejercicios` | lee todas (biblioteca es global) | lee todas + **inserta/edita** (ver §1.3) | sin acceso |
| `rutinas` / `rutina_ejercicios` | lee solo si está en `asignaciones_rutina` de esa rutina | CRUD completo sobre las suyas (`entrenador_id = auth.uid()`) | sin acceso |
| `asignaciones_rutina` | lee solo las propias | CRUD sobre las de sus clientes | sin acceso |
| `entrenamientos_registrados` / `progreso_*` | CRUD sobre lo propio | solo lectura de sus clientes | sin acceso |
| `pagos` | lee solo lo propio | CRUD sobre sus clientes | sin acceso |
| `disponibilidad_entrenador` | lectura pública de la de su entrenador | CRUD sobre la propia | sin acceso |
| `turnos` | CRUD sobre los propios (crear/cancelar) | lectura de los suyos | sin acceso |
| `prospectos` | — | CRUD sobre los propios | sin acceso |
| `landing_*` | lectura pública sin auth (`publicado = true`) | CRUD sobre lo propio | sin acceso |

---

## 4. Storage (buckets)

Ningún upload real existe hoy — todos son dropzones/placeholders decorativos. Buckets a crear:

| Bucket | Quién sube | Usado en |
|---|---|---|
| `fotos-progreso` | cliente | `/app/progreso` (falta la UI de carga, ver §1.5) |
| `ejercicios` | entrenador | imagen/gif del ejercicio, form de `/app/ejercicios` |
| `avatares` | cliente y entrenador | foto de perfil (hoy son iniciales sobre gradiente, no hay foto real en ningún lado) |
| `landing-galeria` | entrenador | galería de `/app/contenido` |
| `landing-testimonios` | entrenador | foto opcional de cada testimonio |

Todos privados salvo `ejercicios` y `landing-*` (necesitan lectura pública para la landing y la biblioteca). RLS de Storage: cada usuario solo puede subir/borrar dentro de su propia carpeta (`{bucket}/{user_id}/...`).

---

## 5. Funciones / triggers

- **Activar rutina programada (UC-16b)**: cuando llega `asignaciones_rutina.fecha_inicio`, esa asignación pasa a `estado='activa'` y la que estaba activa para ese cliente pasa a `'finalizada'` con `fecha_fin = hoy`. Se puede resolver con un cron job de Supabase (`pg_cron`, corre 1 vez por día) en vez de un trigger, porque depende de la fecha actual, no de un evento de escritura.
- **Progreso mensual del Home cliente** (ya anotado en `modelo-datos.md §5`): no necesita trigger — se calcula al vuelo en el cliente/API, igual que hace hoy `progresoMensual()`, pero leyendo `asignaciones_rutina` + `entrenamientos_registrados` en vez del mock.
- **Turnos**: el `unique (entrenador_id, fecha, hora)` en la tabla ya evita doble reserva a nivel de base — no hace falta trigger extra.

---

## 6. Mapa pantalla → backend (para no perder trazabilidad)

| Pantalla | Operación | Tabla(s) | Estado hoy |
|---|---|---|---|
| Landing (`/`) | — | — | sin formulario de contacto (falta, ver §1.5) |
| Acceso — login | `signInWithPassword` | `auth.users` | **no cableado**, solo botones demo |
| Acceso — registro cliente | `signUp` + insert | `perfiles`, `clientes` | no cableado |
| Acceso — registro entrenador | `signUp` + insert | `perfiles` | no cableado |
| Recuperar contraseña | `resetPasswordForEmail` | `auth.users` | no cableado |
| Admin — aprobaciones | update `estado_entrenador` | `perfiles` | mock (store local) |
| Admin — usuarios | toggle `activo` | `perfiles`/`clientes` | mock (store local) |
| Cliente — rutina | select rutina activa + ejercicios | `asignaciones_rutina`, `rutina_ejercicios` | mock (`rutinaDemo`) |
| Cliente — registrar ejercicio | insert/upsert | `progreso_ejercicio` | mock (store local, se pierde al recargar) |
| Cliente — registrar entrenamiento | insert | `entrenamientos_registrados` | **no cableado en absoluto** (ver §1.4) |
| Cliente — progreso (ver) | select | `progreso_corporal`, `entrenamientos_registrados` | mock (arrays fijos) |
| Cliente — progreso (cargar peso/foto) | insert | `progreso_corporal`, `progreso_fotos` + Storage | **no existe la UI** |
| Cliente — turnos | select disponibilidad + insert/cancel turno | `disponibilidad_entrenador`, `turnos` | mock (store local) |
| Cliente — perfil (editar) | update | `perfiles` | no cableado ("Guardar cambios" solo hace toast) |
| Cliente — cambiar contraseña | `updateUser` | `auth.users` | no cableado (toast) |
| Entrenador — clientes | select + update | `clientes` | mock, sin edición de objetivo/info física (ver §1.5) |
| Entrenador — biblioteca ejercicios | select + insert | `ejercicios` | mock (store local) |
| Entrenador — rutinas (listar/editar/eliminar) | CRUD | `rutinas`, `rutina_ejercicios` | mock (store local); falta "duplicar" |
| Entrenador — asignar rutina | insert | `asignaciones_rutina` | **no cableado en absoluto** |
| Entrenador — pagos | select + insert | `pagos` | mock (store local), falta `monto`/`medio_pago`/`vencimiento` en el modelo (ver §3.1) |
| Entrenador — calendario | select | `asignaciones_rutina`, `entrenamientos_registrados`, `disponibilidad_entrenador` | 100% mock (`patronesDias` inventado) |
| Entrenador — definir disponibilidad | CRUD | `disponibilidad_entrenador` | mock (store local) |
| Entrenador — contenido público | CRUD parcial | `landing_perfil`, `landing_testimonios`, `landing_galeria`, `landing_servicios` | solo el perfil tiene form; testimonios/servicios/galería sin CRUD real (ver §1.5) |
| Entrenador — prospectos | — | `prospectos` | **pantalla no existe** |

---

## 7. Próximos pasos sugeridos

1. ~~Escribir el schema (tablas, RLS, Storage) como migraciones.~~ **Hecho (2026-08-10)** — ver `supabase/migrations/` y §8 más abajo.
2. Crear el proyecto en supabase.com, vincularlo (`npx supabase link --project-ref <ref>`) y aplicar las migraciones (`npx supabase db push`).
3. Cargar `.env.local` con `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` del proyecto (Project Settings → API en el dashboard).
4. Habilitar `pg_cron` en el dashboard (Database → Extensions) y programar el job que activa `asignaciones_rutina` programadas (Sección 5) — no quedó en las migraciones porque depende del proyecto ya creado.
5. Construir las pantallas que faltan por completo (prospectos, contacto en landing, carga de progreso, CRUD de contenido público, duplicar rutina, asignar rutina persistente, editar objetivo/info física del cliente — checklist en `prd.md §9`).
6. Conectar `src/lib/supabase.ts` (ya existe el cliente, falta usarlo) reemplazando, pantalla por pantalla, el `useOlympus`/mock por queries reales — usar la tabla de la Sección 6 como checklist de avance.

---

## 8. Migraciones ya escritas (`supabase/migrations/`)

No se pudieron probar contra un Postgres real en esta sesión (sin Docker disponible para `supabase start`) — sí se revisaron a mano y se validó que no falten/sobren paréntesis. Correr `npx supabase db push` (o `supabase start` si instalás Docker Desktop) va a mostrar cualquier error real de sintaxis o de referencias antes de que importe.

| Archivo | Contenido |
|---|---|
| `..._perfiles_y_auth.sql` | `perfiles`, función `rol_actual()` (evita recursión en RLS), trigger que crea el perfil al registrarse en Supabase Auth |
| `..._clientes.sql` | `clientes` |
| `..._ejercicios_y_rutinas.sql` | `ejercicios`, `rutinas`, `rutina_ejercicios` (con `intensidad`), `asignaciones_rutina` (con el índice único parcial de "una activa por cliente") |
| `..._entrenamiento_y_progreso.sql` | `entrenamientos_registrados`, `progreso_corporal`, `progreso_fotos`, `progreso_ejercicio` |
| `..._pagos.sql` | `pagos` (con `monto`/`medio_pago`/`fecha_vencimiento`) |
| `..._prospectos_y_landing.sql` | `prospectos`, `landing_perfil` (con `titulo`), `landing_testimonios`, `landing_galeria`, `landing_servicios` |
| `..._turnos.sql` | `disponibilidad_entrenador`, `turnos` (con el índice único parcial que evita doble reserva) |
| `..._rls_policies.sql` | Todas las políticas de la tabla de la Sección 3.3 |
| `..._storage.sql` | Los 5 buckets de la Sección 4 + sus políticas |

Decisiones de detalle tomadas al escribir el SQL (no estaban explícitas en las secciones anteriores):

- `progreso_ejercicio` terminó con `peso_utilizado`, `repeticiones`, `series` y `comentario` como **texto**, no numérico — en todo el proyecto el peso/reps se muestran como texto libre (`"40kg"`, `"10"`, `"45 seg"`, ver `Ejercicio.peso`/`reps` en `src/lib/data.ts`), nunca como número puro.
- `ejercicios` sumó `creado_por uuid references perfiles(id)` (nullable) para poder distinguir los datos semilla de los que dé de alta la entrenadora vía RF-03.
- El formulario de contacto de la landing (RF-10/UC-02) necesita que un visitante **sin cuenta** pueda insertar en `prospectos` — se agregó una policy de insert para el rol `anon`, separada de la policy de CRUD de la entrenadora.
