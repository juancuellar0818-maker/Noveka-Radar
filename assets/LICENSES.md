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
| Música | (pendiente) | — | — | Aún no hay pista. Cuando se agregue: CC0 o propia, registrar aquí |
