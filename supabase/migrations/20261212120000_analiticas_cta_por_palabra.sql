-- Comentarios con la palabra del CTA en las métricas (corrige un vínculo roto)
-- Estado: PROPUESTA. No aplicar sin aprobación de Juan José.
--
-- Problema (visto el 2026-12-12): cta_comment_events.post_id guarda el id del webhook de comentarios de
-- Zernio, que no es ni el id nativo de la red ni el zernio_post_id que trae la sincronización de métricas.
-- Por eso social_post_latest.cta_comentarios daba 0 en todas las publicaciones aunque había 19 comentarios
-- con palabra. Arreglo: además del id, contar los comentarios de la misma red cuya palabra es la del brief
-- vinculado y que llegaron después de publicar. Solo cambia la expresión de una columna de la vista
-- (mismo nombre, tipo y orden); no toca tablas ni datos.

create or replace view public.social_post_latest
with (security_invoker = true) as
select
  p.id as post_id,
  p.platform, p.account_id, p.external_id, p.url, p.caption, p.published_at, p.duration_seconds,
  p.brief_id, p.link_source, p.last_synced_at,
  m.captured_at,
  m.views, m.impressions, m.reach, m.likes, m.comments, m.shares, m.saves, m.clicks, m.follows,
  m.avg_watch_seconds, m.completion_rate, m.skip_rate,
  (coalesce(m.likes,0) + 2*coalesce(m.comments,0) + 3*coalesce(m.shares,0) + 3*coalesce(m.saves,0)) as interaccion,
  b.titulo, b.nicho, b.angulo, b.pilar, b.formato, b.estilo_animacion, b.cta_keyword, b.scheduled_at,
  public.analytics_franja(coalesce(p.published_at, b.scheduled_at)) as franja,
  to_char(coalesce(p.published_at, b.scheduled_at) at time zone 'America/Bogota', 'ID') as dia_semana, -- 1 = lunes
  (select count(*) from public.cta_comment_events e
     where e.post_id in (p.external_id, p.zernio_post_id)
        or (b.cta_keyword is not null
            and e.platform = p.platform
            and upper(e.keyword) = upper(b.cta_keyword)
            and (p.published_at is null or e.created_at >= p.published_at))) as cta_comentarios
from public.social_posts p
left join lateral (
  select * from public.social_post_metrics x where x.post_id = p.id order by x.captured_at desc limit 1
) m on true
left join public.video_briefs b on b.id = p.brief_id;
