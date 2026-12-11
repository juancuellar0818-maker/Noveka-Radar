# Analíticas de Instagram y TikTok por video

Estado: construido, aplicado y activo desde el 2026-12-11 (migraciones `20261211120000` y `20261211130000` aplicadas con el "sí" de Juan José; flujo n8n activo cada 6 h).

## Qué hay
| Pieza | Dónde |
| :-- | :-- |
| Migración (tablas, vista, ingesta y rankings) | `supabase/migrations/20261211120000_analiticas_redes.sql` |
| Flujo n8n de sincronización (inactivo) | "Noveka · Sincronizar métricas de Zernio (Instagram y TikTok)", id `rGEiijgCx8T7PNqb`; código en `n8n/metricas/` |
| Pantalla | `/aliados/metricas` (`src/components/MetricsApp.tsx`), icono "Métricas de videos" de la isla |
| Lectura para la skill | `select public.analytics_rankings(90, 48);` y `.claude/skills/marketing-noveka/references/aprendizajes-metricas.md` |

## Fuente de datos (elegida y alternativas)
- **Elegida: Zernio.** Ya publica los videos y ya está conectado a n8n. Sus analíticas vienen incluidas ("bundled", sin costo extra según su página; los primeros 2 perfiles son gratis). Da por publicación: vistas, alcance, me gusta, comentarios, compartidos, guardados, clics, seguidores ganados y, en video, tiempo visto promedio, % que lo ve completo, tasa de salto (Reels) y curva de retención. Cuenta: seguidores por día (Instagram `follower-history`, TikTok `account-insights`). Es el único camino que resuelve el vínculo con el brief con el mismo id de publicación.
- Windsor.ai (conector ya conectado a `noveka_agencia` y `noveka.ia`): plan **Trial**, no pagado; sirve como respaldo de solo lectura, pero no se usa en el flujo para no depender de un plan que vence.
- API directa de Meta y de TikTok: gratis, pero exige apps, revisión y tokens propios; descartada por ahora.
- Frescura: TikTok tarda 24–48 h en asentar el % de completado y otras cifras; por eso los rankings ignoran videos de menos de 48 h. El flujo corre cada 6 horas y guarda una medición por hora y por publicación (serie de tiempo).
- Zernio v1 `/analytics` tiene soporte hasta el 7 de marzo de 2027; después hay que pasar a `GET /metrics/posts` de la API v2.

## Cómo se vincula un video con su brief
`analytics_ingest` intenta, en orden: (1) `video_briefs.published_url` igual a la URL de la publicación o que contenga su id; (2) por título: la primera línea del texto publicado empieza con el título del brief (sin tildes ni mayúsculas) y hay un solo brief que coincida; (3) por horario, solo si la publicación no trae texto (±90 min, un solo candidato). Un mismo brief puede tener su video de Instagram y el de TikTok. Si no hay coincidencia clara, queda "sin vincular" y se asigna a mano en `/aliados/metricas`. Nunca adivina entre dos candidatos. Aprendido con la primera corrida real (14 publicaciones): el vínculo por horario se equivocaba porque los videos salen con minutos de diferencia; por título acertó 12 de 12 (las 2 sin brief eran un video sin brief en la tabla).

Unidades: Zernio entrega el tiempo visto en milisegundos y el salto de Instagram en porcentaje; el flujo los convierte a segundos y a proporción. Instagram no entrega % completado y TikTok no entrega tasa de salto: quedan vacíos.

## Reglas de lectura (supuestos de trabajo)
- Interacción = me gusta + 2·comentarios + 3·compartidos + 3·guardados, sobre vistas.
- Veredicto: menos de 3 videos = "pocos datos"; mediana de vistas ≥ 1,25× la general = "funciona"; ≤ 0,6× = "flojo".
- Los rankings se calculan por nicho, ángulo, pilar, red, estilo, formato, franja (hora de Bogotá), día de la semana y palabra CTA. Los comentarios con la palabra salen de `cta_comment_events`.

## Si hay que revisar o reactivar
1. Aprobar y aplicar la migración (no borra datos ni toca tablas existentes, salvo rellenar `video_briefs.published_url` si estaba vacío y `video_briefs.metricas` con el resumen de la última medición).
2. En n8n, abrir el flujo, hacer una ejecución manual y revisar el nodo "Normalizar publicaciones": la documentación pública de Zernio no fija el JSON de cada publicación de la lista, así que el flujo lee varios nombres posibles y deja en `ignorados` y `clavesIgnoradas` lo que no reconoció. Si hay ignorados, se ajusta ese nodo.
3. Activar el flujo. No toca el flujo de publicación.
