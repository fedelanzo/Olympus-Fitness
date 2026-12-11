-- El front de "Registrar entrenamiento" ya pedía cómo se sintió el cliente
-- (fácil/normal/difícil) pero no había dónde guardarlo.
alter table entrenamientos_registrados
  add column sensacion text check (sensacion in ('facil', 'normal', 'dificil'));
