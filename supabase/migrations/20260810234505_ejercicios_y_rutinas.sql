-- Biblioteca de ejercicios, rutinas y asignaciones.
-- Fuente: docs/modelo-datos.md §1-2, docs/backend-supabase.md §1.3/§3.1 (RF-03 con CRUD).

create table ejercicios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  grupo_muscular text not null,
  descripcion text,
  instrucciones text,
  imagen_url text,
  gif_url text,
  video_url text,
  observaciones_tecnicas text,
  -- Quién lo dio de alta (RF-03: CRUD de la entrenadora). Null = dato semilla.
  creado_por uuid references perfiles (id),
  created_at timestamptz not null default now()
);

alter table ejercicios enable row level security;

create table rutinas (
  id uuid primary key default gen_random_uuid(),
  entrenador_id uuid not null references perfiles (id),
  nombre text not null,
  descripcion text,
  nivel text,
  created_at timestamptz not null default now()
);

create index rutinas_entrenador_id_idx on rutinas (entrenador_id);

alter table rutinas enable row level security;

create table rutina_ejercicios (
  id uuid primary key default gen_random_uuid(),
  rutina_id uuid not null references rutinas (id) on delete cascade,
  ejercicio_id uuid not null references ejercicios (id),
  orden int not null default 0,
  series int,
  repeticiones text,
  descanso_segundos int,
  peso_sugerido text,
  -- Se agregó respecto al ER original: el editor de rutinas del front
  -- define intensidad por ejercicio-dentro-de-rutina, no solo a nivel ejercicio.
  intensidad text check (intensidad in ('Baja', 'Media', 'Alta')) default 'Media',
  observaciones text
);

create index rutina_ejercicios_rutina_id_idx on rutina_ejercicios (rutina_id);

alter table rutina_ejercicios enable row level security;

create table asignaciones_rutina (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes (id),
  rutina_id uuid not null references rutinas (id),
  fecha_inicio date not null,
  fecha_fin date,
  estado text not null default 'programada'
    check (estado in ('programada', 'activa', 'finalizada')),
  created_at timestamptz not null default now()
);

create index asignaciones_rutina_cliente_id_idx on asignaciones_rutina (cliente_id);

-- Un cliente tiene una sola rutina activa a la vez (RF-05).
create unique index asignaciones_rutina_una_activa_por_cliente
  on asignaciones_rutina (cliente_id)
  where estado = 'activa';

alter table asignaciones_rutina enable row level security;
