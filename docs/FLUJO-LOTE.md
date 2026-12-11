# Flujo de lote de 10 videos

Estado: **propuesta de Fase 3**. Las migraciones `20261207120000_video_batches.sql` y `20261207120100_video_renders_and_reliability.sql` no están aplicadas todavía. Nada se publica automáticamente: la publicación vía n8n queda documentada, no construida.

## Resumen

```
Aliados (UI)            Supabase                          Agentes / n8n / Modal
─────────────           ────────                          ─────────────────────
Generar lote de 10 ──►  video_batches (pendiente_briefs)  ──► [opcional] n8n batch.created
                                                          ◄── marketing-noveka inserta 10 video_briefs
                        video_batches (briefs_listos)
Descartar / incluir ──► video_briefs.estado
Aprobar lote ─────────► approve_video_batch()  → 1 video_job por brief (pending_script)
                        video_briefs (en_produccion)
                                                          ◄── guion-noveka   → video_scripts, job script_ready
                                                          ◄── diseno-noveka  → video_code,    job code_ready
Subir locución ───────► bucket video-audio, job audio_uploaded
Renderizar ───────────► start_video_render() → job rendering
                        └─► n8n /webhook/noveka-render ──► Modal render_job
                                                          ◄── MP4 en video-renders, job done
                        trigger: brief listo; lote completado cuando no quedan pendientes
Marcar programado ────► video_briefs.estado = programado (+ scheduled_at)
                                                          ◄── [futuro] n8n publica y marca publicado
```

## Estados

| Tabla | Estados |
|---|---|
| `video_batches.estado` | `pendiente_briefs → briefs_listos → en_produccion → completado` (o `cancelado`) |
| `video_briefs.estado` | `borrador → aprobado / descartado → en_produccion → listo → programado → publicado` |
| `video_jobs.status` | `pending_script → script_ready → code_ready → audio_uploaded → rendering → done / failed` |

Quién mueve cada estado:

- `pendiente_briefs`: la UI al crear el lote.
- `briefs_listos`: el agente de Marketing, después de insertar los 10 briefs.
- `en_produccion` (lote y briefs): `approve_video_batch()`, llamada por el botón "Aprobar lote". Es idempotente: si se llama dos veces no duplica jobs.
- `listo` (brief) y `completado` (lote): el trigger `sync_brief_from_job` cuando el job pasa a `done`.
- `programado`: botón "Marcar programado" en la UI.
- `publicado`: futuro flujo de n8n (o a mano mientras no exista).

## Webhooks y payloads

Todas las llamadas son `POST` con `Content-Type: application/json`. Ninguna lleva claves en el cuerpo.

### 1. `batch.created` (opcional, UI → n8n)

Variable: `NEXT_PUBLIC_N8N_BATCH_URL`. Si está vacía, no se llama y el lote espera a que Claude ejecute la skill `marketing-noveka` (la UI muestra la instrucción para copiar).

```json
{
  "event": "batch.created",
  "batch_id": "6f1c…-uuid",
  "objetivo": "Que dueños de veterinarias comenten PIEZA",
  "semana_inicio": "2026-12-14"
}
```

Lo que debe hacer quien lo reciba:

1. Generar 10 briefs con el contrato de `marketing-noveka`.
2. Insertarlos en `video_briefs` (`batch_id`, `posicion` 1–10, `nicho`, `angulo`, `formato`, `estilo_animacion` F1–F6, `titulo`, `descripcion`, `hashtags`, `cta`, `cta_keyword`, `red`, `scheduled_at`, `duration_seconds`, `notas_retencion`, `por_que`).
3. Actualizar `video_batches.estado = 'briefs_listos'`.

Riesgo: n8n escribiría con la clave secreta de Supabase. Esa clave vive solo en las credenciales de n8n, nunca en el front. Si se usa un LLM, tiene que ser gratuito o local (regla 1), o aprobado antes.

### 2. Render (UI → n8n → Modal)

Ya existe y está activo: el workflow "Noveka - Render Modal", en `/webhook/noveka-render`.

UI → n8n (después de que `start_video_render()` deja el job en `rendering`):

```json
{ "job_id": "c0a8…-uuid" }
```

n8n → Modal `start` (header `x-render-token` desde la credencial de n8n):

```json
{ "job_id": "c0a8…-uuid" }
```

Modal responde `{"accepted": true, "job_id": "…"}` y ejecuta `render_job` en segundo plano. Al terminar escribe `status = done` y `output_url = <jobId>.mp4`, o `failed` con el error.

Garantías nuevas:

- Doble clic o webhook duplicado: `start_video_render()` solo acepta jobs en `code_ready`, `audio_uploaded` o `failed`. Además, `render_app.py` hace un reclamo atómico (`render_claimed_at is null`), así que un segundo contenedor se retira.
- Límite de 3 intentos por versión de código. Subir código nuevo reinicia el contador.
- Si el fetch al webhook falla, la UI marca el job `failed` con el motivo y se puede reintentar.
- Render atascado: si lleva más de 25 min en `rendering`, `fail_stale_video_renders()` lo pasa a `failed`. Hoy la llama la UI al cargar el Estudio; con pg_cron (comentado en la migración) correría cada 10 min.

Pendiente de seguridad (Fase 5): el webhook de n8n no tiene autenticación. Cualquiera con la URL puede pedir renders de un `job_id` válido. Mitigación propuesta: header secreto o validar en n8n que el job está en `rendering`.

### 3. Programación (UI → Supabase, sin webhook)

"Marcar programado" solo cambia `video_briefs.estado` a `programado`. La hora sale de `scheduled_at`, que propone Marketing en hora de Bogotá y se guarda en UTC.

### 4. Publicación (n8n → Zernio, activo)

Workflow "Noveka - Publicar videos en Zernio", cada 15 min:

1. Lee los briefs con `estado = 'listo'`, video `done` con `output_url`, sin `metricas.zernio_post_id` y `scheduled_at` a más de 10 min.
2. Sube el MP4 a Zernio y crea **un solo post con las dos redes, Instagram y TikTok**, programado a `scheduled_at` (hora Bogotá). Desde el 11 dic 2026 el campo `red` ya no decide a dónde se publica: todo video sale en ambas. `red` queda como red principal para métricas.
3. Guarda `metricas.zernio_post_id`, `metricas.zernio_redes = ["instagram","tiktok"]` y pasa el brief a `programado`.

Antes del 11 dic el post usaba solo `red` (y los briefs con `youtube` nunca se tomaban), por eso la mitad del calendario salía en una sola red. Los posts ya programados se corrigieron agregando la red faltante al mismo post de Zernio (misma hora, sin duplicar).

Payload interno de ejemplo, por si se separa en un sub-workflow:

```json
{
  "event": "brief.publish",
  "brief_id": "9b2e…-uuid",
  "job_id": "c0a8…-uuid",
  "red": "tiktok",
  "titulo": "…",
  "descripcion": "…",
  "hashtags": ["#Cali", "#WhatsAppBusiness"],
  "scheduled_at": "2026-12-15T23:30:00Z",
  "video_path": "c0a8….mp4"
}
```

Antes de construirlo hay que decidir:

- Las APIs oficiales de TikTok (Content Posting) y de Instagram (Graph API) son gratuitas, pero exigen una app aprobada y una cuenta business o creator. Sin eso, la alternativa honesta es que n8n mande un recordatorio con el enlace del video y se publique a mano.
- Las herramientas de pago de programación (Buffer, Metricool y similares) quedan fuera sin aprobación de Juan José.

## Cómo pedirle los briefs a Claude (sin n8n)

La UI muestra esta instrucción para copiar:

> Usa la skill marketing-noveka para el lote `<id>` (objetivo: "…", semana …). Inserta los 10 briefs en video_briefs y pasa el lote a briefs_listos.

Para guion y diseño, igual: "Usa guion-noveka y diseno-noveka para los jobs en `pending_script` del lote `<id>`". Cada agente escribe `video_scripts` / `video_code` y avanza el `status` del job.

## Orden de despliegue

1. Aplicar `20261207120000_video_batches.sql` y `20261207120100_video_renders_and_reliability.sql`.
2. Ejecutar `get_advisors` y revisar.
3. Redesplegar `render/render_app.py` en Modal. Usa la columna `render_claimed_at`, así que va después de la migración.
4. Desplegar el front en Vercel.
