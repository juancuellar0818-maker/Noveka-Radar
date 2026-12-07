# Plan: Estudio de Video automático (borrador, nada aplicado)

Se mantiene el flujo de hoy: Juan José dice "haz los videos" en una sesión de Claude Code, que usa las 3 skills (marketing, guion, diseño) y la API de ElevenLabs (voz Liam, plan gratis). Lo nuevo es lo que pasa **después**: el audio llega a Supabase y el render arranca solo.

## 1. Cómo llega el audio sin llave de servicio
Endpoint nuevo `ingest` en `render/render_app.py` (ya escrito, **sin desplegar**):

1. La sesión de Claude Code guarda guion y código en Supabase (por el conector SQL, como hoy). El trabajo queda en `script_ready`/`code_ready`.
2. La sesión envía el mp3 por POST a `ingest` con el header `x-ingest-token`.
3. Modal valida el token, que el trabajo exista, que tenga guion y código, que el archivo sea un mp3 de máximo 25 MB y que no pase de 3 intentos.
4. Modal (que sí tiene la llave de Supabase, en su secreto) sube el audio a `video-audio/<jobId>/audio.mp3`, pasa el trabajo a `rendering` con claim atómico y lanza el render.
5. Al terminar, Modal lo deja en `done` y la web lo muestra con reproductor.

Los tiempos por palabra no necesitan subirse: ya van incrustados en el código del video.

No hace falta pg_net, Vault ni triggers. La llave de Supabase nunca sale de Modal.

### Qué le toca a Juan José
- Redesplegar Modal: `modal deploy render_app.py` (desde `render/`).
- Crear un token aleatorio nuevo **`INGEST_TOKEN`**, distinto de `RENDER_TOKEN`, y agregarlo al secreto `noveka-render` de Modal. Solo permite este paso, no da acceso a la base.
- Guardar el mismo token en un archivo local ignorado por git (`render/preview/.env`) para que la sesión lo lea sin mostrarlo.
- Pasarme la URL del endpoint `ingest` que muestre Modal al desplegar.

### Seguridad
- Token comparado en tiempo constante; sin él responde 401.
- El token solo permite subir un mp3 a un trabajo que ya tiene guion y código, y lanzar su render (máx. 3 intentos).
- Nada de esto entra al front ni al repo.

## 2. Cambios en la web (después de aprobar)
- Quitar la subida de audio y cualquier mención del audio.
- El botón Renderizar queda solo para reintentar un trabajo `failed`.
- Trabajos en `done`: solo reproductor y descarga (ya hecho).
- Botón **Subir video** para MP4 ya hechos. Necesita esta política:

```sql
-- BORRADOR, NO APLICADO
create policy "renders_upload_team" on storage.objects for insert to authenticated
  with check (bucket_id = 'video-renders' and is_noveka_team());
```

## 3. Tiempo real
`video_jobs` ya está en `supabase_realtime` y la política de lectura es correcta. Se añadió respaldo en `VideoStudioApp.tsx`: relectura silenciosa cada 6–20 s mientras haya trabajos en curso y al volver a la pestaña. Con esto no hace falta el botón Actualizar.

## 4. Cuota
ElevenLabs gratis: 10.000 caracteres al mes. Hoy van 8.718; se reinicia el 5 de enero de 2027. Un lote de 5 gasta unos 2.500.
