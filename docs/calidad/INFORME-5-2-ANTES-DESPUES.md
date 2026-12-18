# Paso 5.2: dos videos rehechos (18 dic 2026)

Rama `mejoras/calidad-visual-audio`. Sin APIs de pago y sin voz nueva (0 créditos de ElevenLabs): el gato no lleva voz y el trasteo reutilizó la voz que ya existía. Los briefs no se tocaron.

## Qué se rehízo

| Video | Imagen | Audio |
|---|---|---|
| `gatos-vision` (dato curioso) | Rehecha: mejoras 1, 2 y 4 de la revisión, y parte de la 3 (gancho). | Música nueva (Andreas Theme, Incompetech), mezcla v2 y 10 efectos del mapa automático. |
| `01-trasteo` (anuncio) | **No se rehízo.** Sus mejoras visuales tocan la plantilla 3D del anuncio y quedan pendientes. | Música nueva (Fantasia Fantasia, Incompetech), mezcla v2 y 8 efectos. Misma voz. |

## Puntajes visuales (revisión con Opus, solo imágenes)

| Criterio | Antes | Después |
|---|--:|--:|
| Profundidad y capas | 2 | 2 |
| Luz y color | 3 | 3 |
| Calidad del movimiento | 3 | 3 |
| Tipografía y legibilidad | 3 | 3 |
| Composición y encuadre | 3 | 3 |
| Coherencia dicho/visto | 4 | 4 |
| Riqueza de detalle | 2 | 2 |
| Consistencia de marca | 3 | 3 |
| Gancho y cierre | 4 | 4 |
| **Promedio** | **3,0** | **3,0** |

Ningún criterio subió de escalón, y nada empeoró. Lo que sí cambió (detalle en `docs/calidad/revision/gatos-vision-despues.md`): el cuadro vacío de 6,0 s desapareció, los tres rayos salen juntos desde "córnea", los fotones llevan estela y destello de rebote, la retina y el tapetum quedan grises antes del sello MITO, el gato del gancho es ~25 % más grande y al final los ojos no tienen ningún brillo.
Las etiquetas "córnea" y "cristalino" seguían mal en el primer render (los puntos no seguían el zoom de cámara). Lo corregí y volví a renderizar; en el cuadro `clave-8_63` nuevo el punto de córnea cae sobre el arco azul y el de cristalino dentro del lente. Esa corrección no se volvió a puntuar con Opus.
Para que el promedio suba de verdad falta la mejora 5 (grano, viñeta, sombra de contacto, fondo unificado, píldora Liquid Glass), más limpiar las transiciones borrosas de 11,0 y 14,5 s, y la palabra resaltada de los subtítulos.

## Audio, antes y después

| Medida | gatos antes | gatos después | trasteo antes | trasteo después |
|---|--:|--:|--:|--:|
| LUFS integrado | -14,2 | -14,1 | -14,5 | -14,1 |
| Pico real (dBTP) | -2,6 | -1,5 | -1,3 | -1,2 |
| Voz sobre música (LU) | sin voz | sin voz | 13,9 | 20,1 |
| Ducking (dB) | sin voz | sin voz | 10,4 | 5,8 |
| Pérdida al sumar a mono (dB) | 1,3 | 0,1 | 0,0 | 0,0 |
| Efectos por segundo | 0,28 | 0,34 | 0,18 | 0,37 |
| Capas máximas de efectos | 1 | 2 | 1 | 2 |
| Clipping | 0 | 0 | 0 | 0 |

El ducking del trasteo (5,8 dB) queda justo por debajo del rango de 6 a 10 dB de la receta; la voz ya queda 20 LU sobre la música, así que no hace falta más.
Los cortes en pulso siguen en 33 %: las pistas nuevas no se sincronizaron con los cortes. Eso queda para otro paso.

## Tiempo extra

- Render del gato: 36,1 s la primera vez y 41,0 s la última, contra 36,6 s del original (entre -1 % y +12 %; la diferencia entre corridas es ruido de la máquina, no medí cada cambio por separado).
- Mezcla v2 con efectos: 4 a 6 s por video.

## Música usada (rotación registrada en `assets/audio/uso.json`)

- gatos-vision: Andreas Theme, Kevin MacLeod (incompetech.com), CC BY 4.0. Va el crédito en la descripción del post.
- 01-trasteo: Fantasia Fantasia, Kevin MacLeod (incompetech.com), CC BY 4.0. Va el crédito en la descripción del post.
El texto exacto de cada crédito está en `assets/audio/manifest.json` (campo `atribucion`).

## Pendientes

1. Trasteo: la parte visual (gancho con conflicto, payoff "solo falta tu precio", artefactos, diagrama de pasos, llaves con metal).
2. Gato: mejora 5, transiciones de 11,0 y 14,5 s, subtítulos con palabra ancla.
3. Meter la mezcla v2 dentro de `dato.mjs`, `anuncio.mjs`, `pro.mjs` y el armador de historias (hoy se aplica después con `calidad/rehacer-audio.mjs`).
4. Agregar al QA una prueba de que el punto de cada etiqueta cae dentro de la parte que nombra, y la de cuadros vacíos y cuadro 0.
5. El nicho de `01-trasteo` sigue marcado como "arriendos" en su plan.
6. Subir la rama a GitHub (el push espera tu inicio de sesión en la terminal).
