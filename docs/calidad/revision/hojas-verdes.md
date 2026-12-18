# Revisión visual: hojas-verdes (dato curioso, serie "Por qué pasa")

Revisado el 18 dic 2026 sin ver el video: contact sheet (cuadro cada 0,5 s), 6 cuadros clave a 1080×1920 (4,57 · 8,63 · 12,47 · 16,72 · 21,77 · 27,17 s), plan.json, storyboard.md, ficha-visual.md y metricas.json. Duración 29,95 s, 7 planos, sin voz. Render medido: 37,6 s en la RTX 4060.

Resumen: el video cumple la regla del formato (el tema real se ve el 100 % del tiempo y cada frase tiene su imagen), y la cadena hoja → luz → célula → cloroplasto → tilacoides → absorción → rebote → ojo está bien pensada. Lo que lo frena es la ejecución gráfica: vector plano sin profundidad ni textura, un gancho casi quieto, la absorción que no se ve y un cierre en el que los rayos verdes se leen como luz que llega y no como luz que sale.

## 1. Puntajes

| Criterio | Puntaje | Evidencia | Por qué |
|---|---|---|---|
| Profundidad y capas | 2 | clave-8_63, clave-12_47, clave-16_72; contact 0,0–2,0 s | Todo vive en un solo plano. La rejilla de células es una trama plana repetida, sin desenfoque ni escala por filas. El cloroplasto y los discos no tienen sombra ni volumen. La hoja del gancho no tiene sombra de contacto ni luz de borde. El único indicio de profundidad es el halo del sol. |
| Luz y color | 3 | clave-4_57, clave-27_17; contact 0,5 s frente a 3,0 s | La paleta es coherente (fondo casi negro, verdes de la ficha, rayos con el color de su longitud de onda) y el bloom de la hoja al final (clave-27_17) funciona. Pero la luz no tiene dirección sobre los objetos: la hoja no cambia de tono del lado del sol. Además, en el gancho los rayos llegan desde arriba a la derecha (contact 1,0–2,0 s) y en los planos 2 y 7 el sol está arriba a la izquierda: la luz cambia de lado entre planos. |
| Calidad del movimiento | 3 | contact 0,0–2,0 s; contact 12,5–14,0 s; contact 17,0–19,0 s | Los trazos de rayo, la apertura en colores (contact 5,0–6,0 s) y el apilado de discos (11,5–12,5 s) tienen buen easing. Pero el gancho está casi quieto (la hoja no se mueve en 2 s), y hay mesetas de 1,5–2 s sin evento (12,5–14,0 s; 17,0–19,0 s). No hay anticipación ni follow-through: los objetos aparecen y se quedan. |
| Tipografía y legibilidad | 3 | clave-16_72, clave-8_63, clave-21_77; contact 0,0 s y 19,0 s | Los subtítulos (Inter Tight Black en cápsula oscura) se leen bien y están en zona segura. Fallan tres cosas. El resaltado lila sigue la palabra del karaoke y cae en artículos ("la" en clave-16_72, "a" en clave-8_63), no en la palabra ancla. Los cortes de frase rompen el sentido ("todo la luz azul y la roja", "absorbe: rebota y llega a"). En el cuadro 0 el título del gancho arranca en gris de bajo contraste por la entrada en tracking. A los 19,0 s hay un cuadro sin subtítulo. |
| Composición y encuadre | 3 | clave-4_57, contact 11,0 s, clave-16_72, clave-8_63, clave-27_17 | El plano 6 (clave-21_77) está bien compuesto. En los demás hay problemas: la hoja del plano 2 queda cortada por el borde derecho con el tallo fuera de cuadro (clave-4_57); a los 11,0 s el cloroplasto es una elipse vacía con dos rayitas; los rayos y las células pisan el sello "noveka · Por qué pasa" (clave-8_63, clave-16_72); el tallo cruza la línea de fuente (clave-27_17). |
| Coherencia dicho/visto | 4 | clave-21_77, contact 5,0–6,0 s, clave-16_72, clave-27_17 | Cada frase tiene su imagen y los tiempos casan: los colores se abren justo cuando aparece "colores" (5,0–5,6 s) y el ojo se enciende cuando llega "tus ojos" (23,0–23,5 s). Le resto un punto por dos fallas. En el plano 5 los rayos azul y rojo solo terminan en el primer disco; no se ve que se "apaguen" (clave-16_72) y los discos flotan sin la membrana del cloroplasto, así que se pierde dónde estamos. En el plano 7 los rayos verdes salen hacia arriba a la izquierda, justo en la dirección del sol, y se leen como luz que llega, no como luz que la hoja devuelve (clave-27_17). |
| Riqueza de detalle | 2 | clave-8_63, clave-12_47, clave-4_57 | Las formas son vector plano con degradado simple: células idénticas copiadas en rejilla, cloroplastos como óvalos lisos, discos como píldoras, hoja con nervios de línea fina. No hay grano, textura de tejido, partículas de luz ni reflejos. El ojo (clave-21_77) es otro estilo de ilustración, más de icono. |
| Consistencia de marca | 3 | clave-12_47, clave-27_17 | El fondo #05070B/#0B0F17, el sello con punto azul y la cápsula de serie son constantes, y el lila es el acento de serie que permite FORMATO-DATOS-CURIOSOS.md. Pero el azul Noveka casi no aparece fuera del punto del sello y del rayo azul, y el único elemento "Liquid Glass" es la cápsula del subtítulo, sin blur ni borde translúcido visible. La identidad del formato se lee; la de Noveka, poco. |
| Gancho (0–3 s) y cierre | 3 | contact 0,0–2,5 s; clave-27_17; contact 29,5 s | En el cuadro 0 están el sujeto (la hoja) y la pregunta, como pide la rúbrica. Pero no hay movimiento visible, el sol "a pleno" que promete el storyboard no está y el título arranca en gris. El cierre vuelve a la hoja (bucle) con bloom, lo cual está bien, pero el CTA está arriba, chico y cruzado por un rayo (clave-27_17); el último cuadro es solo "devuelve" (contact 29,5 s), sin un remate que se quede quieto en pantalla. |

**Promedio: 2,89 / 5** (26 / 9).

## 2. Las 5 mejoras de mayor impacto (ordenadas por impacto/esfuerzo)

Los costos de render son **estimados**, calculados con la regla práctica de la rúbrica (efecto 2D de CSS/SVG: 1–5 % por plano; desenfoque grande o muchas capas con blur: 10–25 % por plano) y ponderados por la duración del plano frente al render medido de 37,6 s.

1. **Gancho con sol, luz y movimiento (plano 1, 0,00–2,55 s).**
   Qué hacer: poner el sol arriba a la izquierda desde el cuadro 0, igual que en los planos 2 y 7. Agregar un barrido de luz que cruce la hoja entre 0,3 y 1,5 s, luz de borde cálida del lado del sol, sombra suave de contacto y un leve balanceo de la hoja (2–3° con anticipación y asentamiento) sobre el acercamiento que ya existe. Que el título entre en blanco #F8FAFC pleno desde el cuadro 0, con "verdes" en cursiva lila, en lugar del tracking que arranca en gris.
   Impacto: alto (los primeros 2 s deciden si siguen viendo). Esfuerzo: bajo. Costo de render: ≈ +0,5 % del total (estimado).

2. **Absorción que se ve (plano 5, 14,30–19,15 s).**
   Qué hacer: mantener la membrana del cloroplasto alrededor de las pilas (continuidad con el plano 4). Que cada fotón azul o rojo, al tocar un disco, dispare un destello corto, encienda ese disco (sube el brillo y se queda un instante) y que el tramo de rayo que ya pasó se apague. Sincronizar el primer destello azul con "azul" (≈17,4 s) y el rojo con "roja" (≈18,6 s). Esto también llena la meseta de 17,0–19,0 s.
   Impacto: alto (es el corazón del dato). Esfuerzo: medio. Costo de render: ≈ +1 % del total (estimado).

3. **Cierre con la dirección correcta y remate quieto (plano 7, 24,40–29,95 s).**
   Qué hacer: primero un rayo blanco del sol que entra a la hoja (24,4–25,5 s); después, los rayos verdes salen desde el centro de la hoja hacia la cámara y hacia los lados contrarios al sol, con fotones que se alejan de la hoja (25,5–28,0 s). De 28,5 a 29,95 s, una tarjeta de remate quieta: "Por eso la ves verde" y debajo el CTA en cápsula más grande, en el tercio medio, sin rayos que la crucen. Correr el tallo o la línea de fuente para que no choquen.
   Impacto: alto (hoy el cierre contradice lo que dice). Esfuerzo: bajo-medio. Costo de render: ≈ +1 % del total (estimado).

4. **Subtítulos por idea y resaltado en la palabra ancla (todos los planos).**
   Qué hacer: partir los subtítulos por unidad de sentido ("La clorofila absorbe" / "sobre todo la luz azul y la roja"; "El verde casi no lo absorbe:" / "rebota y llega a tus ojos"). Resaltar en lila solo la ancla de plan.json (colores, cloroplastos, tilacoides, clorofila, verde, hoja) y dejar el karaoke como un cambio sutil de blanco a gris. Tapar el hueco sin subtítulo de 19,0 s. Mover el sello "noveka · Por qué pasa" a una capa que nunca quede debajo de rayos o células, o darle fondo de vidrio (blur 20 px, borde de 1 px translúcido).
   Impacto: medio-alto (legibilidad y marca en todo el video). Esfuerzo: bajo. Costo de render: ≈ 0 % (estimado).

5. **Profundidad y textura 2D en el viaje microscópico (planos 3, 4 y 6, 6,60–14,30 s y 19,15–24,40 s).**
   Qué hacer: en la rejilla de células, tres capas con escala y desenfoque distintos (fila del frente nítida y más grande, fondo más chico, desenfocado y oscuro) con paralaje leve durante el acercamiento. Degradado interior con grano fino en células, cloroplastos y discos, y luz de borde en la membrana. Variar un poco tamaño y forma de cada célula y cloroplasto para que no se vea copiado. En el plano 6, quitar la línea horizontal pálida que cruza la fila inferior (clave-21_77, y ≈ 990 px) o convertirla en una superficie de hoja con sentido.
   Impacto: medio (sube profundidad y detalle, los dos criterios más bajos). Esfuerzo: medio. Costo de render: ≈ +3 % del total (estimado; el desenfoque por capas es lo más caro).

## 3. Se queda simple a propósito

- **El plano 6 (rebote hacia el ojo, 19,15–24,40 s) en su estructura.** Es el plano más claro del video: tres rayos, uno rebota en V, el ojo se enciende. No se le agrega cámara ni capas nuevas; solo se arregla la línea suelta y el final de los rayos azul y rojo.
- **El ojo como ilustración sencilla.** Es un elemento de lectura, no el tema. Hacerlo realista o 3D le quitaría protagonismo a la luz verde.
- **Los colores de los rayos.** Salen de longitudes de onda con fuente (ficha-visual.md, nmAColor 460/535/660 nm). No se "embellecen" con colores de marca: la exactitud es parte de la promesa del formato.
- **La ausencia de cifras.** La ficha dice que el dato no es una cifra; no hay que meter números para "dar peso".
- **La secuencia de 7 planos y sus tiempos.** El orden de escala (hoja → célula → cloroplasto → tilacoides → luz) es lo que hace entendible el dato. No se agregan planos ni se cortan.
- **La fuente siempre visible desde 19,5 s.** Pequeña y discreta está bien; solo hay que evitar que la pise el tallo.

## 4. Tabla por plano

Regla del 3D aplicada: solo un plano lo justifica. El plano 4 pide **revelación en profundidad y volumen**: un cloroplasto (tema real) que gira un poco y se abre en corte para mostrar las pilas de tilacoides adentro; en 2D hoy se ve como una elipse plana con píldoras. Ningún otro plano gana con 3D: la hoja del gancho y del cierre se resuelve con luz y sombra 2D; el zoom de escala del plano 3 ya funciona en 2D; los rayos son líneas y en 3D no ganan nada.

| Plano | Segundos | Decisión | Técnica | Costo de render (estimado) | Prioridad |
|---|---|---|---|---|---|
| 1 · hook "¿Por qué las hojas son verdes?" | 0,00–2,55 | 2D mejorado | Sol arriba a la izquierda, barrido de luz, luz de borde, sombra de contacto, balanceo con anticipación, título en blanco pleno desde el cuadro 0 | +0,5 % | Alta |
| 2 · contexto "La luz del sol trae todos los colores" | 2,55–6,60 | 2D mejorado | Hoja completa dentro del cuadro (sin tallo cortado), dispersión con un prisma de luz más ancho y grano, abrir los colores un poco antes (desde 4,5 s) para que no quede un muñón de rayo | +0,5 % | Media |
| 3 · contexto "Entra a la hoja, a células llenas de cloroplastos" | 6,60–10,65 | 2D mejorado | Rejilla en 3 capas con escala, desenfoque y paralaje; variación de forma; grano; etiqueta "célula" más grande y antes (9,0 s) | +2,5 % | Media |
| 4 · escalada "Adentro hay pilas de tilacoides cargados de clorofila" | 10,65–14,30 | 3D (un solo objeto: el cloroplasto) | three.js con `--gl=angle --concurrency=1`: cloroplasto con volumen que gira 15–20° y se abre en corte; las pilas de tilacoides suben dentro con luz que las roza. Si el 3D no entra en el tope, 2D mejorado: membrana con grosor, degradado interior, sombra de pila sobre pila | +8 % (3D); +1 % (alternativa 2D) | Media |
| 5 · escalada "La clorofila absorbe sobre todo la luz azul y la roja" | 14,30–19,15 | 2D mejorado | Membrana del cloroplasto visible, destello y encendido de disco por cada fotón, rayo que se apaga tras el impacto, sincronía con "azul" y "roja" | +1 % | Alta |
| 6 · revelación "El verde casi no lo absorbe: rebota y llega a tus ojos" | 19,15–24,40 | Dejar igual (ajustes mínimos) | Quitar la línea horizontal suelta, que azul y rojo se apaguen con destello en vez de cortarse | +0,5 % | Baja |
| 7 · remate "Por eso la ves verde: es la luz que la hoja devuelve" | 24,40–29,95 | 2D mejorado | Rayo blanco que entra, rayos verdes que salen hacia la cámara, bloom que ya existe, tarjeta de remate quieta con el CTA en el centro desde 28,5 s, tallo sin chocar con la fuente | +1 % | Alta |

Suma estimada: ≈ +6 % solo con 2D (con la alternativa 2D en el plano 4) y ≈ +14 % con el 3D del plano 4.

## 5. Tope de render extra propuesto

**+15 % sobre los 37,6 s medidos, es decir ≈ +5,6 s (render total ≤ 43 s en la RTX 4060).** Es una estimación. Alcanza para todas las mejoras 2D (≈ +6 %) y para el cloroplasto 3D del plano 4 (≈ +8 %, del orden de +0,5 a +1 s de render por cada uno de sus 3,65 s). Si al medir el plano 4 en 3D se pasa del tope, se usa la alternativa 2D de ese plano y el resto se mantiene.
