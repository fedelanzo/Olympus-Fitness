-- auth.users no se expone por la Data API. El admin necesita ver el mail de
-- cada usuario (para poder contactarlo, ej. tras resetear una contraseña).
-- Función security definer en vez de una policy sobre auth.users: es el
-- patrón recomendado por Supabase para leer auth.users desde el cliente.
create or replace function public.admin_emails_usuarios()
returns table (id uuid, email text)
language sql
security definer
stable
set search_path = public
as $$
  select u.id, u.email
  from auth.users u
  where rol_actual() = 'administrador'
$$;

grant execute on function public.admin_emails_usuarios() to authenticated;
