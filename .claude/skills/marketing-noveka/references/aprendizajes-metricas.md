# Aprendizajes propios: cómo leer las métricas de Noveka

Desde 2026-12-11 la web guarda las métricas de cada video publicado en Instagram y TikTok (tablas `social_posts`, `social_post_metrics`, `social_account_metrics`; vista `social_post_latest`). Un flujo de n8n las sincroniza desde Zernio cada 6 horas. La web las muestra en `/aliados/metricas`.

## Cómo consultarlas

```sql
select public.analytics_rankings(90, 48);   -- ventana 90 días; ignora videos de menos de 48 h
```

Devuelve un JSON compacto:
- `videos_medidos`, `vistas_mediana_general`, `sin_vincular_a_brief`: tamaño de la muestra. Si `videos_medidos` es 0 o menor a 5, no hay base para decidir: dilo.
- `dimensiones`: `nicho`, `angulo`, `pilar`, `red`, `estilo_animacion`, `formato`, `franja`, `dia_semana`, `palabra_cta`. Cada fila trae `videos`, `vistas_mediana`, `interaccion_pct`, `guardados_por_mil`, `compartidos_por_mil`, `seguidores_ganados`, `completado_prom`, `comentarios_palabra` y `veredicto`.
- `mejores` y `peores`: 5 videos de cada lado, con su nicho, ángulo, estilo y franja.

Detalle por video (si hace falta): `select * from social_post_latest order by published_at desc;` y la serie en `social_post_metrics`.

## Veredictos (reglas de trabajo, no verdades)

| Veredicto | Significa | Qué hacer en el lote |
| :-- | :-- | :-- |
| funciona | ≥3 videos y mediana de vistas ≥ 1,25× la general | Repetir y mejorar: 2–4 de 10 briefs en ese nicho, ángulo, estilo o franja. Cambia el resto de variables para saber qué lo causa. |
| neutro | ≥3 videos, entre 0,6× y 1,25× | Sin señal. No lo prives ni lo refuerces. |
| flojo | ≥3 videos y ≤ 0,6× | No repetirlo igual. Máximo 1 brief de prueba con un cambio claro (otro gancho, otra franja) y anotarlo como prueba. |
| pocos datos | menos de 3 videos | No es conclusión. Reparte 2 de 10 como cupo de prueba para llenar el hueco. |

## Cuidado con leer de más

- Vistas no es dinero: la métrica del lote sigue siendo conversaciones por DM. Mira también `compartidos_por_mil`, `guardados_por_mil` y `comentarios_palabra`: un video con pocas vistas pero muchos comentarios con la palabra puede valer más.
- Una dimensión se mezcla con las demás (un nicho "flojo" puede ser en realidad una franja mala). Antes de descartar, mira en `mejores`/`peores` qué más comparten.
- TikTok tarda 24–48 h en asentar el % de completado y otras cifras; por eso la función ignora videos de menos de 48 h.
- Si `sin_vincular_a_brief` es alto, los rankings por nicho, ángulo o estilo están incompletos: avisa para que Juan José vincule las publicaciones en `/aliados/metricas`.
- Las cifras salen de la red vía Zernio. No las redondees a tu favor, no las uses como testimonio de clientes y no las publiques sin que Juan José lo apruebe.

## Qué escribir en la estrategia

Una sección corta "Aprendizajes propios": fecha del dato, n de videos, 2–3 cosas que se repiten, 1–2 que se descartan o prueban una vez, y qué briefs del lote las aplican. Lo mismo va resumido en `aprendizajes_lote_anterior`.
