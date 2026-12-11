-- Bug: la policy de 20260811230000 no tenía `to authenticated`, así que
-- también se evaluaba para `anon`. Como `anon` no tiene GRANT sobre
-- `clientes`, el EXISTS de la policy tiraba "permission denied for table
-- clientes" al evaluarse — y rompía CUALQUIER select de `anon` sobre
-- perfiles, incluida la consulta pública de "elegí tu entrenadora" en el
-- alta de cliente (que no tiene nada que ver con esta policy).
drop policy "perfiles: su entrenador lee las de sus clientes" on perfiles;

create policy "perfiles: su entrenador lee las de sus clientes"
  on perfiles for select
  to authenticated
  using (
    exists (
      select 1 from clientes c
      where c.id = perfiles.id and c.entrenador_id = auth.uid()
    )
  );
