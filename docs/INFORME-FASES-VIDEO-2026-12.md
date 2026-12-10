# Informe de las fases de video (10 de diciembre de 2026)

Resumen de lo hecho en las fases 1, 2 y 3 para subir la calidad de los videos, con las pruebas y lo que falta.

## Fase 1: 3D en el PC + composición en Modal

- **Benchmark (RTX 4060):** `angle` con 4 pestañas da 2,7 s de render por segundo de video, 3,8 GB de VRAM y 0 cuadros rotos. Decisión: 2 planos 3D únicos por video (gancho y giro), de hasta 6 s cada uno. El resto sale de la librería.
- **Librería 3D v1:** 41 piezas con fondo transparente (WebM VP9 con alfa), 11,7 MB, 344 s de render. Índice en `render/remotion/public/lib3d/v1/indice.json`.
- **Trabajador local** (`tools/render-local/worker.mjs`): cola con reintentos, log, apagado limpio, límite de memoria. Escrito; falta probarlo con la llave en `tools/render-local/.env`.
- **Modal** (`render/render_app.py`, sin desplegar): espera los planos o compone el respaldo sin mover `scheduled_at`, anota versión, tiempo y costo en `metricas`.

| Prueba | Tiempo de render | Video | MP4 |
| :-- | :-- | :-- | :-- |
| Anuncio Pro, PC por CPU (1) | 380 s | 28,6 s | 48,5 MB (crf 18) |
| Anuncio Pro, respaldo, PC por CPU (2) | 424 s | 28,6 s | 11,9 MB |
| Anuncio Pro, completa, **en Modal** (3) | 183 s | 28,6 s | 40,9 MB (ahora crf 23) |

**Costo medido en Modal:** USD 0,0128 por video (4 CPU, 8 GB, precios de modal.com/pricing).

## Fase 2: historias 2.5D y variante Técnica

- Historias con capas y paralaje, luz con volumen, polvo, textura de pared, props que cuentan la historia, gestos `cansado` y `duda`, respiración y parpadeo. CTA sin caja de comentario falsa.
- Variante Técnica: estilo de escena `flujo` en el Anuncio Pro (fichas 3D unidas por una línea: llega el mensaje → la IA lo entiende → busca en el catálogo → responde o te avisa).

| Prueba | Tiempo de render | Video | MP4 | QA |
| :-- | :-- | :-- | :-- | :-- |
| Historia restaurante (1) | 71 s | 23,5 s | 12,6 MB | oclusores muy oscuros, caja falsa en el CTA (corregido) |
| Historia (2) | 93 s | 28,5 s | 14,9 MB | salió con otra voz por error |
| Técnica, GPU (3) | 64 s | 28,6 s | 12,4 MB | nodos muy pequeños (corregido y revisado con cuadros sueltos) |
| Historia con su voz (extra, pedida por Juan José) | 65 s | 23,5 s | 13,0 MB | **OK: sin parpadeos, saltos ni contenido en los bordes** |

Parecido entre videos (`similitud.mjs`): la versión completa contra el respaldo del mismo anuncio dio 68 %, y la Técnica contra el anuncio, 50 %. Las dos pruebas usan la misma voz y los mismos textos, así que la alerta era de esperar. En un lote real cada video tiene su propia voz.

## Fase 3: agentes

- Marketing: un video por día rotando almuerzo / noche / tarde-noche, `scheduled_at` en UTC, ningún nicho repetido en la semana.
- `docs/referencias/NICHOS-ESCENAS.md`: 20 nichos con 3 escenas, props, luz, ícono 3D y gancho.
- Guionista: revisor automático `scripts/revisar-guion.mjs` (folleto, promesas, más de 2 frases de marca en historias, marca en el gancho, falta de conflicto).
- Diseñador: elige formato, estilo y objetos 3D por nicho y franja.

## Pendiente (necesita a Juan José)

1. Crear `tools/render-local/.env` con la URL de Supabase y la llave secreta (pasos en `tools/render-local/README.md`, sección 7) para probar el trabajador.
2. OK para desplegar Modal (`python -m modal deploy render_app.py`): cambia producción.
3. Para que el n8n o el Diseñador produzcan videos "pro", `video_code.props_json` debe llevar `{plantilla:"pro", estilo, escenas_seg}`; `armar.mjs` ya lo genera.
