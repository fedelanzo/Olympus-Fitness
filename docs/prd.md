# Olympus Fitness – Documento Base de Requisitos (MVP)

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

---

# 3. Alcance del MVP

El MVP incluirá:

- Landing pública.
- Registro e inicio de sesión.
- Gestión de usuarios.
- Gestión de clientes.
- Biblioteca de ejercicios.
- Creación y asignación de rutinas.
- Seguimiento básico del progreso.
- Registro manual de pagos.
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

---

## 4.3 Entrenador

Usuario principal del sistema.

Puede:

- Gestionar clientes.
- Crear rutinas.
- Asignar rutinas.
- Consultar progreso.
- Gestionar prospectos.
- Actualizar contenido público.
- Registrar estados de pago.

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

Los ejercicios serán considerados datos maestros del sistema.

No tendrán un CRUD accesible para usuarios.

La incorporación o modificación de ejercicios será realizada directamente mediante código o base de datos por el desarrollador.

Motivo:

- Evitar complejidad innecesaria.
- Mantener control sobre contenido multimedia.
- Reducir errores de carga.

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

# 6. Funcionalidades fuera del alcance del MVP

No serán implementadas:

- Chat interno.
- Agenda de turnos.
- Reservas online.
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
