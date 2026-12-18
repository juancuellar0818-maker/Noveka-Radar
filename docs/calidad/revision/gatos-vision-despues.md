# Revisión visual DESPUÉS: gatos-vision (rehecho)

Material revisado: `tools/render-local/out/calidad/rehecho/gatos-vision/revision/` (`contact.png`, `clave-4_17`, `clave-8_63`, `clave-12_88`, `clave-16_93`, `clave-21_58`, `clave-26_58`), `plan.json` y `storyboard.md`. Comparado cuadro a cuadro con `out/calidad/revision/gatos-vision/` (revisión anterior: `docs/calidad/revision/gatos-vision.md`). No se vio el video.

Resumen: la rehecha corrige defectos puntuales que se veían (plano 6 apagado, cuadro vacío en 6,0 s, estela en los fotones, cierre literal), pero ninguno de los criterios cruza al siguiente escalón. La corrección de etiquetas del corte del ojo **no quedó bien**: los puntos se movieron pocos píxeles y siguen fuera de la parte que nombran. Mejora 5 (profundidad, grano, fondo unificado) y subtítulos no se tocaron, y son justo lo que más pesa en el promedio.

## 1. Puntajes antes / después

| Criterio | Antes | Después | Evidencia |
|---|---|---|---|
| Profundidad y capas | 2 | 2 | Sin cambios: clave-8_63, clave-21_58 y clave-12_88 siguen siendo formas planas sobre fondo liso; la retina sigue como tarjeta rectangular con esquinas redondeadas (clave-12_88); gato sin sombra de contacto ni paralaje (clave-26_58). |
| Luz y color | 3 | 3 | Mejora con sentido: retina y tapetum pasan a gris sin brillo antes del sello (clave-21_58; contact 20.0–23.5 s, antes con rayos encendidos). Sigue igual: plano 2 en azul marino más claro que el resto (clave-4_17 frente a clave-8_63), sin grano ni viñeta. |
| Calidad del movimiento | 3 | 3 | Mejora: fotones con estela de 5–6 puntos y destello en el tapetum (clave-16_93, clave-12_88); en 6.0 s ya hay globo con reflejo en vez de círculo punteado vacío. Sigue igual: línea roja horizontal suelta en 6.5 s (barrido del corte), cuadros borrosos con etiquetas ilegibles en 11.0 s y 14.5 s, sin anticipación ni follow-through visibles. Sube dentro del 3, no llega a 4. |
| Tipografía y legibilidad | 3 | 3 | Sin cambios (no se aplicaron): resaltado coral en palabras vacías ("se" en clave-4_17, "el" en clave-21_58, "sin" en clave-26_58); frases partidas ("De noche, sus pupilas se"); título del gancho casi transparente en 0.0 s; la línea guía de "tapetum lucidum" sigue cruzando el texto (clave-16_93). |
| Composición y encuadre | 3 | 3 | Mejora: gato del gancho ~25 % más grande (contact 0.0–2.0 s frente a la versión anterior). Sigue igual: el tercio inferior del gancho queda vacío; ojo en corte pegado al borde izquierdo (contact 9.5–10.5 s, clave-8_63); plano 2 con mitad de cuadro vacía arriba y abajo (clave-4_17). |
| Coherencia dicho/visto | 4 | 4 | Mejora: "sin nada de luz" ya se ve sin rayos y con retina/tapetum apagados (clave-21_58); los tres rayos aparecen desde "córnea" (contact 7.0–8.0 s, antes uno solo). **No corregido:** en clave-8_63 el punto de "córnea" está en el borde inferior de la barra verde del iris (≈236,745 px), no en el arco azul frontal; el de "cristalino" está a ≈388,790 px, **fuera** del óvalo del lente (borde derecho ≈370 px), igual que antes (≈388,717). En un formato que vende veracidad, esto impide subir a 5. |
| Riqueza de detalle | 2 | 2 | La estela de los fotones agrega algo (clave-16_93), pero bastones, conos, globo y gato siguen planos, sin textura, sin grano ni polvo en el haz (clave-12_88, clave-26_58). |
| Consistencia de marca | 3 | 3 | Sin cambios: chips, sello MITO y CTA con brillo azul constantes (clave-26_58); coral domina sobre zafiro, píldora de subtítulos sólida y no Liquid Glass, fondo del plano 2 fuera de #05070B/#0B0F17 (clave-4_17). |
| Gancho (0–3 s) y cierre | 4 | 4 | Mejora: cierre literal, los ojos pierden los brillos especulares a 28.0–28.5 s (antes quedaban dos puntos blancos) y el gato del gancho es más grande. Sigue: título casi invisible en 0.0 s y poco movimiento en el primer segundo; no llega a 5. |

**Promedio: antes 3,0 / 5 → después 3,0 / 5** (27/9 en ambos).

## 2. Qué mejoró

- Plano 6 coherente con la frase: rayos apagados y retina/tapetum en gris antes de MITO (clave-21_58).
- Sin cuadro vacío en 6.0 s: ya aparece el globo con reflejo.
- Tres rayos desde "córnea" (contact 7.0–9.5 s).
- Fotones con estela y destello de rebote en el tapetum (clave-16_93).
- Gato del gancho más grande (contact 0.0–2.0 s).
- Remate literal: sin brillos especulares al final (contact 28.0–28.5 s).

## 3. Qué sigue igual o empeoró

- **Etiquetas córnea/cristalino siguen mal ancladas** (clave-8_63): se reportó como corregido y no lo está. Es el error más grave del video porque contradice la promesa de veracidad.
- Línea roja horizontal suelta en 6.5 s.
- Cuadros borrosos con etiquetas ilegibles en 11.0 s y 14.5 s.
- Círculo hueco suelto arriba a la izquierda en clave-16_93 (≈180,305 px) y en contact 17.0–18.5 s.
- Línea guía de "tapetum lucidum" cruza el texto (clave-16_93).
- Retina como tarjeta rectangular (clave-12_88); plano 2 con fondo más claro (clave-4_17).
- Subtítulos: resaltado en palabras vacías y cortes a mitad de frase; título del gancho transparente en 0.0 s.
- Nada empeoró de forma visible.

## 4. Los 3 siguientes arreglos

1. **Anclar de verdad las etiquetas del corte del ojo y validarlo.** "córnea" al arco azul frontal (≈150,700 px en clave-8_63) y "cristalino" al centro del óvalo (≈300,815 px). Agregar al QA una prueba que verifique que el punto de cada etiqueta cae dentro de la caja de la parte que nombra, en el cuadro final del plano (no en coordenadas sin la transformación de cámara). Impacto alto, esfuerzo bajo, render ~0 %.
2. **Cerrar las transiciones sucias que quedan.** Quitar la línea roja de 6.5 s (o volverla un barrido de luz suave), ocultar etiquetas antes del desenfoque de 11.0 s y 14.5 s y limitar el blur a 4–6 cuadros, borrar los círculos huecos del plano 5 y separar la línea guía de "tapetum lucidum" del texto. Impacto alto, esfuerzo bajo, render ~1 % (estimado).
3. **Subtítulos y título con jerarquía** (mejora 3 pendiente). Resaltar la palabra ancla de `plan.json` (pupilas, córnea, bastones, tapetum, luz), cortar por frase con sentido y título del gancho opaco desde el cuadro 0. Es lo que más mueve Tipografía y Gancho. Impacto alto, esfuerzo bajo, render 1–2 % (estimado).

Después de estos tres, la mejora 5 (grano, viñeta, fondo del plano 2 unificado, sombra de contacto, píldora Liquid Glass) es la única que puede subir Profundidad, Luz, Detalle y Marca, que hoy sostienen el promedio en 3,0.

## Nota posterior a la revisión (mismo día)

Esta revisión se hizo sobre el primer render. Los puntos de las etiquetas "córnea" y "cristalino" estaban fuera de la cámara con zoom del plano; se corrigió pasándolos a pantalla con la misma cámara y se volvió a renderizar. En el cuadro clave `clave-8_63` nuevo, el punto de "córnea" cae sobre el arco azul frontal y el de "cristalino" dentro del óvalo del lente. Esta corrección no se volvió a puntuar con Opus: el puntaje de Coherencia (4) se deja como lo dio la revisión, sin subirlo.
