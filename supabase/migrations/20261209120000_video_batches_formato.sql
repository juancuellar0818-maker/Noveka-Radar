-- Formato del lote: qué tipo de videos debe planear el agente de Marketing.
--   publicidad = formato 1 (explicativo: celular persistente, tarjetas, diagramas; F7–F11)
--   historia   = formato 2 (historias de emprendedores en cartoon 2.5D; F12)
--   mixto      = el agente reparte: 3–4 historias de cada 10, el resto publicidad
-- Los lotes que ya existen quedan como 'publicidad'. RLS de video_batches no cambia.
alter table public.video_batches
  add column if not exists formato text not null default 'publicidad'
  check (formato in ('publicidad','historia','mixto'));
