# Diseñador: datos curiosos (F16)

Formato de puro entretenimiento (vistas y seguidores; sin enlaces ni mensajes de Noveka). La definición completa del formato está en `docs/referencias/FORMATO-DATOS-CURIOSOS.md`. El guion llega ya revisado por `revisar-dato.mjs` (veracidad, fuentes, coherencia). Este archivo dice **cómo se ve y cómo se arma**.

El Anuncio Pro v1 no se toca. Este formato tiene su propia composición (`tools/render-local/src/dato/`) y su propio armador (`tools/render-local/dato.mjs`). Solo importa constantes y curvas de `src/anuncio/` (zona segura, curvas, fondos, iconos, vidrio).

## 1. De guion a storyboard

Cada escena del guion es un plano del storyboard (`tools/render-local/storyboards/datos/<id>.json`):

```json
{
  "id": "dc-amplio-mito01",
  "serie": "mito_o_verdad", "subtema": "", "semilla": 101,
  "fuente_rotulo": "Fuente: Editor A (2025) y Editor B (2024)",
  "numeros_contexto": [],
  "musica": "pulso",
  "planos": [
    { "rol": "hook", "frase": "…la frase exacta de la voz…", "ancla": "palabra de la frase",
      "visual": "pregunta", "porque": "por qué esta imagen ilustra esta frase",
      "datos": { "texto": "…", "cursiva": "…" } }
  ]
}
```

- `rol`: hook, contexto, escalada, revelacion, remate (los mismos del guion). Un rol puede repetirse si el guion tiene más de 5 escenas.
- `frase`: la línea de voz de esa escena, tal cual. `ancla`: una palabra de la frase que la imagen muestra.
- `porque`: mínimo 20 caracteres. Si no se puede escribir, la imagen no sirve.
- `fuente_rotulo`: sale en pantalla en la revelación y el remate. Es obligatorio.
- Cada cifra que se ve en la pieza tiene que decirse en la frase (en número o en palabras), o ir en `numeros_contexto` (máximo 2, y solo si también está en las fuentes del guion).

## 2. Lenguaje visual de datos (piezas)

| Pieza (`visual`) | Para qué | `datos` |
|---|---|---|
| `pregunta` | Gancho de Mito o verdad y Por qué pasa: la pregunta completa desde el cuadro 0 | `texto`, `cursiva` |
| `numero-grande` | Número del día: contador de rodillo (odómetro) que gira hasta la cifra, con raya que se dibuja | `valor`, `etiqueta`, opc. `prefijo`, `sufijo`, `decimales`, `desde` |
| `lado-a-lado` | Comparación visual: dos tarjetas de vidrio con barras que crecen; la mayor se ilumina | `a`, `b` (`etiqueta`, `valor`, `icono`), `unidad` |
| `grafico-barras` | Ranking corto (máx. 5): barras que se dibujan una a una, una destacada | `barras[]` (`etiqueta`, `valor`), `destacar`, `titulo`, `unidad` |
| `grafico-linea` | Tendencia en el tiempo: la línea se dibuja y los puntos aparecen con ella | `puntos[]` (`x` texto, `y` número), `titulo` |
| `pictograma` | Proporciones ("3 de cada 10"): figuras que se encienden | `total` (≤ 20), `destacados`, `icono`, `etiqueta` |
| `mapa-simple` | Lugares: puntos y ruta sobre una retícula. Siempre dice "Esquema, no a escala" | `puntos[]` (`x`, `y` de 0 a 1, `etiqueta`), `ruta` |
| `icono-dato` | Contexto: icono lineal grande + frase; `chips` = segunda acción (etiquetas que aparecen) | `icono`, `texto`, `cursiva`, `chips[]` (≤ 4) |
| `veredicto` | Revelación de Mito o verdad: sello MITO / VERDAD / DEPENDE con golpe | `veredicto`, `explica`, `cursiva` |
| `texto-cinetico` | Frase clave palabra por palabra, al ritmo de la voz | `texto`, `destacar[]` |
| `remate` | Cierre y bucle: frase + CTA suave + raya que se dibuja hasta el final | `texto`, `cursiva`, `cta` |

Iconos disponibles: los de `src/anuncio/ui.tsx` (`ICONOS`): silla, tijeras, calendario, telefono, chat, foto, color, stock, menu, horario, mesa, persona, bot, lupa, check, tienda, etiqueta, campana, hamburguesa, rayo. Si hace falta otro, se dibuja nuevo en 24×24 lineal; nunca se baja de internet.

Reglas de las piezas:
- Una pieza por plano. El primer plano solo puede ser `pregunta`, `numero-grande`, `texto-cinetico`, `lado-a-lado` o `pictograma`: el cuadro 0 ya tiene texto y movimiento (nunca negro).
- Un gancho con número arranca cerca de la cifra (82 %) y termina de contar: se lee desde el primer cuadro.
- El contador es de rodillo exacto: una cifra solo gira cuando la de abajo pasa de 9 a 0. Nunca se ve una cifra que no es.
- Las animaciones ocupan casi todo el plano (contador, barras, pictograma, chips). No hay bucles: todo va de inicio a fin una sola vez. Hay además una deriva lineal de cámara y una luz de ambiente que cruza el plano una sola vez.
- Un plano de más de 4 s con `pregunta`, `veredicto` o `icono-dato` sin chips se parte en dos o lleva segunda acción (el armador avisa).
- Mapas: solo esquemas. Nunca se dibuja un país o una región "a mano" como si fuera exacto.
- Gráficas con cifras de ejemplo no se publican: toda cifra viene de la ficha del guion.

## 3. Identidad del formato

- Base Noveka siempre: fondos `#05070B` / `#0B0F17`, azules `#60A5FA` o `#3B82F6`, texto `#F8FAFC` / `#94A3B8`, vidrio con borde de 1 px y blur 20 px.
- Más luminoso que el anuncio: cada serie tiene un color (de las paletas ya probadas con contraste AA):
  - Número del día: ámbar `#FFC15A`.
  - Mito o verdad: coral `#FF7A59`. El veredicto usa coral para mito, menta `#45E3B5` para verdad y ámbar para depende.
  - Por qué pasa: lila `#B79BFF`.
  - Comparación visual: menta `#45E3B5`.
  - Dato del día: cielo `#7DD3FC`. Por subtema: animales menta, civilizaciones ámbar, tradiciones coral, cualquier cosa lila.
- Cabecera discreta arriba a la izquierda, dentro de la zona segura: punto azul + "noveka" al 60 % + chip con el nombre de la serie (y el subtema en Dato del día).
- Letra: sans pesada + serif cursiva (las mismas OFL del anuncio). Una entrada de texto por video (máscara, desenfoque, tracking, escala o subida).
- Subtítulos palabra por palabra en la banda fija. Si la pieza ya muestra casi la misma frase (60 % de palabras), no se repiten abajo; en su lugar, la frase de la pieza se enciende palabra a palabra a ritmo de lectura.
- Rótulo "Fuente: …" sobre la banda de subtítulos en la revelación y el remate.
- Zona segura: todo dentro de x 86–930, y 154–1536 (TikTok e Instagram). Subtítulos en y 1330–1520.

## 4. Transiciones motivadas

Se eligen por la relación entre planos y nunca se repiten en un video:
- hook → contexto ("explica"): empuje, corte en movimiento o match de color.
- → escalada ("intensifica"): whip pan, zoom a través o whip tilt.
- → revelación ("revela"): máscara en círculo, barrido de luz o enfoque.
- → remate ("cierra"): cinta, empuje vertical o corte seco.

Los movimientos de cámara tampoco se repiten dentro del video.

## 5. ADN y similitud (cero reciclaje)

- ADN de diseño de cada video: transiciones, cámaras y fondos por plano, letra, entrada de texto y acento. Se guarda en `tools/render-local/estado/historial-dato.json`.
- Antes de renderizar, el ADN se compara con los últimos 10 datos curiosos (pesos: transiciones 30 %, cámaras 30 %, fondos 15 %, letra 15 %, entrada 10 %). Si pasa de 20 % contra alguno, se prueba otra semilla (hasta 80). La letra y la entrada del video anterior se evitan siempre.
- La secuencia de piezas es contenido (Mito o verdad siempre cierra con veredicto), así que no cuenta en el ADN. Pero si es 80 % igual a la de otro video, el armador avisa para cambiar al menos una pieza.
- Después del render, `similitud.mjs` compara los cuadros con los últimos 10 videos de la cuenta (datos curiosos y anuncios). Para estar listo debe quedar por debajo de 20 %, con meta de 10 %.

## 6. Sonido

- Música propia de `musica.mjs` (pulso, ambiente, tensión; nunca la misma del video anterior). Efectos propios de `sfx.mjs`: tick al arrancar y cuando aterriza un número, golpe en el veredicto, riser antes de la revelación y whoosh en las transiciones de barrido. Todo está generado por fórmula, con licencia en `assets/LICENSES.md`. No se descarga nada.
- Sin voz (piloto): la música va más presente (0,55). Con voz: 0,12 con sidechain, igual que el anuncio.
- Todo se normaliza a -14 LUFS con pico de -1,5 dBTP.
- Voz natural de ElevenLabs solo cuando Juan José lo pida (el piloto va sin voz). Con voz, se pasa `--voz=<carpeta con voz.json y voz.mp3>` y los tiempos salen de la voz real.

## 7. Cómo se corre

```powershell
cd tools/render-local
node dato.mjs storyboards/datos/<id>.json --cuadros=0,45,300   # cuadros sueltos para revisar rápido
node dato.mjs storyboards/datos/<id>.json                       # video completo
```

Salida en `out/dato/<id>/`:
- `<id>.mp4`, `portada.jpg`
- `storyboard.md` y `storyboard.png` (hoja con cuadro, frase, porqué, pieza, movimiento, transición y coherencia)
- `hoja.png` (contact sheet) y `ritmo.txt`
- `qa.txt`
- `plan.json`
- `metricas.json` (va a `video_briefs.metricas.datos_curiosos.diseno` cuando se cree el brief)

`listo: true` solo si se cumple todo esto:
- La coherencia pasa en todos los planos.
- No hay bucles ni saltos dentro de los planos.
- El primer cuadro tiene brillo y movimiento.
- QA sin parpadeos ni saltos, y nada claro en los bordes fuera de las transiciones.
- Similitud por debajo de 20 %.
- Ninguna transición ni movimiento se repite.
- El audio queda en -14 ± 1 LUFS.
- No hay avisos. Los avisos son:
  - duración fuera de 15–30 s;
  - revelación antes de la mitad;
  - gancho de más de 2,5 s;
  - plano largo sin segunda acción;
  - más de 15 % de planos quietos;
  - secuencia de piezas repetida.

Si un video falla por algo que se repite, se arregla la pieza o el armador, y la regla se agrega aquí (como en las otras skills).

## 8. Errores ya corregidos en las pruebas (2026-12-18)

- **La primera prueba parecía un anuncio de Noveka** ("70 mensajes; a mano 2 horas contra 10 minutos con respuestas guardadas"). Juan José la rechazó: eso no es un dato curioso. Ahora, tanto `revisar-dato.mjs` (Guionista) como `dato.mjs` (Diseñador) rechazan cualquier problema → solución de servicio: "a mano contra…", "con un bot en X minutos", "respuestas guardadas", "ahorras tiempo", "automatiza", "tu negocio necesita", "te ayudamos". Un dato curioso sorprende solo. Desde el ajuste del 2026-12-18 ya no hay carril afín: ningún dato habla de Noveka. Las pruebas de render también siguen esta regla (`storyboards/datos/prueba-gatos.json`).
- El remate quedaba quieto: ahora el signo de pregunta del gancho vuelve y crece (bucle visual).

- Contador que parpadeaba al cambiar cifras: se reemplazó por el rodillo con desenfoque de movimiento.
- Un rodillo "suavizado" mostró 79 cuando iba en 69: se volvió al odómetro exacto. La veracidad va antes que la suavidad.
- 34 % de planos quietos: se estiraron las animaciones a todo el plano y se agregaron deriva, luz de ambiente y chips. Quedó en 6 %.
- Subtítulos repetían el texto de la pieza: ahora se ocultan y la frase se enciende palabra a palabra.
- Círculo con radio negativo por redondeo en la gráfica de línea: se limita a 0.

## El tema es el protagonista (desde 2026-12-18, manda sobre las secciones anteriores)

El piloto hecho con piezas de datos (pictograma, barras, sello y cierre de texto) fue rechazado: no se veía el gato ni su ojo. Desde ahora un dato curioso se arma con planos `"visual": "tema"`, y su escena se dibuja **desde cero para cada video** en `tools/render-local/src/dato/temas/<tema_modulo>.tsx`, que se registra en `temas/index.ts`. Las piezas de datos de antes (número grande, barras, pictograma, mapa, icono) solo entran si el dato mismo es una cifra, y nunca pasan del 15 % del tiempo.

**Storyboard de tema.** Cada plano lleva:

| Campo | Qué es |
|---|---|
| `escena` | La escena que se dibuja en `temas/<tema_modulo>.tsx`. |
| `muestra` | La columna "qué parte real del tema se ve". |
| `estructuras` | Los ids de la ficha visual que aparecen en el plano. |
| `pasos` | Los pasos del mecanismo que se muestran. |
| `tecnica` | Una de: `zoom-escala`, `corte`, `rayos`, `proceso`, `con-y-sin`, `flujo`, `seguimiento`, `escena`. |
| `etiquetas` | De 1 a 3 palabras; cada una nombra una estructura de la ficha. |
| `titulo` | Solo en el gancho. |
| `sello` | Mito, verdad o depende; va encima de la ilustración. |
| `cta` | Solo en el remate. |

El JSON trae también `ficha` (la ficha visual del Guionista) y `tema_modulo`. `storyboard.md` muestra la columna "qué parte real del tema se ve", las estructuras, la técnica y la cobertura.

**Recetas** (`src/dato/recetas.tsx`). Son técnicas, no dibujos guardados:
- `zoomG`: zoom de escala con interpolación logarítmica, del animal o la planta al órgano, la célula o la molécula.
- `LineaCorte` más un `clipPath`: corte transversal.
- `Rayo`, con el color real por longitud de onda (`nmAColor`): rayo que entra, se refracta, se absorbe (`desvanece`) o rebota.
- `Fotones`: partículas que salen una tras otra y viajan una sola vez, nunca en bucle.
- `Destello`: absorción o rebote.
- `Etiqueta`: de 1 a 3 palabras, con línea guía y dentro de la zona segura.
- `azar`: texturas deterministas.

**Cómo dibujar.**
- Se investiga la estructura real en la ficha. Las referencias sirven solo para entender la anatomía o el mecanismo: no se copia ni se calca. Si se usa una imagen de referencia (por ejemplo, de Wikimedia Commons con la licencia revisada), se registra en `assets/LICENSES.md`.
- Vectores 2D con paralaje y movimiento de cámara. El 3D solo entra si el tema lo exige.
- Las ilustraciones pueden repetirse dentro del mismo video (por ejemplo, el ojo en corte), nunca entre videos.

**Chequeos de `dato.mjs`.** Rechazan el video antes de renderizar (sale con código 3) si pasa cualquiera de esto:
- falta la ficha o tiene partes sin 2 fuentes;
- el tema se ve menos del 70 % del tiempo;
- las gráficas o iconos pasan del 15 %;
- hay un plano de solo texto, salvo un gancho de menos de 1,5 s;
- un plano dibuja una estructura o un paso que no está en la ficha;
- la voz del plano no nombra nada de lo que se ve;
- una etiqueta pasa de 3 palabras o no está en la ficha;
- aparece una cifra que no está en `ficha.cifras`, incluidas fracciones como "una sexta parte";
- hay una metáfora sin justificar;
- el cierre no muestra el tema.

`metricas.json` guarda `cobertura` (porcentajes) y `chequeos_tema`. En videos de tema, el ADN compara la secuencia de técnicas en lugar de la de piezas.

**Errores corregidos en el piloto del 18 dic.**
- Escenas sin fondo propio dejaban ver el fondo genérico y una mancha de color: toda escena pinta su fondo.
- Un zoom de escala demasiado rápido sobre una textura fina (células) daba saltos en el QA: el zoom va de 1 a 4,5 y la cámara del segundo nivel sube de 1,1 a 2,2 en forma lineal.
- Las escenas muy oscuras hacían que el pulso de compresión del keyframe contara como parpadeo: el fondo no baja de `#0B1322` y la ilustración no se apaga más del 30 %.
- Las palabras de los subtítulos que aún no se han dicho van al 86 % de opacidad: si van muy tenues, el cambio de página parece un parpadeo.
- El CTA del remate va arriba, en la zona del título, para no tapar la ilustración ni el rótulo de la fuente.
