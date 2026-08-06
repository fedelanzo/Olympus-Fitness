# Olympus Fitness — Estructura del Frontend (Vistas / Pantallas)

Basado en `docs/prd.md`, `docs/casos-de-uso.md` y `docs/modelo-datos.md`. Define **qué pantallas existen, para quién y qué contienen**, como paso previo a escribir el prompt base para el diseño (Claude/Design) y a construir el front.

Criterio: agrupar vistas por rol, evitando fragmentar en exceso (por ejemplo, "progreso" es una sola vista con secciones, no tres pantallas separadas).

---

## 1. Resumen de cantidades

| Zona | Rol | Cantidad de vistas |
|---|---|---|
| Pública | Visitante | 4 |
| Panel Cliente | Cliente | 5 |
| Panel Entrenador | Entrenador | 11 |
| Panel Administrador | Administrador | 2 |
| **Total** | | **22** |

---

## 2. Zona pública (sin login)

| # | Vista | Ruta sugerida | Contenido / secciones | RF / UC |
|---|---|---|---|---|
| 1 | Landing | `/` | Inicio, presentación profesional, servicios, testimonios, galería, contacto (una sola página, scroll por secciones) | RF-09, UC-01, UC-02 |
| 2 | Login | `/login` | Email + contraseña | RF-01, UC-04 |
| 3 | Registro | `/registro` | Alta de cuenta como cliente (el rol entrenador no se autorregistra libre, ver §5) | RF-01, UC-03 |
| 4 | Recuperar contraseña | `/recuperar-password` | Envío de link de recuperación | RF-01, UC-05 |

---

## 3. Panel Cliente (rol `cliente`)

| # | Vista | Ruta sugerida | Contenido | RF / UC |
|---|---|---|---|---|
| 5 | Dashboard | `/app/inicio` | Resumen: rutina activa (nombre), próxima acción, estado de vinculación con la entrenadora | — |
| 6 | Mi rutina activa | `/app/rutina` | Ejercicios asignados con orden, series, reps, descanso, peso sugerido, indicaciones del entrenador | RF-06, UC-06 |
| 7 | Registrar entrenamiento | `/app/rutina/registrar` | Marcar sesión como completada, fecha, observaciones | RF-07, UC-07 |
| 8 | Mi progreso | `/app/progreso` | Secciones: peso corporal (historial), fotos de progreso (subir/ver), peso utilizado por ejercicio (historial) | RF-08, UC-08 |
| 9 | Mi perfil | `/app/perfil` | Datos personales editables (teléfono, email), estado de pago (solo lectura) | RF-02 (lectura), RF-11 (lectura) |

---

## 4. Panel Entrenador (rol `entrenador`)

| # | Vista | Ruta sugerida | Contenido | RF / UC |
|---|---|---|---|---|
| 10 | Dashboard | `/app/inicio` | Resumen: clientes activos, pagos pendientes del mes, prospectos nuevos | — |
| 11 | Clientes — listado | `/app/clientes` | Tabla de clientes (vinculados y pendientes de vincular), filtro por estado | RF-02 |
| 12 | Cliente — detalle | `/app/clientes/[id]` | Vincular/editar datos (objetivo, info física, observaciones), ver rutina asignada, ver progreso, cambiar estado de pago, desactivar | RF-02, RF-05, RF-08, RF-11, UC-09, UC-17, UC-20 |
| 13 | Biblioteca de ejercicios | `/app/ejercicios` | Consulta (sin CRUD) de ejercicios disponibles para armar rutinas | RF-03, UC-10 |
| 14 | Rutinas — listado | `/app/rutinas` | Tabla de rutinas propias, acción duplicar | RF-04 |
| 15 | Rutina — crear/editar | `/app/rutinas/[id]` | Armado de ejercicios: orden, series, reps, descanso, peso sugerido, observaciones | RF-04, UC-11, UC-12, UC-13, UC-14 |
| 16 | Asignar rutina | `/app/rutinas/[id]/asignar` | Elegir cliente + fecha de inicio | RF-05, UC-15, UC-16 |
| 17 | Pagos | `/app/pagos` | Grilla clientes × mes con estado (pagado/pendiente), historial | RF-11, UC-20 |
| 18 | Prospectos | `/app/prospectos` | Listado de contactos desde la landing, cambio de estado | RF-10, UC-18 |
| 19 | Contenido público — perfil | `/app/landing/perfil` | Bio, foto, contacto, redes | RF-09, UC-19 |
| 20 | Contenido público — testimonios/galería/servicios | `/app/landing/contenido` | CRUD de testimonios, galería y servicios mostrados en la landing | RF-09, UC-19 |

---

## 5. Panel Administrador (rol `administrador`)

| # | Vista | Ruta sugerida | Contenido | RF / UC |
|---|---|---|---|---|
| 21 | Aprobación de entrenadores | `/admin/aprobaciones` | Listado de entrenadores pendientes, aprobar | RF-01, UC-21 |
| 22 | Gestión de usuarios | `/admin/usuarios` | Listado de entrenadores y clientes, dar de baja (soft delete) | UC-22, UC-23 |

> Nota: el registro de un entrenador no pasa por `/registro` (esa es solo para clientes, según §2). Falta definir: ¿el admin crea al entrenador directamente, o existe un `/registro-entrenador` separado que queda en estado pendiente? — a resolver antes de armar el prompt de diseño de esas 2 pantallas.

---

## 6. Layouts compartidos

- **Layout público:** header con logo + nav (secciones de la landing) + login, footer con contacto/redes.
- **Layout autenticado:** sidebar o bottom-nav (mobile-first, según RNF-03) con las vistas del rol correspondiente, header con nombre de usuario + logout.
- **Componentes transversales:** tabla con filtros (clientes, rutinas, pagos, prospectos), formulario de ejercicio-dentro-de-rutina (reutilizado en vista 15), tarjeta de estado de pago, uploader de imágenes (fotos de progreso, galería, testimonios) contra Supabase Storage.

---

## 7. Próximo paso

Con esta estructura confirmada, se arma el **prompt base para diseño** (paleta, tipografía, tono visual del rubro fitness, y esta lista de 22 vistas como input) para generar el sistema de diseño y recién ahí construir el front en Next.js.
