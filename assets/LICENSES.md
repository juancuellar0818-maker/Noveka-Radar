# Licencias de assets (videos de Noveka)

Regla: solo assets CC0 o propios, sin costo. Cada asset nuevo se registra aquí antes de usarse.

| Asset | Dónde está | Origen | Licencia | Notas |
|---|---|---|---|---|
| 60 objetos 3D por nicho (pan, croissant, taladro, celular, olla, etc.) | `tools/render-local/src/pro/objetos.js` | Modelados por procedimiento en three.js por Noveka | Propio | Sin descargas. Ver lista en `src/pro/catalogo.js` |
| Elementos hero (cinta, partículas, líquido, tela, grid, anillos, prismas) | `tools/render-local/src/pro/AnuncioPro3D.tsx` | Procedimiento three.js | Propio | |
| Fichas e iconos (chat, calendario, campana, carrito, engranaje) | `tools/render-local/src/lib3d/comun.tsx` | Formas propias extruidas | Propio | |
| Archivo Black | npm `@fontsource/archivo-black` 5.3.1 | Omnibus-Type (Google Fonts) | SIL OFL 1.1 | Display sans pesada |
| Instrument Serif (itálica) | npm `@fontsource/instrument-serif` 5.3.1 | Instrument (Google Fonts) | SIL OFL 1.1 | Palabra clave |
| Efectos de sonido (whoosh, whoosh2, tick, riser, impacto) | `render/remotion/public/sfx/` (genera `tools/render-local/sfx.mjs`) | Síntesis por fórmulas | Propio | Semilla fija |
| Grano de película | `render/remotion/public/fx/grano-*.png` (genera `sfx.mjs`) | Ruido generado | Propio | |
| Entorno de reflejos | `three/examples/jsm/environments/RoomEnvironment.js` | three.js | MIT | Generado en tiempo de render |
| Voces | `render/preview/voces/*/voz.mp3` | ElevenLabs (cuenta de Noveka) | Uso según plan de ElevenLabs | No es asset gráfico; se lista por completitud |
| Música: pulso, ambiente, tension (60 s c/u) | `tools/render-local/public/musica/` (genera `tools/render-local/musica.mjs`) | Síntesis por fórmulas, semilla fija | Propio | Se elige una por video sin repetir la del anterior |
| ffmpeg (herramienta, no asset) | npm `ffmpeg-static` 5.3.0, dependencia local de `tools/render-local` | FFmpeg | GPL-3.0 (binario) | Solo se usa como programa para mezclar y medir audio; no se distribuye dentro de los videos |

## Blender 5.3.1 (herramienta local, solo rama experimento/blender)

- Origen: https://download.blender.org/release/Blender5.3/blender-5.3.1-windows-x64.zip (sha256 7545c1e6…8005, verificado).
- Licencia: GPL v2 o posterior. Se usa como herramienta de render; lo que produce (imágenes, escenas creadas por nuestros scripts) es nuestro.
- Ubicación: `tools/render-local/blender/` (portable, fuera de git).
