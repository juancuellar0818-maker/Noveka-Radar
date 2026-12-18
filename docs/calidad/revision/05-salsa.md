# Revisión visual: 05-salsa (anuncio F14, lote C, 10 dic)

Revisión hecha solo con imágenes: `contact.png` (un cuadro cada 0,5 s) y los cuadros clave `clave-1_54`, `clave-5_4`, `clave-12_68`, `clave-19_52`, `clave-22_88`, `clave-25_88`. Contexto leído: `storyboard.md`, `plan.json`, `metricas.json`, `ritmo.txt` y `docs/anuncio-pro-v1/README.md`.

Datos de partida que pesan en la revisión:
- `metricas.json` marca `"listo": false`. Blender se cayó en los dos planos 3D (código 3221225477) y el render siguió con three.js.
- El 3D ocupa el 22 % del tiempo. Los dos anuncios aprobados del estándar v1 tienen 33–36 %.
- `ritmo.txt` reporta 3,5 s de planos quietos (13 % del video: 5,8–7,8 s y 16,3–17,8 s) y 7 cuadros pobres (8,0–12,5 s).
- Render medido: 28 s para 27,3 s de video, es decir, unos 1,0 s de render por segundo de video.

## 1. Puntajes (1–5)

| Criterio | Puntaje | Evidencia y por qué |
|---|---|---|
| Profundidad y capas | 3 | En `clave-22_88` las barras tienen perspectiva, reflejo en el piso y desenfoque de las barras de los extremos; ahí sí hay capas. En `clave-1_54` y `clave-25_88` la maraca está sobre un estudio infinito con el horizonte marcado como una línea dura y una sombra de contacto apenas visible. Los planos 2D (`clave-5_4`, `clave-12_68`, contact 8,0–11,5 s) son una sola capa sobre un bokeh morado. |
| Luz y color | 3 | La paleta noche-caleña es coherente en todo el video. En `clave-1_54` hay luz de borde y brillos especulares sobre la maraca, pero el fondo es plano y el piso lavado. La luz no lleva la mirada: en `clave-12_68` el foco morado cae abajo a la derecha, lejos de las tarjetas. En la contact (8,0–11,5 s) el halo radial es lo único que hay en pantalla. |
| Calidad del movimiento | 2 | Hay 3,5 s de imagen quieta (contact 5,5–7,5 s, el reloj, y 16,0–17,5 s, el chat). La maraca no se agita en ningún momento aunque el `porque` del plano 1 dice que "suenan": solo se mueve la cámara (contact 0,0–2,5 s). Entre 10,5 y 11,5 s la pantalla queda vacía mientras la voz dice "Un asistente explica". Los easings están bien (las tarjetas entran con inclinación en contact 12,0–13,5 s), pero el conjunto se siente a saltos. |
| Tipografía y legibilidad | 3 | Los subtítulos en píldora son legibles, tienen la palabra clave en lila y quedan en zona segura (y ≈ 1380–1470 en todos los clave). Fallas: en `clave-5_4` "26 dic 4:00 p. m." se parte en dos líneas ("p." / "m.") y la aguja del reloj tapa el "4". El chip "Academia de vacaciones" (contact 7,0 s) es diminuto e ilegible en celular. El texto de las tarjetas y del chat (contact 13,5–17,0 s) es chico para 9:16. En contact 18,5 s el subtítulo sale casi transparente. |
| Composición y encuadre | 2 | En el plano 3 (contact 8,0–10,0 s) hay una frase pequeña arriba a la izquierda y el resto del cuadro vacío. En `clave-12_68` las tarjetas ocupan solo la mitad izquierda del tercio superior, y en contact 14,0 s quedan apretadas arriba con mucho vacío abajo. En `clave-22_88` la barra 1 queda cortada por el borde. `clave-19_52` (ficha) sí está bien compuesto. |
| Coherencia dicho/visto | 3 | El plan pasa sus chequeos y casi todos los planos tienen su imagen. Hay tres huecos: (a) "Un asistente explica" en 10,5–11,5 s se dice sobre una pantalla vacía; (b) la Feria, que es el gancho emocional, nunca se ve (solo aparece como texto); (c) en `clave-22_88` las barras tienen alturas distintas, lo que sugiere cantidades que no existen, porque "6 piezas" no es una medida. |
| Riqueza de detalle | 3 | La ficha de `clave-19_52` tiene buen microdetalle: borde de vidrio, checks y el sello "DATOS DE EJEMPLO". El modelo de maracas en `clave-1_54` y `clave-25_88` es pobre: son dos maracas fusionadas una dentro de la otra, paradas sobre los mangos como un trípode y con una banda plateada en X que parece una boca. A primera vista no se lee como maracas. La barra 4 de `clave-22_88` se ve como una cinta plana (sin caras laterales y con la tapa separada del cuerpo). |
| Consistencia de marca | 3 | Las tarjetas y la ficha de vidrio cumplen el lenguaje Liquid Glass (`clave-19_52`), y la tipografía Sora + DM Serif es constante. Pero la paleta es morada y no usa los acentos azules de Noveka (#1D4ED8, #3B82F6, #60A5FA), y la maraca verde/azul sobre gris (`clave-25_88`) no conversa con el resto. En el CTA (`clave-25_88`) hay un artefacto: un rectángulo lila detrás de la "A" de SALSA, que parece un error y no un efecto. |
| Gancho (0–3 s) y cierre | 3 | El cuadro 0 (contact 0,0 s) tiene sujeto, movimiento de cámara y una pregunta ("¿Tienen clases de…"), pero el titular "Para la Feria" entra recortado y el sujeto no se reconoce al instante. El cierre (`clave-25_88`) tiene un CTA claro ("Comenta SALSA / y te decimos cómo"), pero la maraca es la misma toma del inicio con otro piso, no remata, y el subtítulo repite el CTA que ya está en pantalla. |

**Promedio: 2,8 / 5** (25 ÷ 9 = 2,78).

## 2. Las 5 mejoras de mayor impacto (ordenadas por impacto/esfuerzo)

Los costos de render son **estimados**. Salen de la regla práctica de la rúbrica (efecto 2D 1–5 % por plano; three.js ≈ +0,5–1 s de render por segundo de plano) aplicada al render base medido de 28 s.

1. **Rehacer las maracas y darles acción (planos 1 y 8; 0,0–3,08 s y 24,44–27,32 s).**
   Usar dos maracas separadas y cruzadas en X apoyadas en el piso, o una sola sostenida en diagonal, con calabazo de franjas pintadas y mango de madera con veta. Agregar una sacudida con anticipación y follow-through sincronizada con "salsa?" (0,8 s) y "SALSA" (25,04 s), más unas pocas partículas de semilla o un pulso de luz en el golpe. En el plano 8, girar el objeto hasta un ángulo nuevo (giro-revela real) y quitar el rectángulo lila que aparece detrás de la "A".
   Impacto: alto (gancho, cierre y reconocimiento del tema). Esfuerzo: medio (modelo procedural más la animación). Costo de render: +6–10 % (los segundos siguen siendo 3D; se suman geometría y partículas). Reintentar Blender solo si deja de fallar; three.js alcanza para esto.
2. **Quitar el vacío de 8,0–12,0 s (planos 3 y 4).**
   En el plano 3, centrar la frase y escalarla a L, con un barrido de luz sobre "ya empezó" en 9,68 s y grano fino de fondo. En el plano 4, que la primera tarjeta entre en 10,56 s ("Un"), saliendo de un ícono de asistente, y que las tres tarjetas ocupen el 80 % del ancho centradas en el tercio medio. Que cada tarjeta se encienda en "horarios" (11,84 s), "niveles" (12,68 s) y "valor" (13,52 s).
   Impacto: alto (elimina 7 cuadros pobres y el hueco de coherencia). Esfuerzo: bajo. Costo de render: +2–4 %.
3. **Arreglar el reloj y el quieto del plano 2 (3,08–7,72 s).**
   Poner la fecha en una sola línea ("25 dic · 4:00 p. m.") fuera del círculo, que la aguja no la tape, y que gire rápido de 25 a 26 dic con desenfoque de movimiento en "veinticinco" (3,92 s). En "vacaciones" (5,76 s), mostrar un letrero grande "Cerrado por vacaciones" que cae con peso sobre el reloj, en lugar del chip diminuto. Eso también llena el quieto de 5,8–7,8 s.
   Impacto: alto (legibilidad y ritmo en el tramo 3–8 s, donde se decide la retención). Esfuerzo: bajo. Costo de render: +1–3 %.
4. **Corregir las barras del plano 7 (21,32–24,44 s).**
   Usar las seis piezas con la misma altura (o como fichas iguales en fila), para no sugerir cantidades. Darle caras laterales y tapa unida a la pieza 4, y encender la 4 en "seis" (22,08 s) con un barrido de luz. Abrir el encuadre para que la pieza 1 no quede cortada.
   Impacto: medio. Esfuerzo: bajo. Costo de render: +1–2 %.
5. **Dar vida y tamaño al chat del plano 5 (14,92–17,72 s).**
   Escalar el chat a 1,3×. Antes de la respuesta, poner "escribiendo…" (en 15,04 s). Resaltar "desde cero" en la burbuja cuando se dice (17,2 s) y hacer una deriva lenta de cámara para quitar el quieto de 16,3–17,8 s. Eliminar la franja diagonal clara que se ve en el borde inferior izquierdo en contact 15,0 s (resto de la transición cinta).
   Impacto: medio. Esfuerzo: bajo. Costo de render: +1–2 %.

Ajustes menores (sin costo apreciable): subir la opacidad del subtítulo en 18,5 s; en el CTA, cambiar el subtítulo repetido por nada o por una línea distinta; dejar que el titular "Para la Feria" entre completo antes del cuadro 0 o en los primeros 0,2 s.

## 3. Se queda simple a propósito

- **La ficha de inscripción (plano 6, `clave-19_52`).** Es el plano mejor resuelto: vidrio, jerarquía, checks que entran con la voz y el sello de datos de ejemplo. Meterle 3D o más efectos solo le quitaría legibilidad. Solo se sube el subtítulo de 18,5 s y se agranda un poco el sello "INSCRITA" (21,0 s).
- **Los subtítulos en píldora.** Funcionan, están en zona segura y resaltan la palabra clave. No se tocan el estilo ni la posición.
- **Las transiciones del ADN.** No se repiten y están variadas (zoom a través, whip-pan, barrido de luz…). No se agregan más.
- **El 3D se queda en los dos planos de la maraca.** Reloj, tarjetas, chat y ficha son interfaz y deben leerse rápido. Ninguno gana con volumen o rotación real, y la maraca es el único objeto que representa el tema.

## 4. Tabla por plano

Costo de render en % sobre el render total del video (28 s medidos), **estimado**.

| Plano | Segundos | Decisión | Técnica | Costo render | Prioridad |
|---|---|---|---|---|---|
| 1 Gancho (maracas) | 0,00–3,08 | 3D (se queda, se rehace) | Modelo nuevo de maracas legibles, sacudida con anticipación y follow-through en "salsa?", partículas de semilla, sombra de contacto más fuerte y horizonte sin línea dura (degradado) | +5 % | Alta |
| 2 Reloj / vacaciones | 3,08–7,72 | 2D mejorado | Fecha en una línea fuera del círculo, aguja con desenfoque de movimiento 25→26, letrero "Cerrado por vacaciones" con caída con peso, deriva de cámara para quitar el quieto | +2 % | Alta |
| 3 Frase "ya empezó" | 7,72–10,44 | 2D mejorado | Frase centrada a escala L, barrido de luz en "ya empezó", grano fino y halo detrás del texto | +2 % | Media |
| 4 Tarjetas de niveles | 10,44–14,92 | 2D mejorado | Entrada desde 10,56 s saliendo de un ícono de asistente, tarjetas al 80 % del ancho y centradas, encendido por palabra, sombra suave y ícono de "Intermedio" arreglado | +3 % | Alta |
| 5 Chat | 14,92–17,72 | 2D mejorado | Chat a 1,3×, "escribiendo…", resaltado de "desde cero", deriva lenta, quitar la franja diagonal de 15,0 s | +2 % | Media |
| 6 Ficha de inscripción | 17,72–21,32 | Dejar igual | Solo opacidad del subtítulo en 18,5 s y sello "INSCRITA" más grande | 0–1 % | Baja |
| 7 Seis piezas | 21,32–24,44 | 2D mejorado | Piezas de igual altura, pieza 4 con volumen correcto y barrido de luz en "seis", encuadre más abierto | +2 % | Media |
| 8 CTA (maracas) | 24,44–27,32 | 3D (se queda) | Mismo modelo nuevo con giro real a un ángulo distinto, sacudida en "SALSA", sin el rectángulo lila detrás de la "A", piso coherente con el del plano 1 | +3 % | Alta |

Regla del 3D aplicada: solo los planos 1 y 8 tienen un objeto con volumen y rotación que es el tema real (la salsa / las maracas), con un solo objeto protagonista en cada uno. Las barras del plano 7 ya simulan perspectiva en 2D, y pasarlas a three.js no cumple la regla porque las piezas no son el tema del video.

## 5. Tope de render extra

**Tope: +20 % sobre el render actual**, es decir, de 28 s a unos 34 s (≈ 1,25 s de render por segundo de video). La suma de la tabla da entre +19 y +20 %. Es un estimado. Si la maraca nueva con partículas pasa de +10 %, se recortan primero las partículas y se mantiene la sacudida.
