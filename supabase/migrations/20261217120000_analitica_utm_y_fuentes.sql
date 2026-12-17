-- Analítica de videos: atribución por UTM en las citas y campos de Zernio que hoy no se guardan.
-- Solo agrega columnas opcionales (no borra ni cambia datos). RLS no cambia: la política de
-- inserción pública de appointments ya aplica a toda la fila y la lectura sigue solo para el equipo.

alter table public.appointments
  add column if not exists utm jsonb;

comment on column public.appointments.utm is
  'UTM de la primera visita: utm_source (tiktok|instagram), utm_medium (bio|dm|comentario), utm_campaign (id corto del video). Sin datos personales.';

alter table public.social_post_metrics
  add column if not exists profile_views bigint,
  add column if not exists website_clicks bigint,
  add column if not exists impression_sources jsonb;

comment on column public.social_post_metrics.impression_sources is
  'Fuentes de impresión de TikTok (Para ti, Seguidores, Búsqueda, Perfil, Sonido, Mensaje directo) como proporción 0-1, tal como las entrega Zernio.';
