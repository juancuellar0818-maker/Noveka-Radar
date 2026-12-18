# Revisión visual: gatos-vision

Formato: dato curioso, serie "Mito o verdad", 29,15 s, sin voz (música y efectos). Render base medido: 36,6 s en la RTX 4060 (1,25 s de render por segundo de video).
Material revisado: `contact.png` (cuadro cada 0,5 s), `clave-4_17`, `clave-8_63`, `clave-12_88`, `clave-16_93`, `clave-21_58`, `clave-26_58`, `plan.json`, `storyboard.md`, `ficha-visual.md`, `metricas.json`. No se vio el video.

Resumen: la historia visual está bien pensada (gato → pupila → corte → retina → tapetum → sin luz → gato, con bucle) y el tema real se ve el 100 % del tiempo. Lo que la baja es ejecución: dos etiquetas apuntan a la parte equivocada del ojo, hay cuadros vacíos o ilegibles en tres transiciones, el plano 6 sigue mostrando la retina iluminada mientras dice "sin nada de luz", y todo es vector plano sin textura ni profundidad.

## 1. Puntajes

| Criterio | Puntaje | Evidencia | Por qué |
|---|---|---|---|
| Profundidad y capas | 2 | clave-8_63, clave-12_88, contact 2.5–5.5 s | Casi todo vive en un solo plano: el ojo en corte y la capa de retina son formas planas sobre fondo liso; solo el gato (clave-26_58) tiene luz de borde y un haz de ventana, pero sin paralaje ni sombra de contacto contra el piso. |
| Luz y color | 3 | clave-16_93, clave-26_58, clave-4_17 | El tapetum turquesa con bloom y los bastones que se encienden sí tienen luz que significa algo; pero los planos 2–4 tienen luz genérica, sin grano, y el plano 2 usa un azul marino más claro que el resto (clave-4_17 frente a clave-8_63), lo que rompe la continuidad. |
| Calidad del movimiento | 3 | contact 6.0 s, contact 11.0 s, contact 14.5 s, contact 3.0→4.0 s | La pupila que se abre y el apagado gradual de los rayos (contact 20.0→23.5 s) tienen buen ritmo, pero hay un cuadro casi vacío con un círculo punteado (6.0 s), una línea horizontal suelta (6.5 s) y dos cuadros borrosos con etiquetas ilegibles (11.0 y 14.5 s); los fotones del plano 5 son puntos que flotan sin trayectoria ni peso. |
| Tipografía y legibilidad | 3 | contact 0.0 s, clave-16_93, clave-4_17, clave-21_58 | Los subtítulos en píldora son grandes y legibles, pero el resaltado coral cae en palabras vacías ("se", "el", "la") en vez de la palabra clave; el título del gancho arranca casi transparente en 0.0 s; la línea guía de "tapetum lucidum" atraviesa el propio texto de la etiqueta (clave-16_93); las frases se parten a mitad ("De noche, sus pupilas se"). |
| Composición y encuadre | 3 | contact 0.0 s, clave-4_17, clave-21_58, clave-12_88 | La retina llena bien el ancho (clave-12_88), pero en el gancho el gato es pequeño y el tercio inferior queda negro, en el plano 2 sobra la mitad del cuadro arriba y abajo, y en los planos 3 y 6 el ojo queda cortado contra el borde izquierdo (contact 9.5–10.5 s, clave-21_58). |
| Coherencia dicho/visto | 4 | clave-8_63, clave-21_58, contact 8.0–10.0 s | Cada frase tiene su imagen en el momento justo (pupila, córnea, retina, tapetum), pero la etiqueta "córnea" apunta a la barra verde del iris y la de "cristalino" a un punto vacío del humor vítreo (clave-8_63); además en clave-21_58 dice "sin nada de luz" y la retina y el tapetum siguen brillando con tres rayos visibles. En un formato que vende veracidad, esto pesa. |
| Riqueza de detalle | 2 | clave-4_17, clave-12_88, clave-26_58 | Las fibras del iris son el único microdetalle real; bastones, conos, globo ocular y gato son formas planas sin textura, sin grano y sin partículas (el polvo del haz de la ventana daría mucho). |
| Consistencia de marca | 3 | clave-26_58, clave-4_17, clave-21_58 | Chips "noveka" + "Mito o verdad", sello MITO y CTA con brillo azul (clave-26_58) son constantes; pero el coral domina sobre los acentos zafiro, la píldora de subtítulos es sólida y no Liquid Glass, y el fondo del plano 2 se sale de #05070B/#0B0F17. |
| Gancho (0–3 s) y cierre | 4 | contact 0.0–2.0 s, contact 26.5–28.5 s, clave-26_58 | El cuadro 0 ya tiene gato, ojos que brillan y pregunta, y el cierre vuelve al gato y apaga el brillo (buen bucle con CTA claro); le falta fuerza al arranque: gato pequeño, título casi invisible en 0.0 s y poco movimiento en el primer segundo. |

**Promedio: 3,0 / 5**

## 2. Las 5 mejoras de mayor impacto (ordenadas por impacto/esfuerzo)

Costos de render estimados (no medidos), sobre la base de 36,6 s, con la regla práctica de la rúbrica.

1. **Corregir la exactitud del corte del ojo (planos 3 y 6).**
   Qué hacer: en el plano 3 (6,2–11,05 s) mover el punto de la etiqueta "córnea" al arco azul claro frontal y el de "cristalino" al óvalo del lente (hoy apuntan al iris verde y al vacío, clave-8_63); mostrar los tres rayos desde que aparece "córnea" (~6,9 s), no uno solo hasta 9,5 s. En el plano 6 (19,15–24 s) apagar del todo los rayos hacia 21,4 s ("luz,") y bajar retina y tapetum a gris sin brillo antes de que caiga MITO; hoy en clave-21_58 siguen encendidos.
   Impacto: alto. Esfuerzo: bajo. Costo de render: ~0 % (solo coordenadas y tiempos).

2. **Eliminar los cuadros muertos y borrosos de las transiciones.**
   Qué hacer: en 6,0–6,5 s el cuadro queda vacío con un círculo punteado y una línea suelta; cambiar por un corte de coincidencia: el iris del plano 2 se encoge y queda como el iris en corte del plano 3 (morphing de 8–10 cuadros). En 11,0 s y 14,5 s el desenfoque deja etiquetas ilegibles: ocultar etiquetas antes de la transición y limitar el blur a 4–6 cuadros. Quitar los círculos huecos sueltos de clave-16_93 (arriba a la izquierda) y de contact 17.0–18.5 s.
   Impacto: alto. Esfuerzo: bajo-medio. Costo de render: ~1 % (estimado; menos blur de pantalla completa puede incluso bajarlo).

3. **Gancho más fuerte y texto con jerarquía.**
   Qué hacer: en el plano 1 (0–2,15 s) agrandar el gato para que los ojos queden en el tercio superior centrado y el cuerpo llene hasta ~70 % del alto; título a opacidad completa desde el cuadro 0 (entrada por desenfoque de máximo 4 cuadros); empuje de cámara a los ojos más marcado con anticipación (retrocede 2 % y luego entra). En todo el video, resaltar en coral la palabra ancla de `plan.json` (pupilas, córnea, bastones, tapetum, luz) y no la palabra que suena; cortar subtítulos por frase con sentido ("De noche, / sus pupilas se abren"); separar la línea guía de "tapetum lucidum" para que no cruce el texto.
   Impacto: alto. Esfuerzo: bajo. Costo de render: 1–2 % (estimado).

4. **Fotones con trayectoria y rebote visible (planos 4 y 5).**
   Qué hacer: de 15,5 a 18,9 s, cada fotón con estela corta (5–6 cuadros) que baja por un bastón, destello al tocar el tapetum y sube por el mismo bastón, que se enciende una segunda vez con un pulso más fuerte (follow-through). Destacar un fotón "héroe" que se sigue de principio a fin. Así se ve "devuelve la luz" en vez de puntos que flotan (clave-16_93).
   Impacto: alto. Esfuerzo: medio. Costo de render: 3–5 % (estimado).

5. **Profundidad y textura 2D en todo el video.**
   Qué hacer: grano fino y viñeta suave en todos los planos; unificar el fondo del plano 2 a #05070B–#0B0F17; en el plano 1 y 7, paralaje de tres capas (ventana, gato, piso), sombra de contacto del gato y polvo en el haz de la ventana; en el ojo en corte, degradado radial con luz de borde y reflejo húmedo de la córnea; la retina como capa curva de tejido y no como tarjeta rectangular con esquinas redondeadas (clave-12_88); píldora de subtítulos en Liquid Glass (borde de 1 px translúcido).
   Impacto: medio. Esfuerzo: medio. Costo de render: 5–10 % (estimado; el desenfoque de capas es lo más caro).

Opcional, después de las cinco anteriores: globo ocular en 3D para el plano 3 (ver tabla por plano).

## 3. Se queda simple a propósito

- **El gato en vector cartoon (planos 1 y 7).** Es el personaje de la serie y funciona como bucle; un gato 3D con pelaje costaría mucho render y no explica el mecanismo. Solo se le agrega luz, paralaje y sombra.
- **El sello MITO.** Es claro, grande y llega en el momento justo (contact 21.0 s); no necesita más efectos.
- **La retina como patrón de bastones y conos.** Es una vista esquemática a propósito (la ficha dice que la proporción es ilustrativa); hacerla 3D no agrega información.
- **Chips de marca y de serie, posición del CTA arriba.** Son la identidad constante del formato.
- **Paleta oscura y el turquesa del tapetum.** El contraste turquesa sobre negro es lo mejor del video; no se toca.
- **Una sola pieza 3D como máximo.** Todo lo demás se mejora en 2D para mantener el render cerca de la base.

## 4. Tabla por plano

| Plano | Segundos | Decisión | Técnica | Costo de render (estimado) | Prioridad |
|---|---|---|---|---|---|
| 1 hook "¿Los gatos ven sin luz?" | 0,00–2,15 | 2D mejorado | Gato más grande, empuje con anticipación a los ojos, bloom controlado en el brillo verde, polvo en el haz de luz, paralaje ventana/gato/piso, sombra de contacto, título visible desde el cuadro 0 | 3–5 % | Alta |
| 2 pupila | 2,15–6,20 | 2D mejorado | Fondo unificado con el resto, barrido de luz sobre la córnea (reflejo húmedo), grano fino, rayos con estela que entran a la pupila, morphing del iris hacia el corte del plano 3. No 3D: es vista frontal y la dilatación es un cambio de forma plano | 2–4 % | Media |
| 3 corte del ojo | 6,20–11,05 | 3D | Un solo globo ocular three.js (el tema real) que gira ~70° de frente a perfil y se abre en corte: es revelación en profundidad y rotación, justo lo que pide la regla. Rayos como líneas 3D que se refractan en córnea y cristalino; etiquetas en 2D encima, ancladas a las partes correctas. Si no se aprueba 3D: 2D mejorado con etiquetas corregidas y sin cuadro vacío (~1 %) | +0,5 a +1 s por segundo de plano → +2,5 a +5 s (≈ 7–14 %) | Media (las correcciones de etiquetas son Alta en cualquier caso) |
| 4 retina | 11,05–14,70 | 2D mejorado | Zoom de escala continuo en 2D (el vector escala sin pérdida) desde el arco rosado hasta la capa de fotorreceptores, sin tarjeta rectangular; capa curva, fotones con estela. No 3D: el patrón de bastones no gana con volumen y el zoom se resuelve en 2D | 2–4 % | Media |
| 5 tapetum | 14,70–19,15 | 2D mejorado | Fotón héroe con estela, destello de rebote en el tapetum, segundo encendido del bastón con pulso más fuerte, bloom controlado; quitar círculos huecos sueltos | 3–5 % | Alta |
| 6 sin luz | 19,15–24,00 | 2D mejorado | Rayos apagados del todo a ~21,4 s, retina y tapetum a gris sin brillo antes del sello; si el plano 3 se hace en 3D, usar un cuadro fijo del mismo modelo como placa de fondo para que el ojo sea idéntico | ~1 % | Alta |
| 7 remate | 24,00–29,15 | Dejar igual | Funciona como bucle y cierre; único ajuste sin costo: al final quitar también los brillos especulares de los ojos y oscurecer la ventana del todo, para que "ni sus ojos brillan" sea literal | ~0 % | Baja |

## 5. Tope de render extra

- Sin 3D (solo mejoras 1–5): hasta **+12 %** (≈ +4,4 s, render total ≤ 41 s).
- Con el globo ocular 3D del plano 3: tope total **+25 %** (≈ +9 s, render total ≤ 46 s, ~1,57 s de render por segundo de video).
- Todas las cifras son estimadas con la regla práctica de la rúbrica; hay que medir después del primer render.
