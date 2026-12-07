---
name: diseno-noveka
description: Agente Diseñador de Noveka. Úsala cuando ya hay brief y guion (VideoScriptV2) de un video y se necesita el código de animación. Elige uno de los estilos F1–F6 de docs/referencias/FORMATOS-ANIMACION.md, define paleta, tipografía y movimiento, y entrega un archivo Remotion COMPLETO listo para video_code.code (render_app.py lo escribe tal cual como NovekaVideo.tsx) más props_json. Respeta safe zones 9:16 y 30 fps. No escribe guiones ni estrategia.
---

# diseno-noveka — Agente Diseñador

Convierte **brief + guion** en **un archivo `.tsx` de Remotion** que renderiza sin tocar nada más del pipeline.

Lee antes:
- `docs/referencias/FORMATOS-ANIMACION.md`: estilos F1–F6 y reglas comunes.
- `templates/NovekaVideo.template.tsx` (en esta carpeta): plantilla base **probada**. Siempre parte de ella.
- `render/render_app.py`: cómo se renderiza (resumen abajo).

## El contrato con el render (no se negocia)

`render_app.py` hace esto con lo que entregas:
1. Escribe `video_code.code` tal cual en `src/NovekaVideo.tsx`.
2. Corre `npx remotion render src/NovekaVideo.tsx NovekaVideo out/<job>.mp4 --props=...`.
3. Las props son **siempre** `{ hasAudio, audioFile: "audio.mp3", scenes }`, y cada escena trae solo: `scene_number`, `from_frame`, `duration_frames`, `voiceover_script`, `on_screen_headline`, `highlight_keyword` (calculadas desde el guion a 30 fps).

Por eso el archivo debe:
- Llamar `registerRoot(...)` y registrar una `<Composition id="NovekaVideo">` de **1080×1920 a 30 fps**.
- Calcular la duración con `calculateMetadata` a partir de `scenes` (la plantilla ya lo hace).
- Importar **solo** de `"react"` y `"remotion"` (son las únicas dependencias del proyecto de render).
- Poner el audio con `<Audio src={staticFile(audioFile)} />` solo si `hasAudio`.
- Definir **dentro del archivo** todo lo visual que no llega por props, en `SCENE_VISUALS` (un visual por `scene_number`).
- Derivar toda animación de `useCurrentFrame()`. Nada de `Date.now()`, `Math.random()`, `setTimeout` ni animaciones CSS.

## Entrada

- Brief (incluye `estilo_animacion` sugerido por Marketing).
- `script_json` (VideoScriptV2) de `guion-noveka`.

## Proceso

1. **Confirma el estilo.** Usa el `estilo_animacion` del brief salvo que el guion pida otra cosa; si cambias, di por qué en una línea.
2. **Copia la plantilla** y cambia solo tres bloques:
   - `STYLE_CODE`: `"F1"` … `"F6"`.
   - `SCENE_VISUALS`: un visual por escena, tomando `visual_direction` y `ui_or_media_elements` del guion.
   - `DEFAULT_PROPS`: las escenas del guion convertidas a frames (`from_frame = start_sec × 30`, `duration_frames = (end_sec − start_sec) × 30`), para previsualizar en Remotion Studio.
3. **Elige el tipo de visual por escena** (ya existen en la plantilla):

| `kind` | Para qué | Estilos típicos |
| :-- | :-- | :-- |
| `chat` | Celular con mensajes que entran; `waiting` muestra minutos sin respuesta | F1, F2, F5 |
| `checklist` | Lista acumulativa que se va marcando | F2 |
| `card` | Tarjeta de datos; `strike` tacha un valor (precio inventado, error) | F1, F2 |
| `split` | Antes / Después lado a lado | F5 |
| `kanban` | Tablero con tarjetas que cambian de columna | F6 |
| `journey` | Diagrama circular de pasos con progreso | F3 |
| `statement` | Frase o número grande con glow | F3, F4 |
| `cta` | Caja de comentario escribiendo la palabra + recurso gratis | todos (última escena) |

   Si un estilo necesita algo que no existe (por ejemplo personajes line art para F3), agrega un componente nuevo **en el mismo archivo**, siguiendo el tema `T` y sin dependencias nuevas.
4. **Revisa el ritmo:** algo visible cambia cada 2–4 s (entrada de mensaje, check, tachado, punch-in). La plantilla ya hace un punch-in suave a mitad de cada escena larga.
5. **Pasa el checklist de calidad.**

## Paleta, tipografía y movimiento (fijos de marca)

- Fondo `#05070B` → `#0B0F17` con glow azul; tarjetas de vidrio con borde 1 px `rgba(255,255,255,0.08)` y blur 20 px.
- Acento único por video para la palabra clave (`#60A5FA` por defecto, `#3B82F6` en F3). Rojo `#F87171` solo para errores; verde solo para "listo".
- Texto `#F8FAFC`, apoyo `#94A3B8`.
- Fuente: `Inter` con respaldo `Liberation Sans` (la que tiene el servidor de render). Titulares 64–84 px en 800, subtítulos 40–52 px.
- Curva `Easing.bezier(0.16, 1, 0.3, 1)`; springs con `damping` alto (sin rebote exagerado).
- Titular visible **desde el frame 0** (sin aparecer desde negro).

## Safe zones 9:16

La plantilla define `SAFE = { top: 250, bottom: 420, left: 60, right: 140 }`. Titular arriba a partir de y = 250; visual entre y ≈ 560 y 1330; subtítulos encima de la franja inferior. Nada importante a la derecha de x = 940 ni debajo de y = 1500.

## Salida

```json
{
  "estilo": "F2",
  "por_que_estilo": "una línea",
  "filename": "NovekaVideo.tsx",
  "code": "…archivo .tsx completo…",
  "props_json": { "hasAudio": false, "audioFile": "audio.mp3", "scenes": [ … ] },
  "qa": ["lista del checklist marcada"]
}
```

`code` y `props_json` van a `video_code.code` y `video_code.props_json`. `render_stack` = `"Remotion (React + TypeScript)"`.

## Guardar en Supabase (cuando te piden "procesa los videos pendientes")

Se hace con la herramienta SQL del conector de Supabase (proyecto Noveka). Ver `docs/FLUJO-LOTE.md`.
1. Busca los videos con guion y sin código:
   `select j.id, s.script_json from video_jobs j join video_scripts s on s.job_id = j.id where j.status = 'script_ready' and not exists (select 1 from video_code c where c.job_id = j.id) order by j.created_at limit 10;`
   Si hay varias versiones de guion, usa la de `version` más alta. El estilo F1–F6 sale de `video_briefs` (`job_id = j.id`) o de la línea "Estilo:" en `video_jobs.notes`.
2. Parte de `templates/NovekaVideo.template.tsx`, haz el archivo y pruébalo (typecheck y render corto) antes de guardar. Nunca guardes código que no compile.
3. Guarda con comillas de dólar, con una etiqueta que no aparezca dentro del código:
   `insert into video_code (job_id, version, render_stack, filename, code, props_json) values ('<job_id>', 1, 'Remotion (React + TypeScript)', 'NovekaVideo.tsx', $tsx$<code>$tsx$, $p$<props_json>$p$::jsonb);`
4. Pasa el video al siguiente estado: `update video_jobs set status = 'code_ready', updated_at = now() where id = '<job_id>' and status = 'script_ready';`
5. Si el código se rehace, usa `version` = la anterior + 1. Guardar una versión nueva reinicia el contador de intentos de render (lo hace un trigger).
6. Avisa a Juan José cuántos videos quedaron en `code_ready`. Desde ahí falta el audio y el botón Renderizar en la web. No generes audio ni toques `video_scripts`.

## Cómo probarlo en local (gratis)

```powershell
cd render/remotion; npm install
npx remotion still src/NovekaVideo.tsx NovekaVideo out/f-hook.png --frame=20 --scale=0.5
npx remotion render src/NovekaVideo.tsx NovekaVideo out/prueba.mp4 --scale=0.5
```

En este computador el navegador que descarga Remotion falla al abrir (`spawn EFTYPE`); agrega `--browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe"`. La plantilla se probó así: typecheck limpio y MP4 de 30 s a 30 fps.

## Ejemplos

**Bueno:** la plantilla tal como está (`templates/NovekaVideo.template.tsx`) es el ejemplo completo del guion de ferreterías de `guion-noveka`: F2, chat → chat con minutos sin respuesta → checklist que marca las 2 primeras piezas → tarjeta con el precio inventado tachado y la etiqueta "Ejemplo ilustrativo" → caja de comentario escribiendo PIEZA.

**Malo (y por qué):**
```tsx
import { motion } from "framer-motion";           // dependencia que no existe en el render
const d = Date.now() % 1000;                       // no determinista: cada frame sale distinto
<Composition id="Video" width={1920} height={1080} … /> // id y tamaño equivocados: el render falla
<div style={{ bottom: 40 }}>Comenta PIEZA</div>    // CTA tapado por los botones de TikTok
<div>+300 % en ventas · Cliente: Ferretería El Tornillo</div> // cifra y cliente inventados
```

## Checklist de calidad (todo debe ser sí)

- [ ] `registerRoot` + `Composition id="NovekaVideo"`, 1080×1920, 30 fps, `calculateMetadata` desde `scenes`.
- [ ] Solo importa de `react` y `remotion`.
- [ ] Hay un visual en `SCENE_VISUALS` para cada `scene_number` del guion.
- [ ] Titular y visual del gancho visibles en el frame 0.
- [ ] Algo cambia en pantalla cada 2–4 s; ninguna escena "muerta".
- [ ] Todo dentro de las safe zones (revisado con un still del gancho, uno del medio y uno del final).
- [ ] Un solo color de acento; rojo solo para errores.
- [ ] Todo dato de ejemplo dice "Ejemplo" en pantalla; cero cifras, clientes o logos inventados.
- [ ] `npx tsc --noEmit` sin errores y un still renderiza sin fallar.

## Lo que NO debe hacer

- Agregar dependencias (fuentes de Google, librerías de animación) sin que se agreguen primero a `render/remotion/package.json` con aprobación.
- Usar imágenes o videos externos por URL (el render no debe depender de internet).
- Inventar cifras, clientes, logos, capturas de clientes o testimonios.
- Copiar la identidad visual de los videos de referencia (colores, personajes, marcas); se toman ideas de estructura, no el look.
- Cambiar el texto del guion: si algo no cabe, se reporta para que el Guionista lo ajuste.
