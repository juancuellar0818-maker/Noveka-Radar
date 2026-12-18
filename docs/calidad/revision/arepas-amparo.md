# Revisión visual: arepas-amparo

Formato: historia de emprendedor 2.5D (three.js, voz, lote de 15 del 12 dic). Duración 35,94 s, 10 beats, render medido 67,1 s en la RTX 4060 (1,87 s de render por segundo de video, concurrencia 4).
Material revisado: `contact.png` (un cuadro cada 0,5 s), los 6 cuadros clave (`clave-5_03`, `clave-13_07`, `clave-19_13`, `clave-22_98`, `clave-26_98`, `clave-32_19`), `reporte-render.json` y `metricas.json`. No hay storyboard de esta historia en `tools/render-local/storyboards/` (el Glob no encontró nada). No se vio el video.

## 1. Puntajes

| Criterio | Puntaje | Evidencia y por qué |
|---|---|---|
| Profundidad y capas | 4 | El set es 3D de verdad: mostrador en primer plano, personaje y estantería al fondo (`clave-5_03`), y en `clave-22_98` hay tres capas claras (Lorena adelante, Amparo en medio, pared al fondo) con desenfoque de profundidad. Le resto un punto porque los personajes son recortes planos sin sombra de contacto visible y porque en `clave-19_13` el 20 % inferior es un vacío negro que aplana el cuadro. |
| Luz y color | 3 | Hay un guion de color real (madrugada azul en contact 0.0 s, cálido en 5.0 s, desaturado triste en `clave-19_13`, amarillo de día en `clave-32_19`) y grano fino. Pero la transición de humo deja el cuadro gris y lavado, sin contraste (`clave-13_07`), y en `clave-22_98` y contact 24.0–25.0 s aparece un velo blanco en el borde izquierdo que no viene de ninguna fuente de luz; Lorena queda en sombra opaca sin luz de borde. |
| Calidad del movimiento | 3 | La cámara se mueve el 86,5 % del tiempo con 17 ángulos y 10 movimientos distintos (dolly, grúa, órbita, rack focus), y el plano quieto más largo es de 2,53 s. Desde imágenes no se puede confirmar el peso ni la anticipación; lo que sí se ve es rigidez en los personajes (misma pose de brazos en contact 13.5–15.5 s y 30.0–33.5 s) y un push-in que se pasa y corta los ojos de Amparo en contact 17.0 s. |
| Tipografía y legibilidad | 3 | Subtítulos gruesos con contorno y palabra clave en amarillo ("equivocado" en `clave-5_03`, "Noveka" en `clave-22_98`): jerarquía correcta. Fallas: en contact 17.0 s el texto cae encima de la cara; en `clave-32_19` "Sí," amarillo queda sobre el delantal blanco y pierde contraste; la posición salta de arriba (y≈350) a abajo (y≈1380) entre beats. Los textos del celular (contact 9.5 s, 17.5 s) son ilegibles en el tamaño de pantalla de un teléfono. |
| Composición y encuadre | 2 | Varios cuadros con sujeto cortado o vacíos muertos: en b3 (contact 10.0–12.5 s) un bloque rojo ocupa casi la mitad del cuadro y la cara de Amparo asoma cortada en el borde; en contact 17.0 s la cara queda recortada arriba; en `clave-19_13` sobra una franja negra abajo; en `clave-22_98` Amparo queda pegada al borde izquierdo; en contact 0.0–2.0 s la protagonista es un punto en el centro. `clave-32_19` y contact 14.5 s sí están bien centrados. |
| Coherencia dicho/visto | 3 | Aciertos: "audio larguísimo" muestra el celular con el audio (contact 9.5 s), "era el sábado" muestra el mensaje con la fecha (contact 17.5 s), "se le enfriaron" pone la lágrima junto a las arepas (`clave-19_13`). Fallas: "calientes" (contact 15.0 s, 30.0–31.5 s) no tiene vapor; "a medias, entre la plancha y la caja" (b3) no muestra la caja ni a ella escuchando; "día equivocado" va con Amparo sonriendo (`clave-5_03`); "decir listo" (`clave-26_98`) no muestra ninguna confirmación; b9 "el sábado del paseo" no se ve calle ni paseo (contact 28.5–31.5 s). El propio reporte marca fallas en b2 y b3. |
| Riqueza de detalle | 3 | Hay textura en paredes, vetas en la madera del mostrador (`clave-19_13`), baldosa, grano y partículas suaves. Pero el tema real, la arepa de choclo, es un disco café liso sin dorado ni granos (`clave-19_13`, contact 14.0 s), las ollas son esferas grises y el chat del celular de Lorena son barras genéricas sin texto (`clave-22_98`). |
| Consistencia de marca | 3 | La identidad del formato es clara y constante: aviso "Historia de ejemplo · personajes ficticios", subtítulo blanco con palabra clave amarilla, cartoon cálido. Noveka solo existe como palabra en el subtítulo (`clave-22_98`); no hay ningún elemento Liquid Glass ni en el celular ni en el cierre. |
| Gancho (0–3 s) y cierre | 2 | Cuadro 0 (contact 0.0 s) sin texto, con la protagonista diminuta lejos y un letrero; el subtítulo arranca en 0,5 s y la idea de "día equivocado" llega a los 4,5 s con ella sonriendo. Cierre (`clave-32_19`, contact 33.0–35.5 s): sonrisa quieta 2,5 s, "Link en la bio" solo como subtítulo, sin remate visual (ni arepas humeantes ni pedido confirmado). |

**Promedio: 2,89 / 5.**

## 2. Las 5 mejoras de mayor impacto

Ordenadas por relación impacto/esfuerzo. Los costos son **estimados** a partir de la rúbrica (render base 67,1 s; humo medido ≈ +5 % en todo el video; efecto CSS/SVG 1–5 % por plano; three.js nuevo en un plano 2D ≈ +0,5–1 s de render por segundo de plano).

1. **Vapor que cuenta la historia: caliente → frío → caliente.** Reusar el sistema de humo que ya existe, pero localizado sobre las arepas: vapor cálido a contraluz de las lámparas en b4 (13,1–16,1 s, "listas, calientes") y en b9 (28,4–31,7 s, "salieron calientes"); en b6 (17,9–20,4 s, "se le enfriaron") el último hilo de vapor se apaga. De paso, cambiar la transición de humo gris de 13,08 s (`clave-13_07`) por vapor cálido de la plancha con cobertura total máxima de 0,3 s. Impacto alto (es la tesis visual del video y hoy no se ve). Esfuerzo bajo. Costo estimado: +2–3 % del render total (≈ +1,5–2 s).
2. **Gancho desde el cuadro 0.** Arrancar el dolly de b1 ya en plano medio de Amparo amasando frente a una torre de 50 arepas, con el subtítulo visible desde 0,0 s ("Cinco de la mañana…") y el letrero del negocio pasando como primer plano en el recorrido, no como protagonista. En "día equivocado" (4,5–5,5 s) cambiar la expresión de sonrisa a duda o "estresado", que ya están en la librería. Impacto alto (retención 0–3 s). Esfuerzo medio (nuevo encuadre inicial y ajuste de tiempos de expresión). Costo estimado: ≈ 0–1 % (misma escena, otra posición de cámara).
3. **Celular legible y el "listo" visible.** Pintar la pantalla del celular con una textura de canvas 2D grande y legible: en b2 (8,5–10,0 s) "Paseo de olla · Audio 2:47" con una onda de audio larguísima; en b7 (21,0–25,5 s) el asistente mostrando "Pedido: 50 arepas de choclo · Sábado 8:00 a. m. ¿Confirmo?"; en b8 (27,0–28,3 s), cuando ella dice "listo", aparece un chulo de confirmación con un pulso de luz azul Noveka. Quitar el velo blanco del borde izquierdo en b7 y darle luz de borde a Lorena. Impacto alto (es el único momento donde se entiende qué hace Noveka). Esfuerzo medio. Costo estimado: +1–2 % del total.
4. **Reencuadrar b3 y b6.** En b3 (10,0–13,1 s) bajar el bloque rojo a un tercio inferior y poner a Amparo de perfil entre la plancha (izquierda) y la caja registradora (derecha), con un globo de audio que se corta "a medias"; así se cumple la frase y desaparece la cara cortada de contact 10.0 s. En b6 (17,9–20,4 s) subir la cámara o llenar la franja negra inferior de `clave-19_13` con el frente del mostrador iluminado. Limitar el push-in de b5 para que los ojos no queden detrás del subtítulo (contact 17.0 s). Impacto medio. Esfuerzo bajo. Costo estimado: ≈ 0–1 %.
5. **Cierre con remate y CTA visible.** En b10 (31,7–35,9 s) mantener la cuarta pared, pero romper la sonrisa quieta de 2,5 s con el gesto "señalar" sincronizado con "Link en la bio" y una tarjeta Liquid Glass pequeña ("Link en la bio", flecha hacia arriba) dentro de la zona segura (y entre 1100 y 1400, lejos de los botones de la derecha). Mover el subtítulo para que no quede sobre el delantal blanco (`clave-32_19`). Dejar en primer plano la bandeja con vapor del punto 1 como remate. Impacto medio. Esfuerzo bajo. Costo estimado: +1–2 % del total (una capa con `backdrop-filter` solo 4 s).

## 3. Se queda simple a propósito

- **Personajes 2D recortados dentro del set 3D.** Es la identidad del formato 2.5D (cartoon con boca sincronizada y librería de expresiones). Volverlos 3D rompería la línea del lote y costaría mucho más que lo que aporta.
- **El celular sigue siendo una losa simple.** No es el tema del video; solo necesita una pantalla legible (mejora 3), no geometría nueva.
- **Guion de color y transiciones sin fundido.** Funcionan y ya diferencian este video de los otros 10 (similitud de cuadros ≤ 12 %). No se agregan más pases de color.
- **Sombras y posproceso actuales.** Ya están pagados (≈ +11 % y +12 % medidos) y dan la profundidad que tiene el video. No se suben.
- **Partículas de polvo.** Se quedan como están (+2,5 %); no se agregan más, porque el vapor de la mejora 1 debe ser el único efecto atmosférico protagonista.
- **Nada de Liquid Glass dentro de la historia.** Solo en la tarjeta de cierre: la historia es cálida y de barrio, y el azul de Noveka tiene más fuerza si aparece una sola vez como solución (chulo en b8 y tarjeta en b10).
- **Aviso "Historia de ejemplo · personajes ficticios".** Se queda igual por honestidad (regla 7).

## 4. Tabla por plano

| Plano | Segundos | Decisión | Técnica | Costo de render (estimado, % del plano) | Prioridad |
|---|---|---|---|---|---|
| b1 calle → local (dolly-entrada, puerta) | 0,00–5,56 | 2D mejorado | Arranque en plano medio con torre de arepas, subtítulo desde el cuadro 0, expresión de duda en "equivocado" | 0–2 % | Alta |
| b2 mostrador (truck) | 5,56–10,04 | 2D mejorado | Textura de canvas legible en el celular con onda de audio larga | 1–2 % | Media |
| b3 equipo (detalle) | 10,04–13,08 | 2D mejorado | Reencuadre: Amparo de perfil entre plancha y caja, globo de audio cortado; vapor cálido como transición corta | 2–5 % | Alta |
| b4 vitrina (grúa) | 13,08–16,05 | 3D | Arepa de choclo como objeto protagonista: volumen, borde dorado, granos (mapa normal), vapor a contraluz que interactúa con la lámpara | 8–12 % | Alta |
| b5 mostrador (push-in) | 16,05–17,88 | Dejar igual | Solo limitar el final del push-in para que el subtítulo no tape los ojos | 0 % | Baja |
| b6 mostrador (pull-out) | 17,88–20,36 | 2D mejorado | Llenar el vacío negro inferior, último hilo de vapor que se apaga, mantener la desaturación | 3–5 % | Media |
| b7 mostrador (rack-focus) | 20,36–25,58 | 2D mejorado | Chat legible con fecha, quitar el velo blanco izquierdo, luz de borde en Lorena | 1–3 % | Alta |
| b8 equipo (órbita) | 25,58–28,36 | 2D mejorado | Chulo "Listo" con pulso azul Noveka sincronizado con la palabra | 1–2 % | Media |
| b9 calle (dolly-zoom) | 28,36–31,74 | 3D | La misma arepa protagonista en bandeja humeante en primer plano; el dolly-zoom da el zoom de escala; fondo con señal del paseo (olla, cliente recogiendo) | 8–12 % | Alta |
| b10 mostrador (push-in, CTA) | 31,74–35,94 | 2D mejorado | Gesto "señalar" + tarjeta Liquid Glass "Link en la bio" en zona segura, subtítulo fuera del delantal | 3–5 % | Media |

Regla del 3D: el único objeto 3D protagonista es la arepa de choclo, que es el tema real. Se justifica por volumen y por luz que interactúa (vapor a contraluz) en b4, y por zoom de escala en b9. Todo lo demás es 2D mejorado o se deja igual.

## 5. Tope de render extra

**Tope propuesto: +10 % del render actual**, es decir, de 67,1 s a un máximo de ≈ 74 s en la RTX 4060 (≈ 2,05 s de render por segundo de video). Reparto estimado: vapor localizado 2–3 %, arepa protagonista 3D en b4 y b9 2–3 % del total, texturas de celular y chulo 1–2 %, tarjeta de cierre 1–2 %. Si una medición real pasa del 10 %, se recorta primero el vapor de b6 y luego el detalle de mapa normal de la arepa. Todos los costos son estimados; hay que medirlos con 90 cuadros como en la rúbrica antes de aplicarlos al lote.
