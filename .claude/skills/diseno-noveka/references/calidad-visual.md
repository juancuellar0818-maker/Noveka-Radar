# Receta de calidad visual (desde 2026-12-18)

Sale de la revisión con Opus de 7 videos (2 datos curiosos, 3 anuncios, 2 historias): `docs/calidad/revision/*.md`. Promedio de la cuenta: **2,8 / 5**. Lo más bajo en todos: profundidad, detalle, composición y gancho/cierre. Lo mejor: coherencia en datos curiosos y tipografía en historias. Regla de oro: **pulir, no complicar**. Primero lo barato de alto impacto.

## Errores repetidos que encontró la revisión (chequear SIEMPRE antes de entregar)

1. **Cuadro 0 sin sujeto o sin texto** (gatos, hojas, arepas, tamales, trasteo). El cuadro 0 lleva sujeto grande + movimiento + texto visible en blanco pleno, nunca en gris entrando.
2. **Huecos muertos**: tramos de > 1 s con el cuadro casi vacío o un objeto chico en el centro (salsa 8–12 s, trasteo planos 4 y 6, gatos 6,0 s, arepas b6). Si el plano queda vacío, el elemento crece al 70–80 % del ancho o entra el siguiente.
3. **Etiquetas o estados que contradicen lo dicho** (gatos: "córnea" apuntaba al iris; "sin nada de luz" con la retina brillando). La etiqueta toca la parte que nombra y el estado visual cambia cuando la voz lo dice. Es un error de veracidad: bloquea la entrega.
4. **Objeto que no se reconoce** (maracas fusionadas, tamales como cajas de regalo, llaves en vez de caja de trasteo). Si el objeto protagonista no se reconoce en el cuadro clave a tamaño de celular, se rehace antes que cualquier otra mejora.
5. **Pantallas e indicadores ilegibles** (celular en verde liso, led verde diminuto como "aviso"). La interfaz muestra el mensaje real, legible (≥ 36 px en 1080×1920).
6. **Cierre quieto sin remate** (sonrisa fija 2,5 s, CTA cruzado por un rayo). El cierre tiene remate visual (giro, gesto, sello) y una tarjeta CTA limpia y quieta los últimos 1,5 s.
7. **Resaltado en palabras vacías** ("se", "el", "la"): el color de acento va solo en la palabra ancla.
8. **Artefactos de transición** (barras a 4,0 s, banda negra a 18,0 s, rectángulo detrás de una letra, destello gris). Se revisa la contact sheet cuadro a cuadro en cada transición.
9. **Datos del plan que no son del video** (trasteo con `nicho: "arriendos"`). El nicho del plan es el del brief; si no coincide, no se renderiza.

## 2D mejorado (por defecto; costo 0–5 % por técnica)

| Técnica | Cuándo | Costo estimado |
|---|---|---|
| Capas con paralaje (fondo 0,3 · medio 0,6 · sujeto 1 · primer plano 1,6) | todo plano con cámara | 1–2 % |
| Sombra suave + sombra de contacto bajo el sujeto | todo objeto apoyado | 1 % |
| Luz de borde (rim) en el color de acento | sujeto sobre fondo oscuro | 1 % |
| Degradado de fondo con grano fino (2–3 %) y viñeta | reemplaza fondos lisos y estrellas | 1–2 % |
| Bloom controlado solo en luces (ojos, pantallas, sol) | brillos | 2–4 % |
| Desenfoque de profundidad en capas lejanas (≤ 6 px) | planos con 3+ capas | 3–8 % (grande a pantalla completa: 10–25 %) |
| Barrido de luz sobre el objeto | gancho, revelación, cierre | 1 % |
| Morphing de formas / corte de coincidencia | transiciones entre planos relacionados | 0–1 % |
| Deriva de cámara sutil (2–3 % de escala por plano) | planos > 2 s que estarían quietos | 0 % |
| Easing con anticipación y rebote (`cubic-bezier(0.16,1,0.3,1)` + 6 % de sobrepaso) | entradas de objetos y texto | 0 % |
| Corrección de color: negros en `#05070B`, acentos de la paleta, sin blancos quemados | todo | 0 % |

## 3D (solo si aporta; máx. 1 protagonista por plano y debe ser el tema real)

Sí: volumen que hay que ver (un ojo en corte, un cloroplasto que se abre, una arepa con vapor), rotación que revela algo, luz que interactúa con el objeto, zoom de escala (del gato a su ojo). No: decorar (audífonos y cargadores que se turnan sin relación con la voz en pro3d-celulares). Si un plano 3D actual no cumple, pasa a 2D mejorado y se ahorra render.

## Qué se queda simple a propósito

- Fichas y tarjetas de datos ("Todo anotado", fichas de fuente): legibles y quietas funcionan mejor.
- El remate de datos curiosos con el sujeto quieto y el texto: deja leer y guardar.
- Historias: el set 3D ya tiene profundidad (4/5); no sumar más capas, corregir encuadre y gancho.

## Presupuesto de render (RTX 4060, medido + estimado)

| Formato | Hoy | Tope propuesto | Equivale |
|---|---|---|---|
| Dato curioso 2D (≈ 30 s) | 36,6 s | +15 % sin 3D, +25 % con un plano 3D justificado | ≈ 42 s / 46 s |
| Anuncio motion (≈ 22–28 s) | 28–45 s | +15 % | ≈ 52 s |
| Anuncio Pro 3D (≈ 27 s) | 32–34 s | +20 % (pasar planos decorativos a 2D compensa) | ≈ 39 s |
| Historia 2.5D (≈ 36–39 s) | 67–74 s | +10 % | ≈ 74–81 s |
| Mezcla de audio v2 (todos) | — | 4–8 s por video | medido |

Si una mejora se pasa del tope, se recorta primero la de menor impacto de la lista del video. Todo costo marcado "estimado" se mide con 90 cuadros (`benchmark`) antes de aplicarlo a un lote.
