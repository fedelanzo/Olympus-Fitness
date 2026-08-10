-- Pagos: estado manual por período, sin pasarela (RF-11).
-- monto/medio_pago/fecha_vencimiento se agregaron respecto al ER original:
-- la pantalla real "Imputar pago" (/app/pagos) los pide y modelo-datos.md
-- solo tenía mes/año/estado. Ver docs/backend-supabase.md §3.1.

create table pagos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes (id),
  mes smallint not null check (mes between 1 and 12),
  anio smallint not null,
  estado text not null default 'pendiente' check (estado in ('pagado', 'pendiente')),
  monto numeric not null default 0,
  medio_pago text,
  fecha_vencimiento date,
  fecha_registro date not null default current_date,
  unique (cliente_id, mes, anio)
);

create index pagos_cliente_id_idx on pagos (cliente_id);

alter table pagos enable row level security;
