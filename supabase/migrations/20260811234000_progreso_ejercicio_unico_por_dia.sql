-- El front permite "editar mi registro" del día para un ejercicio (un solo
-- registro por cliente+ejercicio+fecha, no un historial de intentos), así que
-- el upsert necesita esta constraint para saber qué fila pisar.
alter table progreso_ejercicio
  add constraint progreso_ejercicio_cliente_ejercicio_fecha_key
  unique (cliente_id, ejercicio_id, fecha);
