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

## Datos curiosos: referencias para entender (sin imágenes copiadas), 2026-12-18

Las ilustraciones de `tools/render-local/src/dato/temas/` (gato, ojo en corte, retina, tapetum; hoja, célula, cloroplasto, tilacoides) son dibujos vectoriales propios, hechos con código desde cero. No se descargó, copió ni calcó ninguna imagen. Estas fuentes solo se leyeron para entender la anatomía y el mecanismo; las citas exactas están en la `ficha` de cada storyboard (`tools/render-local/storyboards/datos/*.json`).

- Visión del gato: Woodgreen Pets Charity, PetMD (revisado por veterinario, feb. 2026), MSD Veterinary Manual (versión para dueños), Wikipedia (Tapetum lucidum, Lens, Cornea, Cat senses; texto CC BY-SA, solo consultado).
- Hojas verdes: John Innes Centre (blog, 2019), The Open University – OpenLearn, WebExhibits "Causes of Color", CUNY City Tech OpenLab, OpenStax Biology 2e 8.1 (CC BY 4.0, solo consultado), NASA Science (luz visible).
- Música y efectos: sintetizados en local por `tools/render-local` (propios).

## Datos vectoriales (skill `diseno-datos`), 2026-12-21

| Asset | Dónde está | Origen | Licencia | Notas |
|---|---|---|---|---|
| Archivo (variable) | npm `@fontsource-variable/archivo` 5.3.1 | Omnibus-Type (Google Fonts) | SIL OFL 1.1 | Títulos y marca |
| JetBrains Mono | npm `@fontsource/jetbrains-mono` 5.3.1 | JetBrains (Google Fonts) | SIL OFL 1.1 | Etiquetas y contadores |
| Ilustraciones de `videos-datos/plantas-verdes` | `tools/render-local/videos-datos/plantas-verdes/` | SVG dibujado con código para este video | Propio | Nada calcado ni tomado de la referencia de estilo |
| Música "Envision" | `assets/audio/manifest.json` | Kevin MacLeod, incompetech.com | CC BY 4.0 | **Exige crédito en la publicación** |
| Video de referencia de estilo | Solo local, fuera de git | Terceros | Sin licencia | Solo para medir el estilo; nada de él entra a los videos |
