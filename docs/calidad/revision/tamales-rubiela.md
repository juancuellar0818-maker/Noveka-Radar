# Revisión visual: tamales-rubiela

Formato: historia de emprendedor 2.5D (three.js, voz), lote de 15 del 12 dic. Duración 38,98 s, 10 beats, render de 74 s en la RTX 4060 (0,063 s/cuadro, concurrencia 4; 1,9 s de render por segundo de video).
Material revisado: `contact.png` (cuadro cada 0,5 s), seis cuadros clave (`clave-5_15`, `clave-12_18`, `clave-17_55`, `clave-25_93`, `clave-30_15`, `clave-35_33`), `reporte-render.json`, `metricas.json` y `cortes.json`. No encontré un storyboard con el nombre `tamales*`, así que los beats salen de `reporte-render.json`.

## 1. Puntajes

| Criterio | Puntaje | Evidencia | Por qué |
|---|---|---|---|
| Profundidad y capas | 3 | `clave-17_55`, `clave-25_93`, contact 0–4 s | Hay desenfoque de profundidad real (la nota en `clave-17_55` y el fondo en `clave-25_93`) y el dolly de entrada da paralaje entre toldo, vitrina y fondo. Pero en `clave-17_55` el tercio inferior es una franja negra muerta (frente del mostrador y piso oscuros), y en `clave-5_15` la mitad inferior es solo piso de ajedrez: hay capas, pero no se usan para guiar la mirada. |
| Luz y color | 3 | `clave-5_15`, `clave-30_15`, `clave-35_33` | `clave-5_15` tiene un degradado cálido con grano y polvo en suspensión, y `clave-30_15` tiene luz de fogón con dirección y sombra del afiche en la pared: eso es lo mejor del video. Pero `clave-35_33` (el cierre) es plano y sin luz de borde sobre la protagonista, y el guion de color (madrugada → noche → día) apenas se nota entre b5–b7, que se ven igual de cafés. |
| Calidad del movimiento | 3 | contact 0–4 s, contact 31,5–38,5 s, reporte (`camara_en_movimiento_pct` 85,3) | El dolly de la calle al local (0–6 s) es continuo y motivado. Desde las imágenes no puedo juzgar anticipación ni peso; lo que sí se ve es que de 31,5 s a 38,5 s el encuadre casi no cambia (mismo plano frontal sonriente), y el plano quieto más largo (2,57 s en 36,43 s) cae justo en el CTA, que es donde más hace falta energía. |
| Tipografía y legibilidad | 4 | `clave-12_18`, `clave-25_93`, `clave-35_33` | Subtítulos grandes, con contorno y palabra clave en amarillo ("Noveka", "olla", "vio"): jerarquía clara y contraste suficiente. Resta un punto porque la posición salta entre arriba (y ≈ 350 px) y abajo (y ≈ 1.390 px en `clave-35_33`), y en el cierre el subtítulo queda encima del delantal blanco, con menos contraste. |
| Composición y encuadre | 3 | `clave-5_15`, `clave-25_93`, `clave-30_15` | `clave-30_15` está bien compuesto (perfil a la derecha, olla a la izquierda, texto en el aire). Pero en `clave-5_15` la protagonista ocupa menos del 5 % del cuadro, y en `clave-25_93` Rubiela queda cortada por el borde izquierdo mientras el texto cae sobre un cartel verde plano. |
| Coherencia dicho/visto | 2 | contact 0–3 s, contact 13,0 s, `clave-30_15`, contact 31,5–34,5 s | Fallan justo los beats de conflicto inicial y de resultado. b1 dice "la olla no ha dejado de hervir" y no se ve olla ni vapor (el propio reporte lo marca `ok: false`), y Rubiela sonríe en `clave-5_15` mientras la voz habla de una semana sin parar. b3 dice "manos untadas de masa" y no hay manos (contact 11–13,5 s). En b8 el "aviso" es un led verde de pocos píxeles en la base de la olla (`clave-30_15`). b9 dice "cada familia recogió lo suyo" y se ve a Rubiela sola, adentro, aunque el ADN dice zona calle (contact 31,5–34,5 s). Sí funcionan b2 (chat de pedidos, contact 9,5–10 s), b4 (la tinta se corre, contact 16 s) y b6 (lágrima, contact 21,5–22,5 s). |
| Riqueza de detalle | 2 | `clave-17_55`, `clave-30_15`, `clave-25_93` | Los tamales, que son el tema del video, son cajas verdes con una cruz: parecen regalos, no tamales en hoja (`clave-17_55`, `clave-30_15`). La olla es un cilindro gris liso. El grano, las partículas y la sombra de follaje sobre el mostrador suman, pero el objeto principal no tiene textura ni forma reconocible. |
| Consistencia de marca | 3 | `clave-25_93`, `clave-35_33` | La identidad del formato 2.5D es constante (aviso de "Historia de ejemplo", subtítulos, estilo cartoon). Pero Noveka solo aparece como palabra en el subtítulo: la tableta de Sharon muestra un chat genérico sin ningún rasgo de la marca (ni zafiro ni vidrio) y no hay tarjeta de cierre. |
| Gancho (0–3 s) y cierre | 2 | contact 0,0–3,0 s, `clave-35_33`, contact 36,5–38,5 s | El cuadro 0 es una fachada de noche con la protagonista diminuta al fondo: no hay conflicto visible ni movimiento del sujeto, solo el letrero. El cierre "Link en la bio" vive solo en el subtítulo, sobre un plano idéntico al anterior, sin gesto de cuarta pared claro (la mano a 37 s apenas asoma) ni tarjeta de CTA. |

**Promedio: 2,8 / 5** (25 / 9).

## 2. Las 5 mejoras de mayor impacto (ordenadas por impacto/esfuerzo)

Los costos son **estimados** a partir de la rúbrica: base 74 s de render; sombras ≈ +11 %, posproceso ≈ +12 %, humo ≈ +5 %, partículas ≈ +2,5 %; efecto 2D de CSS/SVG 1–5 % por plano.

1. **Gancho con la olla hirviendo (b1, 0–3 s).** Abrir en primer plano de la olla con vapor y la tapa temblando, Rubiela cansada al lado (expresión "estresado", no "feliz"), y desde ahí hacer el dolly hacia atrás hasta la fachada, invirtiendo el movimiento actual. Esto arregla la falla de coherencia que el reporte ya marca y pone sujeto + movimiento + conflicto en el cuadro 0. Impacto alto, esfuerzo bajo-medio (son cámara, zona y expresión que ya existen en la librería). Costo de render estimado: +3–4 % del video (humo solo en esos 3 s más un plano con sombras cercanas), unos +2–3 s.
2. **Aviso de la olla legible (b8, 28,7–31,6 s).** Reemplazar el led verde por un inserto del celular con notificación clara, por ejemplo "Olla completa: 40 de 40. No aceptes más pedidos", que entra con easing con peso a 29,0 s, cuando la voz dice "le avisa". Es el payoff del producto y hoy no se lee. Impacto alto, esfuerzo bajo (el inserto de notificación ya existe en el formato para el gancho). Costo estimado: +1–2 % (capa 2D), menos de 1,5 s.
3. **Resultado con las familias (b9, 31,6–34,7 s).** Mostrar a `cliente1` en la calle o en la ventanilla recibiendo su bolsa de tamales y a una segunda familia detrás, como dice el ADN (zona calle), en vez del mismo frontal de b10. Rompe los 7,5 s de encuadre repetido y le da imagen a "cada familia recogió lo suyo". Impacto alto, esfuerzo medio (reparto y zona existen; hay que ubicar un segundo personaje). Costo estimado: +2–3 % (exterior de día con un personaje más y sombras), unos +2 s.
4. **Tamal de verdad como objeto protagonista (b5, b8, b9).** Cambiar la caja verde por un tamal en hoja de plátano: geometría con pliegues, textura con nervaduras, amarre de cabuya y un poco de brillo de humedad. Es el único objeto 3D que justifica volumen y luz que interactúa (el fogón de `clave-30_15` lo puede iluminar de lado). Impacto medio-alto (reconocer el producto en 1 s), esfuerzo medio (un modelo reutilizable para todo el nicho). Costo estimado: +2–4 % del video (más polígonos y sombras sobre varias instancias), unos +2–3 s.
5. **Cierre con CTA claro (b10, 34,7–39 s).** Gesto de señalar a cámara en "Link en la bio" (pose `senalar` existe), un push-in corto con luz de borde cálida sobre Rubiela, y una tarjeta Liquid Glass (fondo translúcido, borde 1 px, acento #3B82F6) con "Link en la bio" en la zona segura media a partir de 37,0 s. Subir el subtítulo para que no caiga sobre el delantal. Impacto medio, esfuerzo bajo. Costo estimado: +1–3 % (blur de la tarjeta sobre un área chica), menos de 2 s.

Ajustes menores que no entran en el top 5: en b3 (10,3–14,0 s) mostrar una mano con masa entrando a cuadro sobre el papel; en b5 (`clave-17_55`) subir la cámara de grúa o encuadrar más abajo para quitar la franja negra del tercio inferior; en b7 (`clave-25_93`) abrir el encuadre para no cortar a Rubiela y poner el logo de Noveka en la tableta.

## 3. Se queda simple a propósito

- **El estilo cartoon de los personajes** (caras planas con contorno, mejillas, ojos grandes). Es la identidad del formato y lo que hace legible la emoción en un celular; volverlos más realistas rompe la consistencia con los otros 14 videos del lote.
- **El plano del papel (b3, `clave-12_18`).** Es de lo mejor del video: letra a mano legible, sombra de follaje encima, encuadre limpio. Solo le falta la mano; no hace falta más 3D ni más efectos.
- **La lágrima de b6 (contact 21,5–22,5 s).** Push-in simple sobre la cara; la emoción ya funciona y cualquier efecto le quitaría foco.
- **La transición de humo a 16,5 s.** Es costosa (+5 %) pero está motivada por la frase del vapor; no la amplío ni la repito en otros cortes.
- **Fondos (azulejos, estantes, afiches).** No conviene subirles el detalle: competirían con el sujeto. El detalle extra va solo al tamal y a la olla.
- **Subtítulos.** El sistema de palabra clave en amarillo funciona; solo se corrige la posición en el cierre.

## 4. Tabla por plano

| Plano | Segundos | Decisión | Técnica | Costo de render (estimado) | Prioridad |
|---|---|---|---|---|---|
| b1 calle → local (dolly-entrada) | 0,0–5,94 | 3D | Abrir en la olla 3D con vapor (humo existente) y luz de fogón; dolly hacia atrás hasta la fachada; Rubiela con expresión "estresado". La olla es el objeto protagonista: volumen, vapor y luz que interactúa. | +3–4 % (≈ +2,5 s) | Alta |
| b2 WhatsApp (truck) | 5,94–10,3 | 2D mejorado | Inserto del chat un poco más grande y con barrido de luz en el mensaje "20 más"; easing con peso al entrar. | +1 % | Baja |
| b3 cuaderno (detalle) | 10,3–14,02 | 2D mejorado | Mano con masa entrando a cuadro sobre el papel; se mantiene la sombra de follaje. | +1 % | Media |
| b4 vapor corre la tinta (push-in) | 14,02–16,5 | Dejar igual | Ya ilustra bien la frase; la transición de humo se conserva. | 0 % | Baja |
| b5 lo vio en la noche (grúa) | 16,5–21,02 | 2D mejorado | Reencuadrar para quitar la franja negra inferior; luz de lámpara de noche sobre el papel para que "cuarenta" se lea; tamales con el modelo nuevo. | +1–2 % | Media |
| b6 solo alcanzaba para una (push-in) | 21,02–23,14 | Dejar igual | La lágrima y el push-in ya funcionan. | 0 % | Baja |
| b7 Sharon y el asistente (rack-focus) | 23,14–28,7 | 2D mejorado | Abrir encuadre para no cortar a Rubiela; tableta con logo de Noveka y una fila "Peña · 20 · 7 a. m." visible; quitar el cartel verde detrás del texto. | +1–2 % | Media |
| b8 aviso de la olla (órbita) | 28,7–31,58 | 2D mejorado | Inserto de notificación legible a 29,0 s sobre la órbita existente; el tamal nuevo junto a la olla, iluminado por el fogón. | +1–2 % | Alta |
| b9 familias recogen (dolly-zoom) | 31,58–34,72 | 3D | Exterior de día con `cliente1` recibiendo la bolsa de tamales en la ventanilla; el tamal 3D en primer plano dentro de la bolsa (zoom de escala del dolly-zoom). | +2–3 % (≈ +2 s) | Alta |
| b10 CTA cuarta pared (push-in) | 34,72–38,98 | 2D mejorado | Pose `senalar`, luz de borde cálida, tarjeta Liquid Glass "Link en la bio" desde 37,0 s; subtítulo fuera del delantal. | +1–3 % | Media |

El tamal en hoja es el único objeto 3D protagonista nuevo (b5, b8, b9) y la olla en b1; ambos son el tema real del video. Ningún plano lleva más de uno.

## 5. Tope de render extra

Propongo un tope de **+12 % del render actual, unos +9 s** (de 74 s a ≈ 83 s en la RTX 4060). La suma de la tabla da entre +11 % y +19 % si se hace todo; si se pasa del tope, primero se recorta b2 y b5 (los de prioridad baja y media que menos cambian la lectura) y se mantienen b1, b8 y b9. Las cifras son estimadas con las referencias medidas de la rúbrica, no medidas en este video.
