-- Perfiles (extiende auth.users) + alta automática al registrarse.
-- Fuente: docs/modelo-datos.md §1, docs/backend-supabase.md §2.

create table perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol text not null check (rol in ('administrador', 'entrenador', 'cliente')),
  nombre text not null,
  apellido text,
  -- Solo aplica cuando rol = 'entrenador'; null en cualquier otro caso.
  estado_entrenador text check (
    estado_entrenador in ('pendiente', 'aprobado', 'rechazado')
  ),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  constraint estado_entrenador_solo_entrenador check (
    (rol = 'entrenador' and estado_entrenador is not null)
    or (rol <> 'entrenador' and estado_entrenador is null)
  )
);

alter table perfiles enable row level security;

-- Función security definer: permite chequear el rol del usuario actual desde
-- políticas de OTRAS tablas sin recursión (una policy sobre perfiles no puede
-- volver a consultar perfiles con RLS activo sin este atajo).
create or replace function public.rol_actual()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select rol from perfiles where id = auth.uid()
$$;

-- Alta automática de perfil al crear el auth.user (RF-01 / UC-03).
-- El rol y nombre vienen en el metadata que manda supabase.auth.signUp().
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rol text := coalesce(new.raw_user_meta_data ->> 'rol', 'cliente');
begin
  insert into public.perfiles (id, rol, nombre, apellido, estado_entrenador)
  values (
    new.id,
    v_rol,
    coalesce(new.raw_user_meta_data ->> 'nombre', ''),
    new.raw_user_meta_data ->> 'apellido',
    case when v_rol = 'entrenador' then 'pendiente' else null end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
