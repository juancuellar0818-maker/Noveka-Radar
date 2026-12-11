# Anuncio Pro: recetas del diseñador

> **Estándar oficial v1** (etiqueta `anuncio-pro-v1-aprobado`). Ejemplos de referencia de calidad: `docs/anuncio-pro-v1/` (2 videos, storyboards, contact sheets, ADN y reporte). Aplica solo al formato anuncio.

Un anuncio de motion graphics profesional tiene:
- coherencia;
- 2D elegante;
- 3D puntual y de alta calidad;
- transiciones de editor;
- texto y subtítulos impecables.

Esta guía guarda el **conocimiento** para lograrlo: recetas, reglas y criterios. **Nunca guarda archivos renderizados.** Cada video modela, anima y renderiza sus elementos desde cero con su propia semilla. No hay librería de piezas ni planos prerenderizados, y nada se reutiliza entre videos.

El código vive en `tools/render-local/` y corre en el PC de Juan José (RTX 4060):
- `anuncio.mjs`: el comando.
- `src/anuncio/diseno.js`: plan, coherencia y ADN.
- `ui.tsx`: primitivas 2D.
- `visuales2d.tsx`: las recetas 2D.
- `modelos3d.tsx`: las recetas 3D.
- `Escena3D.tsx`: estudio, luz y posproceso.
- `AnuncioPro.tsx`: planos, transiciones, titulares, subtítulos y CTA.
- `Storyboard.tsx`: la hoja del storyboard.

```
node anuncio.mjs storyboards/<video>.json [--job=<uuid de video_jobs>]
```

## 1. Storyboard primero (obligatorio)

El diseñador escribe `storyboards/<video>.json` antes de renderizar nada. Lleva una fila por plano con estos campos:

| Campo | Qué es |
| :-- | :-- |
| `frase` | La frase **exacta** de la voz. Los tiempos se sacan solos de `voz.json`. |
| `visual` | Una receta del catálogo (abajo). |
| `sujeto` | Solo si es 3D o mixto: el objeto del nicho y de la frase. |
| `ancla` | Las palabras de la frase que la imagen ilustra. Tienen que estar en la frase. |
| `porque` | Qué ve el espectador y por qué eso ilustra la frase, en una oración. |
| `relacion` | Relación con el plano anterior. Elige la transición: `mismo-objeto`, `causa`, `contraste`, `revela`, `continua`, `lista`, `tiempo`, `foco` o `cierre`. |
| `titular` | Opcional. `{ texto, cursiva }`: la frase clave en pantalla. |
| `rol` | `gancho` o `cta`. |
| `layouts` | Opcional. Para forzar la composición. |

**Regla de oro:** lo que se ve ilustra, literal o metafóricamente, lo que se dice en ese momento. Ejemplos:
- "¿celular en azul?": el celular cambiando a azul. Nunca unos audífonos.
- "revisar la vitrina y la caja": la vitrina, con lupa o caja.
- "no inventa precios": una etiqueta de precio contra la lista oficial.

**Chequeo automático (`revisarCoherencia`).** Verifica cuatro cosas:
1. Cada palabra del `ancla` está en la frase.
2. Alguna palabra del `ancla` está en el léxico de los conceptos que ilustra el visual (`LEXICO`, `VISUALES[x].ilustra`).
3. El sujeto 3D es de ese visual.
4. Hay un `porque`.

Si un plano falla, el storyboard se rechaza y no se renderiza nada. La hoja `storyboard.png` muestra el resultado de cada plano. Para un visual nuevo, agrégalo a `VISUALES` con sus conceptos y escribe su receta. Para una palabra nueva, agrégala al concepto que corresponda en `LEXICO`. Nunca afloje el chequeo para que pase un plano mal pensado.

## 2. Cuándo 3D y cuándo 2D

**El 3D va solo donde el 2D no alcanza:**
- el producto protagonista;
- una revelación;
- el gancho;
- el giro;
- el cierre.

**Límites del 3D:**
- Del 30 % al 40 % del tiempo. `anuncio.mjs` lo mide y lo reporta.
- Máximo un objeto 3D protagonista por plano. Un objeto desenfocado al fondo, como el celular con su aviso en la cocina, no cuenta.
- Los objetos son del nicho y de la frase, por ejemplo celular, caja, etiqueta, hamburguesa o comanda. Nada genérico de relleno.

**El resto es 2D elegante o mixto:**
- UI 2D sobre un plano en perspectiva.
- Objeto 3D con gráficos 2D alrededor: la lista de precios junto a la etiqueta, o las burbujas junto al celular.
- Recursos de una vez por video: el chat de vidrio o el celular con mensajes. No van en todos los videos.

## 3. Recetas 3D (`modelos3d.tsx`)

Cada receta recibe parámetros de la semilla (`paramsModelo`). Dos videos nunca dan el mismo modelo.

- **Celular**:
  - Cuerpo `RoundedBoxGeometry` con radio de esquina y grosor variables.
  - Marco de metal cepillado (anisotropía), pulido o plástico satinado.
  - Dorso de vidrio esmerilado, brillante o mate, con clearcoat.
  - Frente de vidrio negro.
  - Pantalla dibujada en un lienzo: degradado, hora y curvas. Nunca un blanco plano emisivo.
  - Módulo de cámaras de 5 formas, con 2 a 4 lentes y anillos metálicos. Lente oscuro iridiscente.
  - Flash, botones laterales (número y lado), logo genérico como disco sin marca, y desgaste con ruido en la rugosidad.
- **Caja del celular**:
  - Base, tapa y bandeja con biseles.
  - Cartón con sheen y ruido.
  - Grabado en la tapa: silueta, línea o punto.
  - La tapa sube y se inclina hacia atrás.
- **Hamburguesa**:
  - Panes con `LatheGeometry`, carne con borde irregular y bump.
  - Queso que cae por las esquinas (desplazamiento por distancia), lechuga ondulada y tomate con algo de transmisión.
  - Ajonjolí distribuido sobre el domo.
  - Por semilla: número de carnes, capas, tostado, inclinación y salsa.
- **Comanda**: papel térmico que sale de la ranura de una impresora con biseles. Se ve solo el tramo impreso y la punta se curva. Texto en lienzo.
- **Etiqueta de precio**:
  - Forma de punta, recta o muesca, con agujero, extruida con bisel.
  - Cordel con `TubeGeometry` en curva natural.
  - Precio con la marca "Ejemplo".

**Reglas de modelado:**
- Biseles siempre; nunca una caja cruda.
- Proporciones reales del objeto.
- Detalles que lo hacen creíble: botones, costuras, tapas, cables.
- Nada de marcas reales.

**Materiales (PBR):**
- Vidrio: `transmission` y `ior`, o clearcoat si es opaco.
- Metal: metalness 1 y roughness de 0,15 a 0,35.
- Plástico: mate (0,5–0,7) o satinado (0,35 con clearcoat).
- Cerámica: roughness 0,3 y clearcoat.
- Tela: `sheen`.
- Normales y rugosidad sutiles con texturas de ruido propias.

**Luz de estudio (`Escena3D.tsx`):**
- Principal direccional con sombra suave.
- Relleno hemisférico bajo.
- Contraluz (spot detrás) del color de acento aclarado, para dibujar el borde.
- Entorno con softboxes (`Lightformer`) para los reflejos.
- Sombras de contacto.
- Oclusión ambiental (N8AO).

**Posproceso:**
- Profundidad de campo enfocada en el sujeto.
- Bloom con umbral alto: el brillo nace de la luz, nunca de un halo pegado.
- Aberración cromática mínima, grano 3,5 % y viñeta.

**Fondos con intención:**
- `estudio-infinito`
- `superficie`: madera o piedra según el nicho.
- `ambiente-local`: luces del local desenfocadas.
- `degradado`: de la paleta.

**Prohibido:** el fondo negro con estrellas.

**Encuadre:**
- La cámara se aleja hasta que el sujeto cabe en su rectángulo del layout.
- El lente se desplaza (`setViewOffset`) para centrarlo ahí. El sujeto nunca queda debajo del titular ni de los subtítulos.

## 4. Recetas 2D (`visuales2d.tsx`, `ui.tsx`)

**Catálogo:**
- `barras-perspectiva`: barras en un piso inclinado que crecen con resorte. Las lejanas se desenfocan y la destacada va en el acento.
- `reticula-piezas`: 6 piezas de vidrio; se enciende una.
- `cinta-iconos`: cinta curva en diagonal con iconos de vidrio monocromos que llegan cuando la voz los nombra. Etiqueta en sans + serif cursiva.
- `inventario-lupa`, `etiqueta-verifica` (lista oficial), `catalogo-escaneo`, `calle-frente`, `fila-clientes`.
- `notificacion`, `dos-chats`, `riel-comandas`, `reloj-espera`, `menu-agotado`, `traspaso`.

**Primitivas:**
- `Vidrio`: Liquid Glass con borde de 1 px, blur de 20 px y brillo interno.
- `Trazo`: stroke reveal.
- `Icono`: iconos lineales propios.
- `IconoVidrio`.
- `Fondo2D`: degradado radial, retícula en perspectiva, ambiente con bokeh o cinta de fondo.

**Composición:**
- Cada plano ocupa su rectángulo del layout. Si no tiene titular, ocupa toda la zona de composición.
- Retícula y espacio negativo; nada flotando sin intención.
- Base oscura premium y **un** acento por video, siempre claro (contraste AA).

## 5. Transiciones de editor (`AnuncioPro.tsx`)

Se eligen por la `relacion` del storyboard y **no se repiten dentro del video**. La secuencia tampoco repite la del video anterior.

| Relación | Opciones |
| :-- | :-- |
| mismo-objeto | match de forma, corte en el movimiento, match de color |
| causa | zoom a través del sujeto, máscara circular desde el objeto, empuje con paralaje |
| contraste | whip pan con motion blur, corte seco al ritmo, whip vertical |
| revela | máscara con la forma del sujeto, barrido de luz, máscara circular |
| continua | cinta que cruza y conecta, corte en el movimiento, empuje |
| lista | barrido de luz, cinta, corte seco |
| tiempo | whip vertical, zoom a través, whip pan |
| foco | rack focus (desenfoque, corte, enfoque; sin fundido), match de color, máscara de forma |
| cierre | máscara de forma, match de forma, zoom a través |

**Prohibido:** fundidos genéricos y cortes sin intención.

Los cortes (seco, match o movimiento) caen en el inicio de una palabra. Las transiciones con movimiento llevan whoosh o tick (`public/sfx`, propios).

## 6. Animación sin bucles

- Cada movimiento es **una sola curva** que va del inicio al fin del plano, calculada con sus segundos.
- Si el plano es largo, el movimiento va más lento o suma acciones secundarias: deriva de cámara, luz que recorre el objeto o un detalle 2D. Nunca se repite un ciclo.
- Curvas con peso: `bezier-noveka` (0,16, 1, 0,3, 1), `expo-out`, `quint-inout`, `back-suave` y resorte amortiguado.
- Anticipación y asentamiento. Nada de rotación lineal infinita, `sin(t)` sin amortiguar ni indicadores en bucle.
- **3D**: giro que revela, dolly en arco, grúa que baja, push macro, órbita corta, elevación, inclinación con luz y travelling lateral.
- **2D**: deriva diagonal, empuje lento, paralaje, inclinación en perspectiva, acercamiento a foco, paneo guiado, asentamiento, barrido lateral, zoom que revela, rotación suave, descenso y elevación.
- Un mismo tipo de movimiento no se repite dentro del video, y el giro de producto no se repite en dos videos seguidos.
- Un objeto que vuelve (por ejemplo, el celular en el gancho y en el cierre) vuelve con otro ángulo, otra luz y otra acción.
- **Chequeo** (`anuncio.mjs`): compara miniaturas de todos los cuadros dentro de cada plano.
  - **Ciclo:** un cuadro vuelve a ser casi idéntico a uno de hace 0,5 s o más después de haber cambiado.
  - **Salto:** la diferencia entre dos cuadros seguidos es 7 veces mayor que la mediana del plano.
  - Si hay un ciclo o un salto, el video no queda listo y el plano se rediseña.

## 7. Texto

**Titulares:**
- La frase clave del storyboard, compuesta con el sujeto en el rectángulo de texto del layout. Nunca siempre arriba a la izquierda.
- Sans display pesada más una palabra en serif cursiva del color de acento.
- Escala fija de 3 tamaños por video (S, M, L).
- La puntuación va pegada a la palabra.
- Seis entradas, sin repetir dos seguidas: máscara, desenfoque a foco, tracking, barrido de luz, subida por palabra y escala.

**Subtítulos:**
- Capa aparte, palabra por palabra, en una banda fija de la zona segura, por debajo de la composición.
- La palabra activa va en el acento, las dichas en blanco y las que faltan al 42 %.
- Píldora de vidrio para el contraste. Páginas de unas 24 letras, siempre dentro de un plano.

**Contraste:** siempre alto. Texto #F8FAFC y acentos claros, nunca verde apagado sobre negro.

**Sonido:** la voz manda. La música de fondo va baja (`volMusica` 0,12 en `anuncio.mjs`) y se hunde aún más cuando habla la voz (sidechain, ratio 12). Debe acompañar, nunca distraer (corrección de Juan José, 2026-12-10). Los efectos (whoosh, tick) se quedan como están. Todo se normaliza a -14 LUFS.

**CTA:** "Comenta", luego la PALABRA en grande con barrido de luz y subrayado que se dibuja, y debajo la promesa en serif cursiva.

## 8. Originalidad y ADN

Cada video sale de su semilla. La semilla define:
- paleta (base oscura y un acento);
- pareja tipográfica (4 sans × 3 serif, todas OFL);
- layouts;
- curvas;
- transiciones;
- parámetros de cada modelo.

`metricas.json` (y `video_briefs.metricas.anuncio` con `--job`) guarda el **ADN**: modelos con sus parámetros, animaciones (tipo, ángulos, velocidad, easing), cámaras, transiciones, paleta, tipografía y layouts.

Antes de renderizar, el ADN se compara con el de los últimos 10 videos (`estado/historial-anuncio.json`):
- Si un **modelo** se parece más de 20 %, solo ese modelo cambia de semilla.
- Si las **animaciones**, las **cámaras** o la **secuencia de transiciones** se parecen más de 20 %, se rediseña el plan.

Después del render, `similitud.mjs` compara los cuadros con los de los últimos 10. La meta es menos de 10 %.

## Errores conocidos del storyboard (revisar antes de renderizar)

Cada uno salió en un lote real; el primero ya lo rechaza `anuncio.mjs` solo, los demás se revisan a mano en la hoja de contactos (`hoja.png`) antes de subir.

1. **`diagrama-pasos` con `activos` parcial.** Solo se encienden los pasos de `activos`; el resto no se ve y el plano queda con rayitas vacías unos 5 s. Regla: no pongas `activos` (se encienden todos, en orden), o cubre los pasos que faltan en otro `diagrama-pasos` posterior con el mismo `titulo`. Si el plano dura más de 3 s, dale a cada paso un `at` con la palabra que lo dice. (Lote de diciembre 2026: óptica, flores, fotógrafo y viajes salieron así y hubo que rehacerlos.)
2. **Textos por defecto de otro nicho.** `recordatorio-cita` trae por defecto "¿quedará vacía?" (de uñas): en otro nicho define siempre `vacia`, `reservada` y `objetoAntes`. Antes de subir, lee todos los textos visibles de la hoja y busca palabras de otro negocio.
3. **Planos sin nada que mirar.** Si en la hoja de contactos un plano muestra más de 2 s un marco vacío o pasos apagados, está mal: arréglalo antes de gastar tiempo de render en el resto.
4. **Nunca lances pruebas de coherencia (`--cuadros=0,0`) mientras hay un render en marcha:** compiten por la GPU y el render falla por timeout (pasó con el video de técnico).
5. **Revisión obligatoria antes de subir:** `qa-video.mjs` + mirar `hoja.png` completa. Los "saltos" en el cambio al CTA y el destello de luz son normales; un plano vacío, un texto de otro nicho o un objeto cortado no.
6. **El disco C: se llena si quedan bundles de Remotion.** Cada `bundle()` copia todo `public/` (con los fotogramas de Blender, ~5 GB) a `%TEMP%\remotion-webpack-bundle-*` y Remotion no lo borra: el 10 dic 2026 había 205 carpetas, 352 GB, y los renders fallaron con "no space left on device". Desde ahora `lib/motor.mjs` borra su bundle y `public/blender` al terminar, fallar o ser detenido, y al arrancar limpia bundles de más de 20 min. Regla: empaquetar siempre con `empaquetar()` o `empaquetarPublico()` (nunca `bundle()` directo) y, antes de un lote, mirar el espacio libre (mínimo 30 GB). Si un render falla por falta de espacio, no lo repitas: libera primero.
