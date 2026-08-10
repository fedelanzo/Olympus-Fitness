-- Prospectos (RF-10) y contenido público de la landing (RF-09).
-- Fuente: docs/modelo-datos.md §1-2. Sin UI todavía (docs/prd.md §9) — las
-- tablas quedan listas para cuando se construyan esas pantallas.

create table prospectos (
  id uuid primary key default gen_random_uuid(),
  entrenador_id uuid not null references perfiles (id),
  nombre text not null,
  contacto text not null,
  mensaje text,
  estado text not null default 'nuevo'
    check (estado in ('nuevo', 'contactado', 'descartado', 'convertido')),
  fecha_consulta timestamptz not null default now()
);

create index prospectos_entrenador_id_idx on prospectos (entrenador_id);

alter table prospectos enable row level security;

create table landing_perfil (
  id uuid primary key default gen_random_uuid(),
  entrenador_id uuid not null unique references perfiles (id),
  -- Nombre público sale de perfiles.nombre/apellido; acá solo lo específico de la landing.
  titulo text,
  bio text,
  foto_url text,
  email_contacto text,
  telefono_contacto text,
  redes jsonb not null default '{}'::jsonb
);

alter table landing_perfil enable row level security;

create table landing_testimonios (
  id uuid primary key default gen_random_uuid(),
  entrenador_id uuid not null references perfiles (id),
  nombre_cliente text not null,
  texto text not null,
  foto_url text,
  orden int not null default 0,
  publicado boolean not null default true
);

create index landing_testimonios_entrenador_id_idx on landing_testimonios (entrenador_id);

alter table landing_testimonios enable row level security;

create table landing_galeria (
  id uuid primary key default gen_random_uuid(),
  entrenador_id uuid not null references perfiles (id),
  url text not null,
  descripcion text,
  orden int not null default 0,
  publicado boolean not null default true
);

create index landing_galeria_entrenador_id_idx on landing_galeria (entrenador_id);

alter table landing_galeria enable row level security;

create table landing_servicios (
  id uuid primary key default gen_random_uuid(),
  entrenador_id uuid not null references perfiles (id),
  titulo text not null,
  descripcion text,
  orden int not null default 0,
  publicado boolean not null default true
);

create index landing_servicios_entrenador_id_idx on landing_servicios (entrenador_id);

alter table landing_servicios enable row level security;
