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

## Horarios: cómo revisarlos

La pantalla `/aliados/metricas` tiene la sección "Horarios y estrategia" (hora de subida por día y franja, a qué hora llegan las vistas, IG frente a TikTok, duración). Para leerlo desde SQL:

```sql
-- Vistas y comentarios con palabra por red y hora de subida (Bogotá), publicaciones con 24 h o más
select l.platform, extract(hour from l.published_at at time zone 'America/Bogota') as hora,
       count(*) as n, percentile_cont(0.5) within group (order by l.views) as vistas_mediana,
       sum((select count(*) from cta_comment_events e where e.platform = l.platform
            and upper(e.keyword) = upper(l.cta_keyword) and e.created_at >= l.published_at)) as comentarios_palabra
from social_post_latest l
where l.views is not null and l.published_at <= now() - interval '24 hours'
group by 1, 2 order by 1, 2;
```

- Compara cada red consigo misma: TikTok saca unas 3 veces más vistas que Instagram, así que mezclarlas premia a la hora en que salió más TikTok.
- `cta_comentarios` de la vista daba 0 hasta aplicar la migración `20261212120000` (el id del comentario no coincide); mientras tanto, cuenta por red + palabra como en la consulta.
- Menos de 3 publicaciones por hora o franja = pocos datos. Cambia una franja solo con 2 semanas de datos o una diferencia que se repita en las dos redes.

## Lectura 2026-12-12 (10 videos publicados en las dos redes, 7 al 11 dic; 7 por red con 24 h o más)

Pocos datos: son señales para probar, no conclusiones.
- **TikTok da más vistas, Instagram da más conversaciones.** Mediana de vistas: TikTok 472, Instagram 162. Pero comentarios con la palabra por cada 1.000 vistas: Instagram 8,7 (10 en 1.152 vistas), TikTok 1,4 (4 en 2.885). Compartidos por 1.000: IG 6,1, TikTok 1. Como la métrica del lote son conversaciones, ningún video debe salir en una sola red.
- **TikTok de día rindió más que de noche** (n pequeño): subidos a las 11:49 a. m., 1:03 p. m. y 3:24 p. m. sacaron 472, 649 y 593 vistas; los de las 8 p. m., 417, 241, 509 y 299. El de la 1 p. m. recibió la mayoría de sus vistas entre las 7 p. m. y las 4 a. m.: subir de día le da tiempo a TikTok de probarlo antes del pico de la noche. Instagram casi no cambia con la hora (131–214, salvo uno de 21 vistas a las 8 p. m.).
- **Tarde-noche (9:50 p. m.): sin datos todavía.** Es hipótesis, no se puede juzgar.
- **La retención es el freno más grande, más que la hora.** Instagram: 42 % se salta el video al inicio (promedio). TikTok: 6,6 s vistos en promedio y 5 % lo ve completo. Los de 20–29 s se ven en mayor proporción (31 %) que los de 30–39 s (24 %).
- Dos casos raros para vigilar: TikTok de Velitas (4 vistas, lunes 6:41 p. m.) e IG de "El sábado a las 7" (21 vistas). No parecen culpa de la hora.
- Hay publicaciones cuya hora real en Zernio no coincide con `scheduled_at` del brief (tienda de ropa: brief 9:50 p. m., salió 9:12 a. m.). Juzga la hora con `published_at`, nunca con `scheduled_at`.
