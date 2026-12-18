# Revisión visual: pro3d-celulares (Anuncio Pro 3D, tienda de celulares, 10 dic)

Revisión hecha solo con imágenes: `contact.png` (un cuadro cada 0,5 s) y los 6 cuadros clave (`clave-3_8`, `clave-8_61`, `clave-12_36`, `clave-18_72`, `clave-20_56`, `clave-25_68`), más `props.json`, `metricas.json`, `encuadre.json` y `ritmo.txt`. No se abrió el .mp4.

Datos del render: 26,83 s, 805 cuadros, 17 planos, 12 movimientos de cámara distintos, 11 transiciones, render medido de 32,5 s (1,21 s por segundo de video; el informe de Fase A registra 34,1 s). Paleta "esmeralda", material "plástico mate", fondo de partículas. Encuadre sin fallas y legibilidad sin cuadros pobres según el QA automático.

## Veredicto corto

El 3D de este video es, en su mayor parte, **decorativo**. Tres objetos (celular, audífonos y cargador) se turnan como protagonista en rotación fija, plano tras plano, sin relación con lo que dice la voz. El celular, que es el tema real, aparece casi siempre con la **pantalla verde lisa, sin contenido**. El único momento en que el 3D cuenta algo (el chat en la pantalla, plano 8) dura menos de 1 s. El QA técnico pasa, pero la pieza no comunica visualmente su idea.

## 1. Puntajes (1–5)

| Criterio | Puntaje | Evidencia y por qué |
|---|---|---|
| Profundidad y capas | 2 | En `clave-12_36` y `clave-18_72` el sujeto flota en un fondo negro con puntos, sin suelo, sin sombra de contacto y sin desenfoque de profundidad real; los objetos secundarios aparecen cortados en el borde (`clave-20_56`, audífono a la izquierda; contact 3.5 s y 7.0 s), así que no funcionan como primer plano sino como ruido. |
| Luz y color | 2 | El cargador sale sobreexpuesto, con el blanco quemado y sin forma (`clave-8_61`, `clave-18_72`); no se ve luz de borde ni dirección clara. En contact 9.5 s el "destello" deja un cuadro gris lavado. La paleta esmeralda es coherente consigo misma, pero no guía la mirada. |
| Calidad del movimiento | 3 | Hay variedad de cámara y cortes con ritmo (≈ 1,6 s por plano, ningún plano quieto según `ritmo.txt`), pero en contact 12.5–13.0 s la transición junta audífonos, cargador y celular en un choque confuso, y en contact 4.5 s el sujeto se encoge en una esquina. Mucho movimiento, poco peso. |
| Tipografía y legibilidad | 3 | El texto arriba a la izquierda es grande y legible, y la palabra clave en cursiva verde con brillo funciona (`clave-8_61` "vitrina", `clave-18_72` "inventa"). Pero hay cuadros con texto fantasma o a medio entrar (contact 1.5 s, 6.0 s, 16.5 s, 19.5 s) y el gris del texto base (`clave-3_8`) queda apagado frente al blanco del objeto. |
| Composición y encuadre | 3 | Sujeto centrado y texto en zona segura, correcto. Pero el tercio inferior queda vacío en casi todo el video (`clave-12_36`, `clave-25_68`) y los secundarios entran cortados por los bordes (contact 7.0 s, 20.5 s, 25.5–26.0 s), lo que ensucia el cuadro sin aportar. |
| Coherencia dicho/visto | 2 | La voz dice "¿tienen este celular en azul?" y se ven unos audífonos blancos (contact 1.5–2.5 s) y un celular verde (contact 0.0 s). "Toca ir a la vitrina y revisar la caja" muestra un cargador (`clave-8_61`); "se fue a la tienda del frente" muestra audífonos (`clave-12_36`); "si no lo sabe, te lo pasa a ti" muestra un celular con pantalla vacía (`clave-20_56`). Solo contact 13.5–14.0 s (chat con el bot) ilustra lo dicho. |
| Riqueza de detalle | 2 | Formas de plástico mate muy simples: la pantalla del celular es un rectángulo verde plano en 16 de 17 planos (`clave-20_56`, `clave-25_68`); el cargador es un cubo con un cable en "S". Las partículas dan algo de textura, pero se leen como "espacio", no como tienda. |
| Consistencia de marca | 2 | No se ve Liquid Glass: ni el fondo `#05070B`/`#0B0F17` con acentos zafiro, ni bordes translúcidos, ni blur. La paleta esmeralda es una identidad del formato constante, pero no parece Noveka; un seguidor no la asociaría con la marca. |
| Gancho (0–3 s) y cierre | 3 | Cuadro 0 con sujeto, movimiento y texto (contact 0.0 s), así que cumple la regla mínima. Pero el gancho promete "azul" y nunca se ve nada azul, y el celular está en blanco. El cierre (`clave-25_68`) tiene un CTA claro y fuerte ("Comenta STOCK"), pero el celular debajo sigue vacío: no hay remate visual (por ejemplo, la lista de stock en pantalla). |

**Promedio: 2,4 / 5** (22 / 9).

## 2. Las 5 mejoras de mayor impacto

Ordenadas por impacto/esfuerzo. Los costos de render son **estimados** sobre la base medida de este video en la RTX 4060 (32,5 s de render para 26,8 s; 1,21–1,27 s por segundo de video) y las reglas de la rúbrica.

1. **Darle contenido a la pantalla del celular en todos sus planos** (planos 0, 3, 6, 13 y 16: 0–1,6 s, 4,7–6,0 s, 9,7–11,4 s, 19,6–21,5 s y 24,5–26,8 s). Técnica: textura de pantalla generada (CanvasTexture o imagen precompuesta) con estados que siguen la voz: notificación "¿Lo tienen en azul?" en el gancho, chat en "escribiendo…" sin respuesta en 4,7 s, mensaje sin leer con "visto" a las 9,7 s, aviso "Te paso con un asesor" en 19,6 s y la lista de stock en el CTA. Emisión leve de la pantalla para que ilumine el borde del equipo. Impacto **alto** (arregla coherencia, detalle y cierre a la vez). Esfuerzo **medio**. Costo de render: **+3 a +6 %** (texturas estáticas o pocas actualizaciones por plano).
2. **Un solo protagonista 3D: el celular, y que el gancho cumpla lo que dice.** Retirar audífonos y cargador como sujetos (hoy son 10 de 17 planos). En 1,6–2,9 s ("celular en azul") el celular gira 180° y su carcasa pasa de verde a azul mientras un barrido de luz recorre el borde: eso es rotación más luz que interactúa, la única razón válida de 3D en el gancho. Impacto **alto**. Esfuerzo **medio**. Costo: **0 a −5 %** (menos geometría por cuadro; los planos que salen del 3D pasan a 2D, ver tabla).
3. **Alargar el giro (13,28–17,8 s) a un plano 3D continuo** en lugar de cuatro cortes (planos 8–11, hoy el chat dura 0,96 s). Técnica: dolly-in hacia la pantalla; los mensajes aparecen sincronizados con la voz: foto del celular azul en "foto" (15,96 s), una etiqueta de color en "color" (16,44 s) y "2 disponibles" en "disponibilidad" (16,8 s), con la etiqueta "Ejemplo" visible. Es la revelación en profundidad que justifica el formato. Impacto **alto**. Esfuerzo **medio**. Costo: **+1 a +3 %** (misma duración en 3D, más actualizaciones de textura).
4. **Luz, suelo y color al estilo Noveka.** Bajar la exposición del blanco (tone mapping, rugosidad más alta en el plástico) para que el cargador y los audífonos no se quemen (`clave-8_61`); añadir luz de borde zafiro `#3B82F6` y una sombra de contacto suave sobre un suelo invisible; cambiar el fondo de "espacio con estrellas" por un degradado `#05070B`→`#0B0F17` con grano fino y pocas partículas desenfocadas; pasar la paleta a zafiro o, si se quiere conservar el verde por el nicho, usarlo solo como acento. Impacto **medio-alto** (luz, profundidad y marca). Esfuerzo **bajo**. Costo: **+10 a +15 %** (las sombras en three.js midieron ≈ +11 %; el degradado con grano, 1–3 %).
5. **Limpiar transiciones y bordes.** Quitar el destello gris de 9,5 s, la colisión de objetos de 12,5–13,0 s y el sujeto encogido en la esquina de 4,5 s; prohibir secundarios cortados por el borde (contact 3.5, 7.0, 20.5, 25.5 y 26.0 s); evitar que el texto quede a medio entrar en los cuadros de corte (1.5, 6.0, 16.5, 19.5 s) adelantando su entrada 3–4 cuadros. Impacto **medio**. Esfuerzo **bajo**. Costo: **0 %**.

## 3. Se queda simple a propósito

- **Texto arriba a la izquierda con palabra clave en cursiva verde con brillo.** Es legible, está en zona segura y el QA marca 0 cuadros pobres. Solo se ajusta la entrada en los cortes (mejora 5), no el sistema.
- **El CTA "Comenta STOCK / y te mando la lista"** (`clave-25_68`): jerarquía clara y tamaño correcto. No se toca el texto; solo cambia lo que muestra la pantalla debajo.
- **Ritmo de cortes de ≈ 1,6 s y variedad de cámaras** fuera del giro: ya evita planos quietos y diferencia el video de los otros Pro 3D (similitud máxima 18 %). No se agregan más movimientos.
- **Audio**: -14,2 LUFS y pico de -1,3 dBTP están dentro de lo normal; no es tema visual.
- **Sin personajes ni escenarios 3D.** Agregar una tienda o una persona en 3D multiplicaría el costo y rompería la regla de un solo protagonista. Los momentos de "vitrina" y "tienda del frente" van en 2D.
- **La etiqueta "Ejemplo"** sobre el chat se queda siempre (honestidad).

## 4. Tabla por plano

Planos de `props.json` agrupados por momento visual. "Costo" es el cambio estimado frente al render actual de ese tramo.

| Grupo (planos) | Segundos | Lo que dice la voz | Hoy | Decisión | Técnica | Costo de render (estimado) | Prioridad |
|---|---|---|---|---|---|---|---|
| G1 (0–1) | 0,0–2,88 | "Te escriben: ¿tienen este celular en azul?" | Celular verde vacío, luego audífonos | **3D** | Celular protagonista con notificación en pantalla; giro 180° y la carcasa cambia a azul con barrido de luz en "azul" | +2 % | Alta |
| G2 (2) | 2,88–4,72 | "Y tú estás con otro cliente." | Cargador flotando | **2D mejorado** | Silueta de mostrador desenfocada en primer plano, celular en 2D vibrando con contador de mensajes que sube; paralaje y deriva de cámara | −3 % | Media |
| G3 (3) | 4,72–6,0 | "Sabes que sí hay," | Celular vacío | **3D** | El mismo celular, pantalla con chat "escribiendo…" sin respuesta; push-in lento | +1 % | Media |
| G4 (4–5) | 6,0–9,66 | "…toca ir a la vitrina y revisar la caja." | Audífonos y cargador | **2D mejorado** | Vitrina ilustrada en capas con paralaje, barrido de luz sobre el vidrio, caja que se abre con easing con peso; texto clave "vitrina" | −5 % | Alta |
| G5a (6) | 9,66–11,44 | "Cuando vuelves, el cliente ya…" | Celular vacío (tras destello gris) | **3D** | Celular con el mensaje del cliente "visto" y sin respuesta; quitar el destello gris | +1 % | Media |
| G5b (7) | 11,44–13,28 | "…se fue a la tienda del frente." | Audífonos en espiral y choque de objetos | **2D mejorado** | Puerta o fachada en 2D que se aleja con dolly-out y luz fría; quitar la colisión de 12,5–13,0 s | −3 % | Media |
| G6 (8–11) | 13,28–17,8 | "Un asistente revisa tu catálogo y responde con foto, color y disponibilidad." | 4 cortes; chat solo 0,96 s | **3D** (un solo plano continuo) | Dolly-in a la pantalla; mensajes sincronizados con "foto", "color" y "disponibilidad"; etiqueta "Ejemplo" | +2 % | Alta |
| G7a (12) | 17,8–19,64 | "No inventa colores ni precios." | Cargador quemado | **2D mejorado** | Tarjeta de producto en 2D con color y precio marcados como "Ejemplo", palabras inventadas que se tachan; sombra suave | −2 % | Media |
| G7b (13) | 19,64–21,49 | "Si no lo sabe, te lo pasa a ti." | Celular vacío, audífono cortado | **3D** | Celular con aviso "Te paso con un asesor"; sin secundarios | +1 % | Media |
| G8 (14–15) | 21,49–24,52 | "Es una de las seis piezas de un WhatsApp que sí vende." | Audífonos y cargador | **2D mejorado** | Seis fichas de cristal (Liquid Glass) en retícula, la de "respuestas" encendida; easing con anticipación | −3 % | Baja |
| G9 (16) | 24,52–26,83 | "Comenta STOCK y te mando la lista." | CTA claro, celular vacío | **3D** (dejar el texto igual) | Pantalla con la lista de stock y el comentario "STOCK" entrando; sin audífonos cruzando | +1 % | Media |

Regla del 3D aplicada: el celular es el único objeto que cumple (rotación y cambio de color en el gancho, revelación en profundidad hacia la pantalla en el giro). Audífonos y cargador no son el tema del guion (la pregunta es por un celular), así que sus planos pasan a 2D mejorado o al celular.

Sumando la tabla, los cambios por plano quedan en torno a −8 % (salen planos 3D y entran 2D). A eso se suman las sombras, el suelo y el degradado con grano de la mejora 4 (+10 a +15 %), lo que da un neto estimado de **+2 a +7 %**.

## 5. Tope de render extra

**Tope: +20 % sobre el render actual**, es decir, como máximo ≈ 39 s de render en la RTX 4060 (hoy 32,5–34,1 s). Es un costo estimado. Con las cinco mejoras el neto esperado es de +2 a +7 %, de modo que queda margen. Si las sombras en tiempo real pasan de +15 %, se reemplazan por una sombra de contacto horneada (un plano con textura difusa bajo el celular), que cuesta 1–3 %.
