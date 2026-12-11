-- Los días de semana en que corresponde entrenar una rutina asignada no
-- existían en ningún lado (ni en el mock): sin esto, el historial no alcanza
-- para reconstruir después "qué días le tocaban" a un cliente en el
-- calendario. Vive en la asignación (no en la rutina) porque la misma
-- rutina puede asignarse con distintos días a distintos clientes.
-- 0 = domingo ... 6 = sábado, igual que disponibilidad_entrenador.dia_semana.
alter table asignaciones_rutina
  add column dias_semana smallint[] not null default '{}';
