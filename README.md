# Olympus Fitness — Frontend

Frontend en Next.js (App Router) del diseño de `Front Design/Olympus Fitness web/design_handoff_olympus_fitness`.

## Correr el proyecto

```bash
npm run dev
```

Abrir http://localhost:3000.

En `/acceso` hay tres botones de **modo demo** (Cliente / Entrenadora / Admin) que fijan el rol y entran al panel correspondiente. El rol queda guardado en `localStorage` (`olympus:rol`).

## Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind v4 para layout/espaciado + tokens y recetas glass en `src/app/globals.css`
- Poppins vía `next/font/google`
- Supabase SDK ya instalado (`src/lib/supabase.ts`), todavía sin conectar

## Rutas

| Ruta | Rol | Vista |
|---|---|---|
| `/` | público | Landing |
| `/acceso` | público | Login / crear cuenta (incluye subflujos de alta) |
| `/recuperar-password` | público | Recuperar contraseña |
| `/app/inicio` | cliente | Hub "Tu progreso" |
| `/app/rutina` | cliente | Rutina activa + registro por ejercicio |
| `/app/rutina/registrar` | cliente | Registrar el entrenamiento completo |
| `/app/turnos` | cliente | Calendario de turnos + reserva |
| `/app/progreso` | cliente | Peso, asistencia y fotos |
| `/app/perfil` | cliente | Datos personales y estado de pago |
| `/app/inicio` | entrenador | Panel con stats y donuts |
| `/app/clientes` | entrenador | Cards expandibles con estado por color |
| `/app/rutinas` | entrenador | Listado de rutinas |
| `/app/rutinas/[id]` | entrenador | Editor por secciones (`nueva` para crear) |
| `/app/rutinas/[id]/asignar` | entrenador | Asignación con vigencia |
| `/app/ejercicios` | entrenador | Biblioteca + alta de ejercicio |
| `/app/pagos` | entrenador | Pendientes / cobrados + imputar pago |
| `/app/calendario` | entrenador | Mensual/semanal/diario + disponibilidad |
| `/app/contenido` | entrenador | Perfil público, testimonios y servicios |
| `/admin/aprobaciones` | admin | Solicitudes de entrenadores |
| `/admin/usuarios` | admin | Entrenadores y clientes |

## Estructura

```
src/
  app/            rutas (App Router)
  components/
    brand/        logo
    cliente/      cards de ejercicio del cliente
    entrenador/   card de cliente, panel de disponibilidad
    nav/          bottom navs por rol
    paneles/      home del cliente y panel de la entrenadora
    ui/           primitivas glass, iconos, toast
  lib/            datos mock, helpers de fecha y de pagos
  store/          contexto de estado (mock, listo para reemplazar por Supabase)
```

## Assets de marca

- `public/brand/olympus-logo.png` — **logo institucional** (emblema circular dorado). Se usa en el header y el hero de la landing, en `/acceso`, en el footer y en el header del panel admin, y como favicon (`src/app/icon.png`). Fondo transparente, 496×496, ya limpio de las guías de la exportación original.
- `public/brand/progreso/etapa-1..6.png` — las seis etapas del guerrero de la **mecánica de avance** del hub del cliente (`/app/inicio`). Son archivos generados: los originales viven en `assets-fuente/progreso/` y se convierten a oro sobre transparente con `node scripts/convertir-etapas.js`.

## Estado de los datos

Todo corre con los datos semilla del prototipo (`src/lib/data.ts`) sobre un contexto de React (`src/store/olympus-store.tsx`). Las acciones (marcar pago, dar de baja, guardar rutina, aprobar entrenador, etc.) mutan ese estado en memoria. Para conectar Supabase alcanza con reemplazar la implementación del store manteniendo su API.

La fecha "de hoy" está fijada en `DEMO_TODAY` (2026-08-06) para que los estados de diseño (atrasado / próximo a vencer / registrado) se vean como en el prototipo.
