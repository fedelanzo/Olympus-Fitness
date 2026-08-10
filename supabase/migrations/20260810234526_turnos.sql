-- RF-12 · Turnos. Disponibilidad semanal recurrente + reservas puntuales.
-- Fuente: docs/backend-supabase.md §1.2/§3.2 (decisión: un solo modelo,
-- semanal recurrente — reemplaza el objeto turnosDisponibilidad por fecha
-- suelta que usaba el mock en src/lib/data.ts).

create table disponibilidad_entrenador (
  id uuid primary key default gen_random_uuid(),
  entrenador_id uuid not null references perfiles (id),
  -- 0 = domingo ... 6 = sábado, igual que Date.prototype.getDay() en el front.
  dia_semana smallint not null check (dia_semana between 0 and 6),
  horario time not null,
  created_at timestamptz not null default now(),
  unique (entrenador_id, dia_semana, horario)
);

create index disponibilidad_entrenador_entrenador_id_idx
  on disponibilidad_entrenador (entrenador_id);

alter table disponibilidad_entrenador enable row level security;

create table turnos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes (id),
  entrenador_id uuid not null references perfiles (id),
  fecha date not null,
  hora time not null,
  estado text not null default 'confirmado' check (estado in ('confirmado', 'cancelado')),
  created_at timestamptz not null default now()
);

create index turnos_cliente_id_idx on turnos (cliente_id);
create index turnos_entrenador_fecha_idx on turnos (entrenador_id, fecha);

-- Evita que dos clientes reserven el mismo horario del mismo entrenador.
-- Parcial: si se cancela, esa franja vuelve a estar disponible.
create unique index turnos_horario_unico
  on turnos (entrenador_id, fecha, hora)
  where estado = 'confirmado';

alter table turnos enable row level security;
