# Formatos de animación Noveka (derivados de los videos de referencia)

Base: `docs/referencias/ANALISIS-VIDEOS.md`. Seis formatos distintos, todos adaptados a la estética **Noveka Liquid Glass** y pensados para Remotion a **1080×1920, 30 fps**. La skill `diseno-noveka` (FASE 2) elegirá uno de estos estilos por video.

## Reglas comunes a todos los formatos

- **Safe zones 9:16 (TikTok/Reels):** dejar libres ~250 px arriba (barra de estado y pestañas), ~420 px abajo (descripción, música, CTA de la red) y ~140 px a la derecha (botones de like/compartir). Zona útil aprox.: x 60–940, y 250–1500.
- **Voz desde el frame 0** y titular visible desde el frame 0. Nada de intro con logo.
- **Una escena cada 60–105 frames (2–3,5 s).** Gancho completo en los primeros 90 frames.
- **Un único color de acento por video** para la palabra clave (de la paleta Noveka).
- **Subtítulos siempre**: muchos ven sin sonido.
- **Fondo:** `#05070B` → `#0B0F17`, glow radial azul tenue. Tarjetas con borde 1 px `rgba(255,255,255,0.08)` y blur 20 px.
- **Texto:** `#F8FAFC` para titulares, `#94A3B8` para apoyo. Acentos `#1D4ED8`, `#3B82F6`, `#60A5FA`.
- **Tipografía:** Inter (ya está en el proyecto). Titulares 72–96 px en negrita, subtítulos 44–56 px, etiquetas 28–32 px en versalitas espaciadas. Mono (JetBrains Mono o la mono del sistema) solo para código.
- **Movimiento:** curva `cubic-bezier(0.16, 1, 0.3, 1)`, entradas de 12–18 frames, nada de rebotes exagerados.
- **Nunca** cifras, clientes ni testimonios inventados. Si es un ejemplo, la pantalla dice "ejemplo".

---

## F1. Caso real en vidrio ("Así le quedó a…")

- **Inspirado en:** atlasweb.pe.
- **Cuándo usarlo:** cuando hay un cliente real de Noveka (con permiso) o una demo propia del producto.
- **Estructura (≈35–45 s):** problema del negocio (0–3 s) → "le hicimos…" (3–6 s) → 4–5 funciones, una por escena → qué ve ahora el dueño → CTA.
- **Visual:** tarjeta `liquid-glass` centrada con captura real de la UI (CRM, chatbot). Entrada con escala 0,92→1 y paneo; zoom suave (1→1,25) a la zona que se está nombrando con un anillo azul `#3B82F6` que resalta.
- **Texto:** titular de 2 líneas arriba a la izquierda + píldora de subtítulo abajo; palabra clave en `#60A5FA`.
- **Cierre:** 3 pantallas en perspectiva 3D (rotateY ±18°) + CTA.
- **Mapea a `format_type`:** "Caso Operativo / ROI Real" o "Híbrido Clip Real + Interfaz Noveka".

## F2. Lista acumulativa ("Las N piezas que le faltan a tu…")

- **Inspirado en:** superagold.
- **Cuándo usarlo:** explicar qué necesita un sistema (chatbot, CRM, web) y dejar que el dueño se autoevalúe.
- **Estructura (≈45–75 s):** creencia equivocada (0–3 s) → por cada pieza: problema → solución → nombre de la pieza (≈8–10 s cada una) → checklist completo → "Comenta PALABRA".
- **Visual:** mockup de celular con chat que se escribe solo; al lado, una checklist en tarjeta de vidrio que crece con cada pieza y se marca con check azul. Errores en `#F87171` (precio tachado, mensaje equivocado).
- **Texto:** subtítulo palabra a palabra centrado arriba, palabra clave en `#60A5FA`.
- **Cierre:** checklist completa + caja de comentario escribiendo la palabra clave.
- **Mapea a `format_type`:** "Desmontaje Técnico de Flujo".

## F3. Historia en línea luminosa ("Un día de [cliente] con…")

- **Inspirado en:** telo.tree.
- **Cuándo usarlo:** mostrar el viaje completo de un cliente final (paciente, comensal, comprador) con la automatización.
- **Estructura (≈45–75 s):** problema con cifra simple y verificable, por ejemplo "0 mensajes después de la visita" (0–3 s) → personaje con nombre ficticio recorre 6–8 pasos → diagrama circular del viaje → frase final corta.
- **Visual:** line art blanco con glow azul `#3B82F6` (en vez del violeta de la referencia), personajes simples, celular en contorno. La cámara se desplaza de un paso al siguiente en vez de cortar. Etiqueta-píldora en versalitas nombrando cada paso.
- **Texto:** casi sin subtítulo de voz (solo etiquetas y cifras), o subtítulo pequeño abajo.
- **Cierre:** diagrama circular numerado + red de clientes que crece.
- **Mapea a `format_type`:** "UI Código Problema-Solución".

## F4. Enemigo común con presentador ("Deja de…")

- **Inspirado en:** santaia.lab.
- **Cuándo usarlo:** romper una creencia del mercado (el bot de menú, digitar ventas a mano, la web sin WhatsApp) con la cara de Noveka.
- **Estructura (≈35–60 s):** afirmación fuerte y defendible (0–3 s) → por qué la forma vieja falla (2–3 escenas con props: lápida, calendario, manual gordo) → cómo se hace ahora → prueba concreta → CTA de palabra clave.
- **Visual:** avatar del fundador (foto recortada o ilustración) a un lado señalando; props ilustrados en tarjetas de vidrio; orbe azul como "asistente". Sin temáticas estacionales por defecto (se pueden activar en fechas especiales).
- **Texto:** titular en mayúsculas condensadas arriba, palabra clave en `#60A5FA`; subtítulo palabra a palabra en cajitas abajo.
- **Cierre:** caja de comentario escribiendo la palabra + tarjeta de lo que se entrega gratis.
- **Mapea a `format_type`:** "UI Código Comparativa Antes/Después".
- **Ojo:** la afirmación del gancho debe ser cierta. Nada de "X murió" si no se puede sostener.

## F5. Antes / Después en pantalla dividida

- **Derivado de:** el contraste problema→solución presente en los cuatro.
- **Cuándo usarlo:** mostrar el mismo momento con y sin automatización (cliente que escribe a las 11 p. m., cotización que se demora).
- **Estructura (≈20–35 s):** pantalla partida desde el frame 0 ("Sin" / "Con") → 3–4 momentos paralelos con reloj que avanza → resultado de cada lado → CTA.
- **Visual:** dos celulares en tarjetas de vidrio; el lado "Sin" en grises `#94A3B8` con mensajes en espera; el lado "Con" en azul con respuestas inmediatas. Reloj o contador central.
- **Texto:** etiquetas "SIN" / "CON" arriba de cada celular, subtítulo abajo.
- **Cierre:** el lado "Sin" se apaga, el "Con" ocupa toda la pantalla.
- **Mapea a `format_type`:** "UI Código Comparativa Antes/Después".

## F6. Tablero que se llena ("Mira cómo se mueve…")

- **Derivado de:** los tableros en vivo de atlasweb.pe y santaia.lab.
- **Cuándo usarlo:** vender el CRM/Radar de Noveka: leads que entran, cambian de etapa, citas que se agendan.
- **Estructura (≈20–30 s):** tablero vacío con pregunta (0–3 s) → tarjetas de lead que caen en columnas y avanzan solas → contadores que suben (con la etiqueta "ejemplo" si los datos son de demo) → CTA.
- **Visual:** kanban en vidrio con 4 columnas, tarjetas que entran con spring suave, contadores tabulares (`tabular-nums`), glow azul en la tarjeta activa.
- **Texto:** titular arriba, etiquetas de columna en versalitas, contador grande.
- **Cierre:** el tablero se aleja y aparece el logo + CTA.
- **Mapea a `format_type`:** "Caso Operativo / ROI Real".

## Familia "Celular persistente" (F7–F10), desde n8nlabs

Base común (la de la prueba `render/preview/videos/11.tsx`, plantilla `.claude/skills/diseno-noveka/templates/NovekaVideo.v2.template.tsx`): celular con WhatsApp oscuro realista siempre en pantalla, subtítulos arriba palabra a palabra con la palabra clave enmarcada, contador "Piezas n/6" con ranuras numeradas, tarjeta lateral que entra de lado y burbuja de CTA "Comenta PALABRA". **Todo el tiempo sale de la voz real** (ver flujo "voz primero" en `diseno-noveka`). Lo que varía entre videos es la mezcla de escenas, no la base.

### F7. Bot en vivo (el que se probó)
- **Cuándo:** explicar qué hace un asistente de WhatsApp para un nicho concreto.
- **Escenas tipo:** gancho en chat + ficha → escena ilustrada del dolor → reloj sin respuesta → respuesta del bot con ficha → burbuja mala vs. buena → CTA. Contador de piezas sube de 0 a 6.
- **Mapea a `format_type`:** "UI Código Comparativa Antes/Después" o "Explicador".

### F8. Escena ilustrada + celular (cartoon)
- **Cuándo:** historias del dueño del negocio (el dolor humano antes de la solución).
- **Visual:** personaje dibujado en SVG (ferretero, mesera, odontóloga…) con boca que se mueve con la voz, cejas y gota de sudor; props del oficio; el celular vibra en el mostrador. Alterna con escenas de celular.
- **Regla:** la ilustración dice "ejemplo" y no usa caras ni marcas reales.

### F9. Texto cinético
- **Cuándo:** opiniones y datos con fuente, ganchos polémicos.
- **Visual:** frases grandes que entran palabra por palabra al ritmo de la voz, palabra clave en caja azul, sin celular durante 2–3 escenas; el celular vuelve solo para la prueba.

### F10. Mockup de producto real
- **Cuándo:** vender el Radar/CRM de Noveka o el Estudio de Video.
- **Visual:** capturas fieles de la propia app (datos de demo marcados), tarjeta lateral con el número de la escena y contador de piezas.

### F11. Diagrama paso a paso ("cómo funciona por dentro"), desde 2026-12-08
- **Cuándo:** guiones con estructura `explicativo` o `error-comun` (ver `guion-noveka/references/ganchos-y-estructuras.md`): por qué pasa algo y cómo se arregla.
- **Visual:** escena `explica` de la plantilla v2: rótulo arriba y 2–5 tarjetas de vidrio que entran en la palabra de la voz que las nombra, unidas por una línea azul que crece; el paso de error se tacha con ×, la solución lleva ✓. Va bien con `fondo: "bokeh"` y `camara: "acercar"`.
- **Origen:** videos explicativos animados revisados el 2026-12-08 (`ANALISIS-VIDEOS-YOUTUBE.md`); solo la idea, no su estilo de dibujo.

**Variar de verdad entre videos del mismo lote:** (1) no repetir el mismo formato más de 3 veces en 10 videos; (2) cambiar el orden de escenas (por ejemplo, arrancar en cartoon en vez de en chat); (3) cambiar nicho, producto, escena ilustrada y tarjeta lateral; (4) cambiar el número de piezas del contador entre 3 y 6 según el guion.

---

## Guía rápida para elegir

| Objetivo del video | Formato sugerido |
| :-- | :-- |
| Credibilidad con un caso | F1 |
| Educar y generar comentarios | F2 |
| Que lo compartan | F3 |
| Posicionar a Noveka con opinión | F4 |
| Explicar el valor en pocos segundos | F5 |
| Vender el CRM/Radar | F6 o F10 |
| Mostrar qué hace el asistente en un nicho | F7 |
| Contar el dolor del dueño con emoción | F8 |
| Opinión o dato con fuente | F9 |
| Explicar por qué pasa algo y cómo se arregla | F11 |

Estas asignaciones son hipótesis iniciales para medir en los primeros lotes.

### F12. Historia de emprendedor en cartoon 2.5D (formato 2), desde 2026-12-08

Historias de emprendedores colombianos con una dificultad del día a día que Noveka soluciona. Escenario ilustrado en perspectiva (panadería, taller, consultorio, restaurante, ferretería) dibujado en SVG por capas con paralaje suave, luces y sombras; personajes de cabeza grande y línea negra, siempre iguales por rol; boca sincronizada con la voz por sílabas; subtítulos grandes de 1–3 palabras; rótulo de hora/lugar; escena final con el asistente de Noveka en el celular. Personajes de ejemplo, marcados en pantalla. Plantilla: `.claude/skills/diseno-noveka/templates/NovekaHistoria.template.tsx`.

Desde el 2026-12-10 suma 8 escenarios (ropa, celulares, videojuegos, comida rápida, restaurante elegante, barbería, tienda de barrio, casa) y 10 personajes.

### F13. Serie "mejorada con Noveka" (modo serie de F12), desde 2026-12-10

Historias por capítulos al estilo de las series hechas con IA: persona humilde, negocio que no arranca, punto más bajo, la herramienta (Noveka) como giro, triunfo y gancho al siguiente capítulo. No es un anuncio: el personaje solo dice que lo usó para vender más, rompe la cuarta pared una vez (globo `aCamara`) y el narrador cierra con "link en la bio". Sello de serie y capítulo, capas de ánimo (triste, tensión, esperanza, triunfo) y lluvia en el punto más bajo. Misma plantilla de historia con `brand.serie`, `brand.capitulo` y `brand.ctaModo: "bio"`.

### F14. Anuncio motion graphics, desde 2026-12-10

Reemplaza el anuncio con celular + fila "Piezas 0/6". Un foco grande por escena: texto cinético con máscara y número gigante en contorno, chat con zoom al mensaje clave, comparación sin/con, flujo de nodos con paquete que viaja, dato con barras y CTA "Comenta PALABRA y te decimos cómo". Transiciones de barrido diagonal y zoom; sin CSS 3D. Plantilla: `.claude/skills/diseno-noveka/templates/NovekaAnuncio.template.tsx`.

| Objetivo del video | Formato sugerido |
| :-- | :-- |
| Que Noveka se vea como una maravilla (anuncio) | F14 tono maravilla |
| Deslumbrar a gente técnica (automatización, integraciones) | F14 tono técnico |
| Conmover y que sigan la cuenta (series) | F13 |
