# Handoff: Olympus Fitness — Trainer/Client Coaching App

## Overview
Olympus Fitness is a fitness-coaching platform with three roles: **Admin** (approves trainers, oversees the platform), **Entrenador/Trainer** (manages clients, routines, payments, calendar/availability), and **Cliente/Client** (views assigned routine, logs workouts, books turnos/appointments, tracks progress). This package covers the full app as prototyped.

## About the Design Files
The bundled file (`Olympus.dc.html`) is a **design reference built in HTML** — a high-fidelity interactive prototype showing intended look, layout, and behavior. It is **not production code to copy directly**. The task is to **recreate this design in the target codebase's existing environment** (React Native, Swift/Kotlin native, or whatever stack the app already uses) using that codebase's established component patterns, navigation, and state management — or, if no environment exists yet, choose the most appropriate framework and implement the designs there.

## Fidelity
**High-fidelity (hifi).** Colors, typography, spacing, glassmorphism effects, and interactions are final/intentional — recreate pixel-close using the target codebase's own component library where possible.

## Visual Language (apply everywhere)
- **Style**: Dark theme, glassmorphism — every card/panel/button is a translucent frosted-glass surface with blur, subtle border, soft shadow, and a light inset highlight (fake 3D bevel).
- **Base background**: near-black `#0A0A0A`, with soft radial violet glow blobs (`rgba(109,40,217,0.3)`, blurred) in screen corners on hub screens.
- **Glass surface recipe** (reused everywhere — this IS `glassBg`/`glassBlur`/`glassBorder`/`glassShadow` in the source):
  - `background: linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))` (or similar low-opacity white gradient)
  - `backdrop-filter: blur(16-34px) saturate(1.3-1.8)`
  - `border: 1px solid rgba(255,255,255,0.1-0.28)`
  - `box-shadow`: outer soft dark shadow + `inset 0 1-1.5px 0 rgba(255,255,255,0.3-0.5)` top highlight (sometimes also `inset 0 -8/-10px 16-20px rgba(0,0,0,0.15)` for bottom shading = 3D bevel)
  - `border-radius`: 14-22px on cards, 100px (pill) on buttons/badges
- **Accent colors**:
  - Gold `#D4AF37` — primary accent, CTAs, active nav state, highlighted values
  - Violet `#9333EA` / `#6D28D9` — secondary accent, avatars, glow blobs, section tags
  - Green `#059669` / `#10B981` (vivid `#22e58a` for the progress bar fill) — success/paid/completed states
  - Red `#DC2626` / `#F87171` — destructive/pending/overdue states
  - Orange — "próximo a vencer" (payment due soon) warning state
- **Typography**: `'Poppins', sans-serif` throughout. Headings 19-32px/weight 700-800. Body 12-14px. Labels 10-11px uppercase, letter-spacing, `rgba(255,255,255,0.45)`.
- **Buttons (primary CTA)**: pill-shaped, glass, gold-tinted text/border (`iosGlassBg`/`iosGlassText`/`iosGlassBorder`/`iosGlassShadow` in source) — look like iOS frosted glass buttons.
- **Bottom nav**: fixed bottom bar, `backdrop-filter: blur(24px)`, icons + label, active = gold, inactive = `rgba(255,255,255,0.4)`. Client nav bar background is a horizontal gradient black→violet→black. Trainer nav has 5 icons (Panel, Clientes, Rutinas, Pagos, Calendario); client nav has 3 (Rutina, Home, Turnos), Home centered.

## Screens / Views
All screens live in one file, toggled via a `view` state string. Key screens:

### Auth & Onboarding
- **Landing**: logo + tagline centered, CTA to login/register.
- **Acceso (login)**: email/password glass inputs, "Modo demo" quick-role buttons.
- **Registro**: role picker (cliente/entrenador) → cliente picks a trainer → account form. Trainer registration ends in a "pendiente de aprobación" screen.

### Admin
- **Aprobación**: list of pending trainer applications to approve/reject.
- **Usuarios**: entrenadores section + clientes section below; each client row shows which trainer they belong to.

### Entrenador (Trainer)
- **Dashboard**: greeting header, 2x2 glass stat grid (clientes activos, cobrado, pendiente, calendario teaser), two donut-ring charts (rutinas completadas vs vigentes; alumnos pagados vs total) built as glass rings with a black center hole showing the fraction.
- **Clientes**: small vertical rectangular cards (initials avatar + name), colored **shadow only** (not badge text) signals state — green shadow = workout logged, red = routine expiring <3 days & not done, orange = payment due soon, normal = ok. Tapping a card expands it in place to show: active routine, upcoming routines, payment status + "ver historial" (opens payment history modal), routine detail (exercise names + prescribed sets/reps/weight, then logged sets/weight/reps/comments). Top-right of expanded card: red "dar de baja" button. Cards are ~10% larger than the original card-grid size, generous gap between them.
- **Rutinas (list)**: card per routine with Editar / Asignar / small red Eliminar buttons; bottom split button (diagonal divider) — violet-shadowed "Biblioteca de ejercicios" + gold-shadowed "Agregar rutina".
- **Rutinas Editor**: no "nivel" field. Starts empty with one big glass "+" card (pure frosted glass, no color tint, strong 3D bevel) to add a muscle-group **section**. Adding a section opens a group picker (chips); on pick, a carousel of that group's exercises auto-opens for selection (toggle-select, green when selected). Each section header: group name + small "+" (reopen carousel) on the left, red "✕" delete on the right. Selected exercises get inline fields: series / reps / peso, an intensidad select, and a comentario textarea. An empty "+" section always remains at the bottom for adding more.
- **Rutinas Asignar**: client rows now use a small glass circle toggle (green when tapped) instead of a checkbox. Tapping opens a centered glass modal: vigencia by date-range OR by day-count (toggle chips), plus a "+ Asignar a varios con esta vigencia" button that reveals a client checklist for bulk-assign with the same vigencia; otherwise it's one-to-one.
- **Biblioteca de ejercicios**: "Nuevo ejercicio" form = nombre, Grupo dropdown (+ "Agregar grupo" inline add), link del ejercicio (video), descripción, image/gif upload dropzone. No series/reps/peso here (those live in the routine editor, per-assignment). Cards show name + description + gold grupo tag.
- **Pagos**: two big vertical sections — "Pendientes" (violet "Atrasado" tag if past due date, orange "Próximo a vencer" if <7 days) and "Pagados" for the current month. Bottom-center orange "Imputar pago" button opens a bottom-up slider form: monto, medio de pago, fecha de pago, próxima fecha de vencimiento (manual date or "fijo todos los meses" toggle).
- **Calendario**: mensual/semanal/diario view toggle + per-client filter chips. Top-left gold glass "Definir disponibilidad" button opens a horizontal glass panel: pick a weekday (chip), carousel of half-hour slot chips (00:00–23:30) to toggle availability, delete-day "✕", green "Guardar disponibilidad" button bottom-right. Saved availability shows as a violet dot/border on month cells, a violet dot on week rows, and a violet banner on the day view.

### Cliente (Client)
- **Dashboard/Home hub, Rutina, Registrar, Progreso, Perfil**: all share the bottom nav (Rutina / Home / Turnos).
- **Rutina view**: each exercise is a glass card — group tag, name, description, video placeholder thumbnail, series/reps/intensidad/peso sugerido, trainer's comentario, then a "Registrá cómo te fue" expandable panel (peso/reps/series inputs + comment) with save.
- **Turnos**: month calendar; days with trainer-defined availability are highlighted gold; tapping one opens a centered glass modal listing that day's available half-hour slots as pill buttons to pick + confirm.
- **Home**: title "TU PROGRESO" — large (32px), centered, uppercase, gold, underlined. Below it, a percentage label ("62%") sits to the left of a wide glass progress bar (30px tall, strong 3D bevel, vivid green `#22e58a→#10b981` fill with inner glow). Below that, the brand warrior illustration (`assets/warrior-logo.png`), large (up to 650px), centered on a radial violet→black background. Background: `radial-gradient(circle at center, rgba(109,40,217,0.35), rgba(5,5,6,1) 75%)`.
- **Salir (logout)**: consistent pill glass button, red border/text, door+arrow icon, centered at the bottom of every client screen above the nav bar.

## Interactions & Behavior
- Navigation is single-page, state-driven (a `view` string switches which section renders) — recreate as real navigation/routing in the target stack.
- Expanding a client card, opening a routine editor carousel, or opening a modal are all toggle-based reveal/hide, not page navigation.
- All "assign", "guardar", "confirmar" actions currently just show a toast and navigate back — wire these to real persistence in the target app.
- Payment-due badge logic: compare current date to `fechaVencimiento` — overdue (violet "Atrasado") if past, "Próximo a vencer" (orange) if within 7 days, otherwise green/no badge.
- Client-card shadow logic: green if workout logged for the active routine period; red if routine expires in <3 days and not yet logged; orange if payment due soon; neutral otherwise.

## Design Tokens
- Colors: `#0A0A0A` bg, `#D4AF37` gold, `#9333EA` / `#6D28D9` violet, `#059669` / `#10B981` / `#22e58a` green, `#DC2626` / `#F87171` red, orange for "próximo a vencer" (use an orange consistent with the palette, e.g. `#F59E0B`).
- Radius: 10-14px small elements, 16-22px cards, 100px pills.
- Font: Poppins, weights 400/600/700/800.
- Spacing: 20-24px screen padding, 8-16px gaps.

## Assets
- `assets/warrior-logo.png` — the Roman-warrior brand mark used on the Client Home screen (user-provided illustration).

## Files
- `Olympus.dc.html` — the full prototype (all roles/screens in one file, template + logic class).
- `assets/warrior-logo.png` — brand illustration asset.
