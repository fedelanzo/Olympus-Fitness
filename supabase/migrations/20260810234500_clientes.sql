-- Clientes: se crea al terminar el autorregistro (elige entrenadora en el alta).
-- Fuente: docs/modelo-datos.md §1-2, docs/casos-de-uso.md UC-03/UC-09.

create table clientes (
  id uuid primary key references perfiles (id) on delete cascade,
  entrenador_id uuid not null references perfiles (id),
  objetivo text,
  info_fisica text,
  observaciones text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create index clientes_entrenador_id_idx on clientes (entrenador_id);

alter table clientes enable row level security;
