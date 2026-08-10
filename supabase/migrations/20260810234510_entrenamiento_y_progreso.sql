-- Registro de entrenamientos y seguimiento de progreso.
-- Fuente: docs/modelo-datos.md §1-2, docs/backend-supabase.md §1.4 (dos flujos
-- separados a propósito: sesión completa vs. peso por ejercicio).

-- RF-07 · UC-07 · "Registrar entrenamiento" (/app/rutina/registrar): marca
-- una sesión completa de la rutina activa como hecha.
create table entrenamientos_registrados (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes (id),
  asignacion_rutina_id uuid not null references asignaciones_rutina (id),
  fecha_realizacion date not null,
  observaciones text,
  created_at timestamptz not null default now()
);

create index entrenamientos_registrados_cliente_id_idx
  on entrenamientos_registrados (cliente_id);

alter table entrenamientos_registrados enable row level security;

-- RF-08 · UC-08 · Peso corporal.
create table progreso_corporal (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes (id),
  fecha date not null,
  peso_corporal numeric not null,
  observaciones text,
  created_at timestamptz not null default now()
);

create index progreso_corporal_cliente_id_idx on progreso_corporal (cliente_id);

alter table progreso_corporal enable row level security;

-- RF-08 · UC-08 · Fotos de progreso (el archivo vive en Storage, acá solo la referencia).
create table progreso_fotos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes (id),
  fecha date not null,
  url text not null,
  created_at timestamptz not null default now()
);

create index progreso_fotos_cliente_id_idx on progreso_fotos (cliente_id);

alter table progreso_fotos enable row level security;

-- RF-08 · UC-08 · Registro por-ejercicio ("Registrá cómo te fue" en /app/rutina).
-- peso/reps/series quedan como texto: en este proyecto siempre se muestran así
-- (ej. "40kg", "10", "45 seg" — ver Ejercicio.peso/reps en src/lib/data.ts),
-- nunca como número puro.
create table progreso_ejercicio (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes (id),
  ejercicio_id uuid not null references ejercicios (id),
  fecha date not null default current_date,
  peso_utilizado text,
  repeticiones text,
  series text,
  comentario text,
  created_at timestamptz not null default now()
);

create index progreso_ejercicio_cliente_id_idx on progreso_ejercicio (cliente_id);

alter table progreso_ejercicio enable row level security;
