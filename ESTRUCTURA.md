# Olympus Fitness — Estructura del Frontend (Vistas / Pantallas)

Basado en `docs/prd.md`, `docs/casos-de-uso.md` y `docs/modelo-datos.md`. Define **qué pantallas existen, para quién y qué contienen**, como paso previo a escribir el prompt base para el diseño (Claude/Design) y a construir el front.

Criterio: agrupar vistas por rol, evitando fragmentar en exceso (por ejemplo, "progreso" es una sola vista con secciones, no tres pantallas separadas).

---

## 1. Resumen de cantidades

| Zona | Rol | Cantidad de vistas |
|---|---|---|
| Pública | Visitante | 3 |
| Panel Cliente | Cliente | 5 |
| Panel Entrenador | Entrenador | 11 |
| Panel Administrador | Administrador | 2 |
| **Total** | | **21** |

---

## 2. Zona pública (sin login)

| # | Vista | Ruta sugerida | Contenido / secciones | RF / UC |
|---|---|---|---|---|
| 1 | Landing | `/` | Inicio, presentación profesional, servicios, testimonios, galería, contacto (una sola página, scroll por secciones) | RF-09, UC-01, UC-02 |
| 2 | Acceso (login / crear cuenta) | `/acceso` | Un mismo formulario con toggle "Iniciar sesión" / "Crear cuenta". El alta pide elegir rol (cliente / entrenador) y dispara uno de los sub-flujos de abajo | RF-01, UC-03, UC-04 |
| 3 | Recuperar contraseña | `/recuperar-password` | Envío de link de recuperación | RF-01, UC-05 |

### 2.1 Sub-flujo — alta de cliente

1. Elige "Soy cliente", completa email + contraseña → se crea `perfiles` (rol=cliente).
2. Aparece una **card para elegir a su entrenador** (en el MVP hay una sola card, pero el flujo ya soporta más de una a futuro).
3. Al elegir, se crea `clientes` con `entrenador_id` ya definido (no queda en null).
4. Entra directo a su panel (`/app/inicio`). `objetivo` / `info_fisica` / `observaciones` quedan vacíos hasta que la entrenadora los complete desde la vista 11 (Cliente — detalle).

### 2.2 Sub-flujo — alta de entrenador

1. Elige "Soy entrenador/a", completa email + contraseña → se crea `perfiles` (rol=entrenador, `aprobado = false`).
2. Ve una pantalla de "cuenta creada, pendiente de aprobación" — no entra al panel.
3. La cuenta queda listada en la vista 20 (Aprobación de entrenadores) para que el administrador la apruebe.
4. Una vez `aprobado = true`, puede loguearse normalmente y acceder a su panel.

---

## 3. Panel Cliente (rol `cliente`)

| # | Vista | Ruta sugerida | Contenido | RF / UC |
|---|---|---|---|---|
| 4 | Dashboard | `/app/inicio` | Resumen: rutina activa (nombre), próxima acción | — |
| 5 | Mi rutina activa | `/app/rutina` | Ejercicios asignados con orden, series, reps, descanso, peso sugerido, indicaciones del entrenador | RF-06, UC-06 |
| 6 | Registrar entrenamiento | `/app/rutina/registrar` | Marcar sesión como completada, fecha, observaciones | RF-07, UC-07 |
| 7 | Mi progreso | `/app/progreso` | Secciones: peso corporal (historial), fotos de progreso (subir/ver), peso utilizado por ejercicio (historial) | RF-08, UC-08 |
| 8 | Mi perfil | `/app/perfil` | Datos personales editables (teléfono, email), estado de pago (solo lectura) | RF-02 (lectura), RF-11 (lectura) |

---

## 4. Panel Entrenador (rol `entrenador`)

| # | Vista | Ruta sugerida | Contenido | RF / UC |
|---|---|---|---|---|
| 9 | Dashboard | `/app/inicio` | Resumen: clientes activos, pagos pendientes del mes, prospectos nuevos | — |
| 10 | Clientes — listado | `/app/clientes` | Tabla de clientes, filtro por estado | RF-02 |
| 11 | Cliente — detalle | `/app/clientes/[id]` | Completar/editar objetivo, info física, observaciones; ver rutina asignada; ver progreso; cambiar estado de pago; desactivar | RF-02, RF-05, RF-08, RF-11, UC-09, UC-17, UC-20 |
| 12 | Biblioteca de ejercicios | `/app/ejercicios` | Consulta (sin CRUD) de ejercicios disponibles para armar rutinas | RF-03, UC-10 |
| 13 | Rutinas — listado | `/app/rutinas` | Tabla de rutinas propias, acción duplicar | RF-04 |
| 14 | Rutina — crear/editar | `/app/rutinas/[id]` | Armado de ejercicios: orden, series, reps, descanso, peso sugerido, observaciones | RF-04, UC-11, UC-12, UC-13, UC-14 |
| 15 | Asignar rutina | `/app/rutinas/[id]/asignar` | Elegir cliente + fecha de inicio | RF-05, UC-15, UC-16 |
| 16 | Pagos | `/app/pagos` | Grilla clientes × mes con estado (pagado/pendiente), historial | RF-11, UC-20 |
| 17 | Prospectos | `/app/prospectos` | Listado de contactos desde la landing, cambio de estado | RF-10, UC-18 |
| 18 | Contenido público — perfil | `/app/landing/perfil` | Bio, foto, contacto, redes | RF-09, UC-19 |
| 19 | Contenido público — testimonios/galería/servicios | `/app/landing/contenido` | CRUD de testimonios, galería y servicios mostrados en la landing | RF-09, UC-19 |

---

## 5. Panel Administrador (rol `administrador`)

| # | Vista | Ruta sugerida | Contenido | RF / UC |
|---|---|---|---|---|
| 20 | Aprobación de entrenadores | `/admin/aprobaciones` | Listado de entrenadores con `aprobado = false` (generados por el sub-flujo 2.2), botón aprobar | RF-01, UC-21 |
| 21 | Gestión de usuarios | `/admin/usuarios` | Listado de entrenadores y clientes, dar de baja (soft delete) | UC-22, UC-23 |

---

## 6. Layouts compartidos

- **Layout público:** header con logo + nav (secciones de la landing) + botón "Acceso", footer con contacto/redes.
- **Vista "Acceso" (`/acceso`):** toggle login/crear cuenta, selector de rol solo visible en "crear cuenta", y las 2 pantallas de sub-flujo (card de elegir entrenador / mensaje de pendiente de aprobación) como pasos dentro de la misma vista, no rutas nuevas.
- **Layout autenticado:** sidebar o bottom-nav (mobile-first, según RNF-03) con las vistas del rol correspondiente, header con nombre de usuario + logout.
- **Componentes transversales:** tabla con filtros (clientes, rutinas, pagos, prospectos), formulario de ejercicio-dentro-de-rutina (reutilizado en vista 14), tarjeta de estado de pago, uploader de imágenes (fotos de progreso, galería, testimonios) contra Supabase Storage, card de selección de entrenador (sub-flujo 2.1).

---

## 7. Próximo paso

Con esta estructura confirmada, se arma el **prompt base para diseño** (paleta, tipografía, tono visual del rubro fitness, y esta lista de 21 vistas como input) para generar el sistema de diseño y recién ahí construir el front en Next.js.
