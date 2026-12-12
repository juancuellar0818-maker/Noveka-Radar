# Paso 4 · Guion y skills (copias, solo historias)

Las skills de main **no se tocaron** (`.claude/skills/` es igual a la etiqueta `motion-graphics-v-final-aprobado`). Las copias están en `skills/explorar-historias-2.5d/`, fuera de `.claude/skills/`, para que no se carguen solas. Cada copia es la skill original completa, con una sección "Historias 2.5D" arriba que manda solo para historias.

| Copia | Qué agrega |
| :-- | :-- |
| `guion-historias25d` | Historia primero (nombre, oficio, lugar y un conflicto que se ve). Noveka en máximo 2 frases y solo dentro del giro, contado por alguien del reparto. Cuarta pared exacta después del clímax: "Sí, así lo armaron. Link en la bio.". Cada beat con zona, qué se ve, por qué, cámara, hora y transición. Color script frío → cálido. 8 a 11 beats, 85 a 110 palabras |
| `diseno-historias25d` | Storyboard obligatorio con reglas de cámara (4 zonas o más, ningún plano quieto de más de 4 s, transiciones motivadas, sin fundidos). Reglas de encuadre vertical y de vistas (nunca de espalda). Animación al largo exacto del beat. Subtítulos que no tapan caras. Recetas sin caché. ADN contra los últimos 10 |
| `marketing-historias25d` | Brief de historia con protagonista, reparto, objeto clave, giro y receta del set. Cierre con cuarta pared. Rotación por ADN y reparto colombiano variado |

## Recetas y ADN (código)

- `tools/render-local/src/historia25d/receta.ts`: 4 recetas de paleta para el local (menta, terracota, amarillo-pueblo, durazno). Salen de la semilla o de `"receta"` en el storyboard. El set, los personajes y los props se arman desde código en cada render; no se guarda ningún modelo ni plano renderizado.
- `adnHistoria` y `compararAdn` en `reporte.ts`. El ADN incluye nicho, receta, protagonista, reparto, zonas, secuencia de cámara, transiciones, color script, gestos y props.
- `node historia25d.mjs video <json>` compara ese ADN con los últimos 10 videos (`tools/render-local/estado/historial-historia25d.json`, fuera de git) y escribe `metricas.json`. Si una parte se parece más de 20 %, la marca para cambiarla. También corre la similitud de cuadros (`render/preview/tools/similitud.mjs`) contra esos videos. Con `--sin-historial` el video no entra a la rotación.
- No se escribe nada en Supabase: `metricas.json` queda en disco. Ni el flujo n8n ni las columnas de `video_briefs`/`video_jobs` se tocaron.

## Referencia de acabado

`docs/explorar-historias-2.5d/referencia-acabado/` es una copia de `docs/anuncio-pro-v1/` (main sigue intacto). `ACABADO-HISTORIAS.md` explica qué se toma igual del Anuncio Pro v1 y qué cambia para un tono cálido: paleta de la luz del lugar, color script, una sola capa de texto, más respiración y cierre con cuarta pared.
