# Proceso de render del lote (historias-lote-10, 2026-12-09)

Así se hicieron los 10 videos (y los 2 de prueba). Todo el render ocurrió en Modal, no en el PC. Sin claves en este archivo.

## Quién hace qué

| Paso | Dónde |
|---|---|
| Voz (MP3) generada y aprobada por Juan José en la web | Web / hilo de skills (no se generó voz nueva en este lote) |
| Descargar los 10 MP3 | PC |
| Guardar guion y código en Supabase | PC, vía Supabase MCP (`execute_sql`) |
| Subir el audio (ingest) | PC lanza `curl`; recibe Modal |
| Renderizar | **Modal** (`noveka-render`) |
| Guardar el mp4 | Bucket privado `video-renders/<job_id>.mp4` |

## Pasos

1. **Jobs:** al aprobar el lote en la web se crean los `video_jobs` en `pending_script`.
2. **Voz:** cada video trae su MP3 y `tiempos.json` (tiempos por palabra). Descargar el MP3 a `render/preview/historias-lote-10/video-NN/audio.mp3`. Carpeta excluida de git; no subir audios al repo.
3. **Guion:** insertar en `video_scripts` (`job_id`, `version` 1, `script_json`, `voice_text`). Verificar con `md5`.
4. **Código:** insertar en `video_code` (`job_id`, `version` 1, `code`, `filename` = `NovekaVideo.tsx`, `props_json` = `{"hasAudio": true, "audioFile": "audio.mp3", "scenes": []}`). Verificar `md5(code)` contra el archivo local. Antes, typecheck de cada `NovekaVideo.tsx`.
5. **Estado:** pasar los jobs a `code_ready`.
6. **Ingest** (uno por video): `POST` multipart a `https://juancuellar0818--noveka-render-ingest.modal.run` con el header `x-ingest-token` (valor en `render/preview/.env.local`, variable `INGEST_TOKEN`; nunca imprimirlo), el campo `job_id` y el archivo `audio` (mp3). Respuesta esperada: `{"accepted":true,...}`.
7. **Modal:** sube el audio a `video-audio/<id>/audio.mp3`, pasa el job a `rendering`, escribe el código como `NovekaVideo.tsx` y renderiza (30 fps, 9:16) con props `{hasAudio, audioFile:"audio.mp3", scenes}`. Sube el mp4 y deja el job en `done`.
8. **Verificar:** consultar `video_jobs`; los 10 deben estar en `done` (`render_attempts` = 1). Tardó menos de 5 minutos en total.

## Estados

`pending_script → script_ready → code_ready → audio_uploaded → rendering → done / failed`

El ingest exige: estado en `script_ready`, `code_ready`, `audio_uploaded` o `failed`; `render_attempts` < 3; y script y código ya guardados. Si falla, queda en `failed` y se puede reintentar hasta 3 veces.

## Render local (solo pruebas)

Para ver un fotograma o probar sin Modal, desde `render/preview`:
`npx remotion still|render <archivo.tsx> NovekaVideo salida --browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe" --props='{...}'` con el audio en `render/preview/public/`. No es el camino de los videos finales.

## Reglas

Sin commit, push ni migraciones sin "sí" de Juan José. No subir claves ni audios. No publicar nada en redes.
