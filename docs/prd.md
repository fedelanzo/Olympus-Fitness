# Olympus Fitness – Documento Base de Requisitos (MVP)

> **Actualizado 2026-08-10** a partir del front ya construido (no al revés): el front definió qué ofrece Olympus Fitness y este documento se actualizó para reflejarlo, en vez de mantener restricciones que el producto real ya superó. Cambios de esta revisión: se suma la gestión de turnos (RF-12, antes marcada fuera de alcance) y se revierte la restricción de "sin CRUD" de la biblioteca de ejercicios (RF-03). El detalle de qué está construido, mockeado o pendiente (y si el pendiente es de front o de back) vive en `docs/backend-supabase.md` — este documento define **qué** tiene que existir, ese otro rastrea **qué tan hecho está**.

## 1. Información General

**Nombre del proyecto:** Olympus Fitness

**Tipo de sistema:** Plataforma web para gestión de entrenamientos personales.

**Objetivo:**
Desarrollar una aplicación web que permita a una entrenadora personal administrar clientes, rutinas y seguimiento de entrenamientos desde un único sistema, complementando la solución con una landing pública para captación de nuevos clientes.

El sistema estará diseñado inicialmente para una entrenadora independiente, priorizando simplicidad, velocidad de desarrollo y facilidad de mantenimiento.

---

# 2. Objetivo del Proyecto

Actualmente la gestión de un entrenador personal suele dividirse entre múltiples herramientas como WhatsApp, planillas y documentos.

Olympus Fitness busca centralizar:

- Gestión de clientes.
- Gestión de rutinas.
- Seguimiento de entrenamientos.
- Registro básico de progreso.
- Control manual del estado de pagos.
- Captación de nuevos clientes mediante una página pública.
- Gestión de turnos: disponibilidad semanal de la entrenadora y reserva/cancelación por parte del cliente.

---

# 3. Alcance del MVP

El MVP incluirá:

- Landing pública.
- Registro e inicio de sesión.
- Gestión de usuarios.
- Gestión de clientes.
- Biblioteca de ejercicios, con alta editable por la entrenadora.
- Creación y asignación de rutinas.
- Seguimiento básico del progreso.
- Registro manual de pagos.
- Gestión de turnos (disponibilidad y reserva).
- Panel de entrenador.
- Panel de cliente.

---

# 4. Actores del Sistema

## 4.1 Visitante

Usuario sin cuenta que accede a la página pública.

Puede:

- Visualizar información de la entrenadora.
- Consultar servicios.
- Ver testimonios.
- Completar formulario de contacto.

---

## 4.2 Cliente

Persona que recibe entrenamiento personalizado.

Puede:

- Registrarse.
- Iniciar sesión.
- Consultar su rutina activa.
- Registrar entrenamientos realizados.
- Registrar pesos utilizados.
- Registrar progreso personal.
- Reservar y cancelar turnos con la entrenadora, según su disponibilidad publicada.

---

## 4.3 Entrenador

Usuario principal del sistema.

Puede:

- Gestionar clientes.
- Gestionar la biblioteca de ejercicios (alta, edición).
- Crear rutinas.
- Asignar rutinas.
- Consultar progreso.
- Gestionar prospectos.
- Actualizar contenido público.
- Registrar estados de pago.
- Definir su disponibilidad semanal para turnos.

---

## 4.4 Administrador del sistema

Responsable únicamente de la administración técnica.

Puede:

- Aprobar entrenadores.
- Dar de baja entrenadores mediante Soft Delete.
- Dar de baja clientes mediante Soft Delete.

No administra información operativa del entrenador.

---

# 5. Requisitos Funcionales

---

# RF-01 Gestión de usuarios

El sistema deberá permitir:

- Registro de clientes.
- Registro de entrenadores.
- Inicio de sesión.
- Recuperación de contraseña.
- Gestión de roles.
- Autorización de entrenadores mediante administrador.

Roles disponibles:

- Administrador.
- Entrenador.
- Cliente.

---

# RF-02 Gestión de clientes

El entrenador podrá administrar la información de sus clientes.

Cada cliente contará con:

- Nombre.
- Apellido.
- Email.
- Teléfono.
- Objetivo.
- Información física relevante.
- Observaciones.
- Estado de actividad.
- Estado manual de pago.

Operaciones disponibles:

- Crear cliente.
- Editar cliente.
- Desactivar cliente.

---

# RF-03 Biblioteca de ejercicios

El sistema contará con una biblioteca reutilizable de ejercicios.

Cada ejercicio contendrá:

- Nombre.
- Grupo muscular.
- Descripción.
- Instrucciones.
- Imagen.
- GIF o animación.
- Video mediante URL.
- Observaciones técnicas.

## Decisión de diseño

La entrenadora podrá dar de alta nuevos ejercicios desde su propio panel (nombre, grupo muscular, descripción, link de video, imagen/GIF), incluyendo la creación de grupos musculares nuevos si el ejercicio no encaja en los existentes.

No hay CRUD de ejercicios para el rol cliente — solo lectura de la biblioteca.

> Decisión revertida el 2026-08-10: la versión anterior de este documento restringía el alta de ejercicios a código/SQL directo. Se revirtió porque el front ya ofrece este flujo de forma completa (formulario de alta en `/app/ejercicios`) y quitarle la funcionalidad a la entrenadora no aportaba nada — la razón original (evitar complejidad, controlar contenido multimedia) se resuelve igual con la validación normal de un formulario.

---

# RF-04 Gestión de rutinas

El entrenador podrá:

- Crear rutinas.
- Editar rutinas.
- Eliminar rutinas.
- Duplicar rutinas.
- Asignar rutinas a clientes.

Cada rutina estará formada por ejercicios.

Cada ejercicio dentro de una rutina podrá definir:

- Orden.
- Series.
- Repeticiones.
- Descanso.
- Peso sugerido.
- Observaciones.

---

# RF-05 Programación y actualización de rutinas

El entrenador podrá definir una fecha de inicio para una rutina asignada.

Cuando llegue la fecha configurada:

- La nueva rutina pasará a ser la rutina activa del cliente.
- La rutina anterior dejará de estar activa.

## Decisiones de diseño

- Cada cliente tendrá únicamente una rutina activa.
- El sistema almacenará en la base de datos todas las asignaciones históricas de rutinas.
- El historial de rutinas no será mostrado en las vistas del MVP.
- La visualización del historial queda reservada para una futura versión del sistema.
- La información histórica se conservará para permitir futuras funcionalidades de análisis y seguimiento.

---

# RF-06 Visualización de rutina

El cliente podrá consultar:

- Rutina activa.
- Ejercicios asignados.
- Series.
- Repeticiones.
- Descanso.
- Indicaciones del entrenador.

El cliente solamente podrá acceder a información asociada a su cuenta.

---

# RF-07 Registro de entrenamientos

El cliente podrá:

- Marcar un entrenamiento como completado.
- Registrar fecha de realización.
- Agregar observaciones.

---

# RF-08 Seguimiento del progreso

El cliente podrá registrar:

- Peso corporal.
- Peso utilizado en ejercicios.
- Observaciones.
- Fotografías de progreso.

El entrenador podrá consultar esta información.

---

# RF-09 Landing pública

El sistema contará con una página pública que incluirá:

- Inicio.
- Presentación profesional.
- Servicios.
- Testimonios.
- Galería.
- Información de contacto.

---

# RF-10 Gestión de prospectos

Los formularios enviados desde la landing serán almacenados.

El entrenador podrá consultar:

- Nombre.
- Contacto.
- Mensaje.
- Fecha de consulta.
- Estado del prospecto.

---

# RF-11 Gestión manual de pagos

El sistema permitirá registrar manualmente el estado económico de cada cliente.

Estados disponibles:

- Pagado.
- Pendiente.

No se implementarán:

- Pagos automáticos.
- Mercado Pago.
- Stripe.
- Facturación.

---

# RF-12 Gestión de turnos

> Agregado 2026-08-10. Este RF no existía en la versión original del PRD (que marcaba la agenda de turnos como fuera de alcance) — se incorpora porque el front ya lo construyó como parte del panel Cliente/Entrenador.

El sistema permitirá coordinar turnos entre la entrenadora y sus clientes, sin reemplazar el uso de rutinas — un turno no implica una rutina ni un pago, es solo una franja horaria acordada.

La entrenadora podrá:

- Definir su disponibilidad semanal recurrente (día de la semana + franjas de media hora).
- Editar o eliminar días/franjas ya definidos.

El cliente podrá:

- Ver, en un calendario mensual, qué días tienen franjas disponibles según la disponibilidad semanal de su entrenadora.
- Reservar una franja disponible para una fecha concreta.
- Cancelar un turno ya reservado.

Reglas de negocio:

- Una franja reservada por un cliente deja de estar disponible para los demás en esa fecha y horario exactos.
- Un cliente tiene como máximo un turno confirmado por franja (no se permite doble reserva del mismo horario).

No se implementarán (por ahora):

- Notificaciones o recordatorios de turno.
- Turnos recurrentes automáticos (cada reserva es puntual, una fecha a la vez).
- Turnos grupales.

---

# 6. Funcionalidades fuera del alcance del MVP

No serán implementadas:

- Chat interno.
- Notificaciones push.
- Recordatorios automáticos.
- Pagos electrónicos.
- Mercado Pago.
- Facturación electrónica.
- Nutrición.
- Inteligencia artificial.
- Gamificación.
- Wearables.
- Multi idioma.
- Marca blanca.
- Aplicación móvil.

---

# 7. Requisitos No Funcionales

## RNF-01 Seguridad

El sistema deberá:

- Utilizar autenticación segura.
- Implementar control de acceso mediante roles.
- Aplicar Row Level Security en Supabase.
- Proteger información privada de clientes.

---

## RNF-02 Usabilidad

La interfaz deberá:

- Ser simple.
- Ser intuitiva.
- Tener baja curva de aprendizaje.
- Adaptarse a usuarios no técnicos.

---

## RNF-03 Compatibilidad

El sistema deberá funcionar correctamente en:

- Escritorio.
- Tablets.
- Dispositivos móviles.

---

## RNF-04 Arquitectura

Tecnologías previstas:

Frontend:

- Next.js / React.
- Tailwind CSS.

Backend:

- Supabase.
- PostgreSQL.
- Supabase Auth.
- Supabase Storage.

Deploy:

- Vercel.

---

## RNF-05 Mantenibilidad

El sistema deberá:

- Tener estructura modular.
- Mantener separación entre datos, lógica y presentación.
- Permitir agregar funcionalidades futuras.

---

# 8. Restricciones del Proyecto

- Tiempo máximo de desarrollo: 2 semanas.
- Una entrenadora principal.
- Sin integraciones externas complejas.
- Sin sistema de cobros.
- Sin automatización financiera.
- Prioridad absoluta: tener una solución funcional publicada.

---

# 9. Estado de implementación (2026-08-10)

El front (`src/`) ya cubre la mayoría de estos RF, pero algunas partes quedaron sin conectar — ni siquiera al estado local de la app, mucho menos a Supabase. Se deja anotado acá, clasificado por dónde corresponde resolverlo, para no perder de vista qué falta y en qué capa:

| RF | Qué falta | Dónde corresponde |
|---|---|---|
| RF-04 (rutinas) | "Duplicar rutina" no tiene botón en `/app/rutinas`. | **Front** (agregar acción + lógica de copia). |
| RF-04 / RF-05 (asignar rutina) | "Confirmar asignación" no persiste nada, ni siquiera en el mock — es un toast que navega y listo. | **Front** primero (que al menos actualice el store local), **back** después (`asignaciones_rutina`). |
| RF-07 (registro de entrenamiento) | La pantalla `/app/rutina/registrar` (registro de sesión completa) no llama ninguna función — solo el registro por-ejercicio dentro de `/app/rutina` está conectado al store local. | **Front** (cablear el botón "Guardar entrenamiento" al store), **back** después (`entrenamientos_registrados`). |
| RF-08 (progreso) | `/app/progreso` es de solo lectura: no hay forma de cargar un peso corporal nuevo ni subir fotos, pese a que el RF pide poder registrarlos. | **Front** (falta el formulario de carga completo), **back** después (`progreso_corporal`, `progreso_fotos` + Storage). |
| RF-09 (contenido público) | Perfil público sí es editable; testimonios, servicios y galería son de solo lectura o placeholders sin función. | **Front** (agregar CRUD para las tres secciones), **back** después. |
| RF-10 (prospectos) | No existe ni el formulario de contacto en la landing pública, ni la pantalla de gestión de prospectos del entrenador. | **Front** (construir ambas pantallas desde cero) — la tabla `prospectos` ya está modelada en `docs/modelo-datos.md`, el back está listo esperando que exista el front. |
| RF-02 (clientes) | La ficha de cliente no tiene forma de editar objetivo/info física/observaciones, solo de verlos. | **Front** (agregar el formulario de edición en la ficha de `ClienteCard`). |
| RF-01 / Auth | Login, registro, recuperar contraseña y cambiar contraseña son formularios que no llaman a Supabase — solo los botones de "modo demo" funcionan. | **Back** (cablear `src/lib/supabase.ts`, que ya existe pero no se usa en ningún form real). |

Detalle técnico de cada tabla/columna/RLS involucrada: `docs/backend-supabase.md`.
