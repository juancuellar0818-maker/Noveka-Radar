-- PROPUESTA, NO APLICADA (necesita el "aplica" de Juan José).
-- Un lote no puede pasar a 'briefs_listos' si falta estrategia, hashtags o fecha de entrega.
-- Es un trigger (no un check) porque revisa también las filas de video_briefs.
-- Solo se dispara al CAMBIAR el estado a 'briefs_listos', así que no rompe lotes existentes.
create or replace function public.validar_lote_briefs_listos()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  faltas text[] := '{}';
  n int;
begin
  if new.estado = 'briefs_listos' and (tg_op = 'INSERT' or old.estado is distinct from 'briefs_listos') then
    if coalesce(new.estrategia, '') = ''
       or new.estrategia !~* 'Calendario y temporada'
       or new.estrategia !~* 'Qué se puede subir y por qué'
       or new.estrategia !~* 'Qué se descartó y por qué' then
      faltas := faltas || 'estrategia vacía o sin las 3 secciones (Calendario y temporada, Qué se puede subir y por qué, Qué se descartó y por qué)';
    end if;

    select count(*) into n from public.video_briefs where batch_id = new.id;
    if n = 0 then
      faltas := faltas || 'el lote no tiene briefs';
    end if;

    select count(*) into n from public.video_briefs
      where batch_id = new.id and coalesce(cardinality(hashtags), 0) = 0;
    if n > 0 then faltas := faltas || format('%s brief(s) sin hashtags', n); end if;

    select count(*) into n from public.video_briefs
      where batch_id = new.id and scheduled_at is null;
    if n > 0 then faltas := faltas || format('%s brief(s) sin fecha de entrega (scheduled_at)', n); end if;

    select count(*) into n from public.video_briefs
      where batch_id = new.id and por_que->>'angulo_tipo' = 'temporada'
        and (coalesce(por_que->>'fecha_limite', '') = ''
             or scheduled_at is null
             or (scheduled_at at time zone 'America/Bogota')::date > (por_que->>'fecha_limite')::date);
    if n > 0 then faltas := faltas || format('%s brief(s) de temporada sin fecha límite o programados después de ella', n); end if;

    if array_length(faltas, 1) > 0 then
      raise exception 'No pasa a briefs_listos: %', array_to_string(faltas, '; ');
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists video_batches_validar_briefs_listos on public.video_batches;
create trigger video_batches_validar_briefs_listos
  before insert or update of estado on public.video_batches
  for each row execute function public.validar_lote_briefs_listos();
