# Olympus Fitness — Especificación de Backend (Supabase)

Este documento es el resultado de estudiar **todo** el front ya construido (`src/`) contra `prd.md`, `casos-de-uso.md` y `modelo-datos.md`, pantalla por pantalla, para dejar asentado exactamente qué tiene que hacer el backend y cómo armarlo en Supabase. No reemplaza a `modelo-datos.md` (que sigue siendo la referencia del ER original) — lo **completa y corrige** con lo que apareció al mirar el código real.

**Cómo leer esto:** la Sección 1 son decisiones que hay que tomar antes de escribir una sola migración — sin eso, cualquier schema que arme va a quedar mal. El resto (2 a 7) es el plan de implementación una vez resueltas esas decisiones.

---

## 1. Discrepancias que hay que resolver antes de armar el schema

Al comparar el front real contra el PRD y `modelo-datos.md` aparecieron contradicciones. Ninguna es un bug de código — son decisiones de producto que quedaron sin cerrar.

### 1.1 Turnos: el PRD dice que NO va, pero ya está construido

`prd.md` §6 dice explícitamente, en "Funcionalidades fuera del alcance del MVP": **"Agenda de turnos. Reservas online."** Sin embargo hoy existe una vista completa `/app/turnos` (cliente) + "Definir disponibilidad" (entrenador) con reserva, cancelación y todo — construida en esta misma sesión, a pedido tuyo.

**Hay que decidir:** ¿el PRD quedó desactualizado y turnos entra al MVP igual (y hay que armarle tablas reales), o se mantiene fuera de alcance y esta vista queda como mock permanente / se saca del front? Este documento asume que **sí querés que persista** (por eso está en la Sección 3), pero convendría actualizar `prd.md` para que no diga lo contrario.

### 1.2 Disponibilidad del entrenador vs. horarios que ve el cliente: son dos datos distintos que no se hablan

- El panel del entrenador ("Definir disponibilidad", `src/components/entrenador/panel-disponibilidad.tsx`) guarda disponibilidad **semanal recurrente**: día de la semana (Lunes, Martes...) + lista de franjas de media hora. Vive en el store como `DiaDisponibilidad { dia, horarios[] }`.
- La vista de turnos del cliente (`/app/turnos`) lee `turnosDisponibilidad` de `src/lib/data.ts`, que es un objeto **por fecha calendario específica** (`"2026-08-10": ["09:00", "10:30"]`), no por día de la semana.

Son dos formas de modelar "disponibilidad" completamente distintas y **hoy no están conectadas entre sí** — lo que la entrenadora define en un panel no afecta lo que el cliente ve en el otro. Hay que elegir una:

- **(A) Recurrente semanal** (lo que ya arma el panel del entrenador): se guarda el patrón semanal y, para saber si un día específico tiene cupo, se calcula al vuelo (día de la semana de esa fecha → ¿tiene franjas definidas? → ¿alguna ya está tomada por un turno existente?). Un solo lugar de verdad, pero hay que programar esa lógica de "expandir" el patrón a fechas concretas.
- **(B) Por fecha específica** (lo que ya lee la vista de turnos): la entrenadora tendría que ir agregando disponibilidad fecha por fecha, no por patrón semanal — más simple de consultar, pero el panel de disponibilidad actual (que es por día de semana) dejaría de tener sentido tal como está armado y habría que rehacerlo.

**Recomendación:** (A), porque ya es el modelo que arma la UI del entrenador y es el que un entrenador real esperaría usar ("los martes y jueves de 9 a 12"). La Sección 3.2 está armada asumiendo (A).

### 1.3 Biblioteca de ejercicios: el PRD dice "sin CRUD de usuario", el front tiene un formulario completo

`prd.md` RF-03 es tajante: *"No tendrán un CRUD accesible para usuarios [...] La incorporación o modificación de ejercicios será realizada directamente mediante código o base de datos por el desarrollador."* Pero `/app/ejercicios` (entrenador) tiene un botón "+" con formulario completo (nombre, grupo muscular + alta de grupo nuevo, link de video, descripción, dropzone de imagen/gif) que llama a `agregarEjercicio`.

**Hay que decidir:** si el CRUD de ejercicios por parte de la entrenadora queda (parece más útil que la restricción original del PRD) o si se saca del front y vuelve a ser "solo por SQL/migración". Este documento asume que **queda** (Sección 3.3 le da RLS de escritura al entrenador), porque sacar una funcionalidad ya construida sin que lo pidas explícitamente no correspondía.

### 1.4 Registro de entrenamiento: hay dos flujos que se pisan

- En `/app/rutina`, cada card de ejercicio tiene su propio "Registrar este ejercicio" (peso/reps/series/comentario) → hoy vive en `guardarRegistro` del store, por ejercicio.
- Aparte, `/app/rutina/registrar` es una pantalla completa separada ("Registrar entrenamiento") con reps/peso por ejercicio + "¿Cómo te sentiste?" (fácil/normal/difícil) + notas generales — pero **no está conectada a nada**: el botón "Guardar entrenamiento" solo muestra un toast y vuelve atrás, no llama ninguna función del store.

Esto corresponde a dos RF distintos del PRD que terminaron mezclados en la UI: RF-07 ("marcar entrenamiento completado", a nivel de **sesión completa**, con fecha y observaciones → tabla `entrenamientos_registrados`) y RF-08 ("peso utilizado en ejercicios" → tabla `progreso_ejercicio`, a nivel de **cada ejercicio**).

**Hay que decidir:** si querés mantener las dos pantallas (una marca la sesión como hecha, la otra registra peso por ejercicio — son cosas distintas y está bien que sean dos flujos) o si es redundante y conviene unificarlas en una sola experiencia. Este documento asume que se mantienen separadas, mapeando cada una a su tabla correspondiente (Sección 3.1).

### 1.5 Cosas que la UI ya "promete" pero todavía no tienen ninguna pantalla real

- **Prospectos** (RF-10/UC-18): la tabla `prospectos` ya está en `modelo-datos.md`, pero no existe `/app/prospectos` en el front, y la landing pública (`src/app/page.tsx`) tampoco tiene el formulario de contacto que los generaría (UC-02). Falta construir ambos lados antes de que esta tabla tenga sentido.
- **Progreso — registrar, no solo ver**: `/app/progreso` (cliente) hoy es de **solo lectura**: muestra un gráfico de peso corporal y de asistencia, pero ambos salen de arrays fijos en el mock (`clienteDemo.pesoHist`/`asistHist`) — no hay ningún formulario para cargar un peso nuevo. Los dos placeholders de "foto antes/después" tampoco abren ningún selector de archivo. RF-08 pide que el cliente pueda *registrar* peso corporal y fotos, no solo verlos — falta esa UI.
- **Contenido público — CRUD real**: `/app/contenido` (entrenador) deja editar el perfil público (nombre/título/bio, con un botón "Cambiar foto" que no abre selector), pero **testimonios y servicios se muestran fijos, sin poder agregarlos/editarlos/borrarlos**; la galería tiene un botón "+" que solo tira un toast, no sube nada.
- **Duplicar rutina** (UC-14, listado en `casos-de-uso.md`): no hay botón de duplicar en `/app/rutinas`, solo Editar/Asignar/Eliminar.
- **Asignar rutina no persiste nada**: el botón "Confirmar asignación" en `/app/rutinas/[id]/asignar` solo muestra un toast y navega — ni siquiera en el store local se agrega el cliente a `rutina.asignados`.
- **Editar cliente (objetivo/info física/observaciones)**: `ESTRUCTURA.md` (vista 11) describe que la entrenadora completa objetivo/info física/observaciones desde el detalle del cliente, pero la ficha expandible de `ClienteCard` (`/app/clientes`) no tiene ningún campo editable de eso — solo muestra rutina activa, próximas rutinas, pago/deuda/historial y "dar de baja". Ese formulario de edición no está construido.

Ninguno de estos bloquea armar el schema (las tablas ya están pensadas), pero si el objetivo es "backend listo para que el front funcione de punta a punta", **estas pantallas hay que construirlas primero** — el backend no tiene nada que conectar todavía del lado de esas funcionalidades.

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

1. Decidir las 4 discrepancias de la Sección 1 (especialmente 1.1 y 1.2 — afectan el schema).
2. Crear el proyecto en Supabase, aplicar `modelo-datos.md` + los deltas de la Sección 3 como migraciones en `supabase/migrations/`.
3. Configurar Storage (Sección 4) y las políticas de RLS (Sección 3.3).
4. Conectar `src/lib/supabase.ts` (ya existe el cliente, falta usarlo) reemplazando, pantalla por pantalla, el `useOlympus`/mock por queries reales — usar la tabla de la Sección 6 como checklist de avance.
5. Construir las pantallas que faltan por completo (prospectos, contacto en landing, carga de progreso, CRUD de contenido público) antes o en paralelo, porque hoy no hay nada de front para conectar ahí.
