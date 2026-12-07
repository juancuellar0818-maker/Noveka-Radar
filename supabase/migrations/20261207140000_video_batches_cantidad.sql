-- Cantidad de videos por lote (1 a 10). Antes el lote era fijo de 10.
-- video_briefs.posicion ya acepta 1..10, y approve_video_batch aprueba los briefs que existan,
-- así que solo hace falta guardar cuántos briefs debe generar el agente de Marketing.
alter table public.video_batches
  add column if not exists cantidad smallint not null default 10
  check (cantidad between 1 and 10);
