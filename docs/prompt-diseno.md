# Prompt — Olympus Fitness (para Claude Design)

Pegar tal cual. Contiene contexto de producto, dirección de marca, paleta fija, tipografía, estilo visual obligatorio y las 21 vistas a diseñar.

---

## Contexto del producto

Olympus Fitness es una plataforma web para que una entrenadora personal gestione clientes, rutinas, progreso y pagos desde un único lugar, con una landing pública para captar clientes nuevos. Es un MVP de 2 semanas, con un set de funcionalidades deliberadamente simple (sin chat, sin pagos automáticos, sin nutrición, sin app móvil).

**El feature-set es simple a propósito — el enganche del producto es el diseño.** La prioridad es que se sienta premium desde el primer segundo, no la densidad de funciones.

---

## Esencia y dirección de marca

Posicionamiento: **Premium + elegante + moderno**. Referencia de ejecución: **Apple Fitness+ × gimnasio boutique de alta gama** — explícitamente NO "app de gimnasio genérica".

El nombre "Olympus" ya trae su propia simbología — cima, élite, logro, recompensa, transformación — el sistema visual tiene que explotar eso, no quedar neutro:

- **Negro profundo** = base de lujo, fuerza, sofisticación. Es el escenario, no el protagonista.
- **Violeta** = color primario funcional: transformación, evolución, innovación. Deliberadamente **no** saturado al extremo — combinado con oro, un violeta muy brillante lee "casino/gaming/neón" en vez de "lujo moderno". Domina en su tono más oscuro; los tonos claros son solo para hover/glow, con moderación.
- **Oro** = acento de excelencia, logro, cima. Oro premium, nunca amarillo brillante. Se usa con moderación quirúrgica: CTAs, títulos importantes, indicadores de progreso, íconos puntuales — no para todo, porque pierde valor si está en todos lados.
- **Azul**: descartado como color de marca — lee "SaaS corporativo / tech", le resta exclusividad a un negocio de coaching personal de alto nivel. Si hace falta en algún estado del sistema, es un color **funcional secundario**, nunca parte de la identidad.

---

## Paleta (fija — usar estos hex exactos, no reinterpretar)

**Negro — 60%**
- `#050505` — fondo de página
- `#0A0A0A` — cards / paneles
- `#121212` — superficie elevada / hover

**Violeta — 30%**
- `#6D28D9` — dominante: fills grandes, gradientes
- `#7C3AED` — interacción por defecto
- `#9333EA` — hover / glow, uso acotado

**Oro — 10%**
- `#D4AF37` — oro clásico: CTAs, títulos, íconos premium
- `#F59E0B` — ámbar elegante: hover del oro
- `#EAB308` — oro brillante: solo indicadores mínimos (badges, puntos de estado)

**Funcionales — fuera de la identidad de marca**, solo para estados del sistema (pagos, prospectos, alertas). No reemplazar por oro o violeta bajo ninguna circunstancia — el oro nunca debe leerse como "estado del sistema":
- Informativo: `#0284C7`
- Éxito / Pagado: `#059669`
- Alerta / Pendiente: `#DC2626`

---

## Tipografía

**Familia única: Poppins** (geométrica, redondeada, moderna) en todo el sistema. La jerarquía se construye por peso y tamaño, no mezclando familias — la misma lógica que usa Apple con San Francisco.

- 700 / 600 — títulos y momentos hero
- 500 — subtítulos
- 400 — cuerpo de texto
- 600, uppercase, con tracking — labels y captions
- 600, tabular numbers — datos y estadísticas (stats, pesos, series)

---

## Estilo visual (obligatorio, no opcional)

- **Glassmorphism:** paneles y cards con fondo translúcido, blur de fondo (backdrop-filter), borde sutil de 1px en blanco a baja opacidad — flotando sobre el negro profundo.
- **Gradientes:** transiciones violeta→negro y violeta→oro en fondos, halos y CTAs. Evitar planos lisos donde se pueda insinuar profundidad.
- **Animaciones:** micro-interacciones en hover/click, transiciones suaves entre estados, reveals progresivos al hacer scroll. Con propósito — no decorativas por decorar.
- **Profundidad 3D:** capas superpuestas, sombras difusas, glow, parallax sutil — la interfaz tiene que sentirse espacial, no plana.
- Ejecución inspirada en cómo Apple resuelve sombras, curvas, espaciado y jerarquía en sus propios productos (Apple Fitness+, apple.com): con restraint, sin saturar la pantalla.
- Solo **modo oscuro** — no se necesita variante clara.
- Mobile-first: tiene que funcionar en escritorio, tablet y celular.

---

## Estructura: 21 vistas a diseñar

### Zona pública (3)
1. **Landing** (`/`) — inicio, presentación profesional, servicios, testimonios, galería, contacto, en una sola página con scroll por secciones.
2. **Acceso** (`/acceso`) — login y registro unificados con toggle. El registro se ramifica en dos sub-flujos:
   - Cliente: tras crear la cuenta, aparece una card para elegir a su entrenador.
   - Entrenador: tras crear la cuenta, ve una pantalla de "pendiente de aprobación".
3. **Recuperar contraseña** (`/recuperar-password`).

### Panel Cliente (5)
4. **Dashboard** (`/app/inicio`) — resumen: rutina activa, próxima acción.
5. **Mi rutina activa** (`/app/rutina`) — ejercicios con orden, series, reps, descanso, peso sugerido, indicaciones.
6. **Registrar entrenamiento** (`/app/rutina/registrar`) — marcar sesión completada, fecha, observaciones.
7. **Mi progreso** (`/app/progreso`) — peso corporal (historial), fotos de progreso, peso por ejercicio.
8. **Mi perfil** (`/app/perfil`) — datos personales, estado de pago (solo lectura).

### Panel Entrenador (11)
9. **Dashboard** (`/app/inicio`) — clientes activos, pagos pendientes del mes, prospectos nuevos.
10. **Clientes — listado** (`/app/clientes`).
11. **Cliente — detalle** (`/app/clientes/[id]`) — completar objetivo/info física, ver rutina, ver progreso, estado de pago, desactivar.
12. **Biblioteca de ejercicios** (`/app/ejercicios`) — solo consulta.
13. **Rutinas — listado** (`/app/rutinas`) — con acción duplicar.
14. **Rutina — crear/editar** (`/app/rutinas/[id]`) — armado de ejercicios (orden, series, reps, descanso, peso sugerido).
15. **Asignar rutina** (`/app/rutinas/[id]/asignar`) — elegir cliente + fecha de inicio.
16. **Pagos** (`/app/pagos`) — grilla clientes × mes, estado, historial.
17. **Prospectos** (`/app/prospectos`) — listado de contactos desde la landing, cambio de estado.
18. **Contenido público — perfil** (`/app/landing/perfil`) — bio, foto, contacto, redes.
19. **Contenido público — testimonios/galería/servicios** (`/app/landing/contenido`).

### Panel Administrador (2)
20. **Aprobación de entrenadores** (`/admin/aprobaciones`).
21. **Gestión de usuarios** (`/admin/usuarios`) — dar de baja entrenadores/clientes.

---

## Componentes recurrentes a resolver una sola vez (y reutilizar en todas las vistas)

- Tabla con filtros (clientes, rutinas, pagos, prospectos).
- Card de ejercicio: imagen/gif, tag de grupo muscular en oro, series/reps/descanso/peso.
- Pill de estado de pago: ícono + texto, usando los colores funcionales (nunca oro/violeta).
- Stat tiles de dashboard (número grande + label).
- Gráfico simple de progreso (peso corporal en el tiempo).
- Uploader de imágenes (fotos de progreso, galería, testimonios).
- Layout público: header con logo + nav + botón de acceso, footer con contacto/redes.
- Layout autenticado: sidebar o bottom-nav mobile-first, header con usuario + logout.
