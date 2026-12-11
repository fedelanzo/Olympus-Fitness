-- Teléfono/WhatsApp del usuario (cliente o entrenador). Sirve para que el
-- admin pueda contactar a cualquier usuario (ej. pasarle una contraseña
-- reseteada) y para que el entrenador contacte a sus clientes.
alter table perfiles add column telefono text;

-- El trigger de alta ya toma nombre/apellido/rol de la metadata del signUp;
-- se agrega telefono al mismo mecanismo.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rol text := coalesce(new.raw_user_meta_data ->> 'rol', 'cliente');
begin
  insert into public.perfiles (id, rol, nombre, apellido, telefono, estado_entrenador)
  values (
    new.id,
    v_rol,
    coalesce(new.raw_user_meta_data ->> 'nombre', ''),
    new.raw_user_meta_data ->> 'apellido',
    new.raw_user_meta_data ->> 'telefono',
    case when v_rol = 'entrenador' then 'pendiente' else null end
  );
  return new;
end;
$$;
