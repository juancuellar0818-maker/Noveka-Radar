# Análisis de videos de referencia (TikTok)

Fecha: 2026-12-07. Análisis hecho **en local** en el computador de Juan José: descarga con `yt-dlp`, fotogramas y detección de cambios con `ffmpeg` (imageio-ffmpeg), y subtítulos automáticos de TikTok para medir el ritmo de la voz. No se subió nada a terceros. Los archivos descargados quedan fuera del repo (carpeta temporal) y no se versionan.

**Método y límites**
- Fotogramas: hoja de contacto cada 3 s y 6 fotogramas en los primeros 3 s de cada video.
- Ritmo de cortes: los cuatro son motion graphics con transiciones suaves, así que el detector de cortes duros casi no dispara. El ritmo se estima por **cambio de titular/escena visible** en la hoja de contacto (aprox. ±1 s).
- Sonido: se mide la voz (palabras por segundo, desde los subtítulos). La presencia y estilo de música de fondo **no se verificó** con precisión; queda marcado como "no verificado".
- Métricas de interacción tomadas de los metadatos públicos el 2026-12-07; cambian con el tiempo.

## Resumen comparativo

| | atlasweb.pe | superagold | telo.tree | santaia.lab |
| :-- | :-- | :-- | :-- | :-- |
| Duración | 43 s | 90 s | 101 s | 70 s |
| Formato | Caso de cliente con UI real | Explicador "piezas que faltan" | Historia de usuario animada | Avatar presentador + UI |
| Voz (palabras/s) | 2,8 | 3,3 | 3,1 (inglés) | 3,6 |
| Cambio de escena | ~3 s | ~1,5–3 s (texto palabra a palabra) | ~3 s | ~2–3 s |
| Paleta | Negro + rojo, UI clara | Gris carbón + amarillo/ámbar | Negro + violeta neón | Morado/naranja temático (Halloween) |
| CTA | "Escríbenos" + @usuario | "Comenta BOT" → lista | Sin CTA explícito (cierre de idea) | "Comenta ARM" → guía + academia |
| Vistas | 44,4 k | 61,1 k | 208,3 k | 25,7 k |
| Me gusta / vistas | 4,5 % | 8,8 % | 8,0 % | 5,3 % |
| Comentarios | 49 | 288 | 148 | 152 |
| Compartidos | 680 | 720 | 3.657 | 387 |

Lectura rápida (hipótesis, no conclusiones):
- Los dos con "Comenta PALABRA" tienen muchos más comentarios por vista que el de "Escríbenos". Es un CTA de baja fricción.
- El de historia animada (telo.tree) es el más compartido: una historia completa de principio a fin se comparte más que una demo.
- Todos arrancan la voz en el segundo 0 y ponen titular grande desde el primer fotograma.

---

## 1. atlasweb.pe — "La tienda que perdía clientes en WhatsApp"

- **Gancho (0–3 s):** fondo negro con viñeta roja, titular blanco + palabra clave en rojo ("Vende todo por **WhatsApp**"), logo del cliente en círculo sobre una captura desenfocada de WhatsApp. Problema planteado en la primera frase: el negocio vende por WhatsApp y se le pierden clientes.
- **Estructura:** problema del cliente real → "le hicimos un CRM dentro de su WhatsApp" → 5 funciones, una por escena (ordena por etapa, responde con catálogo, contesta 24 h, confirma pago con el comprobante, tablero que se actualiza) → beneficio para el dueño (cuánto vendió, cuánto le deben) → pregunta + CTA.
- **Ritmo:** una función por escena, ~3 s cada una. Voz pausada (2,8 palabras/s), el más corto de los cuatro.
- **Animación:** tarjeta de UI (capturas reales del producto) que entra con escala y paneo suave, zoom a la parte relevante (columna del tablero, comprobante de pago). Cierre con tres pantallas en perspectiva 3D.
- **Paleta:** negro `#0A0A0A` aprox., gradiente rojo oscuro en los bordes, acento rojo intenso en palabras clave, UI blanca/verde de WhatsApp.
- **Tipografía:** sans geométrica en negrita (tipo Satoshi/General Sans), titular en 2 líneas arriba a la izquierda.
- **Texto en pantalla:** titular fijo por escena (2 líneas) + subtítulo tipo "píldora" blanca abajo, que sigue la voz con la palabra clave resaltada en rojo.
- **Sonido:** voz en off masculina, tono cercano. Música: no verificado.
- **CTA:** "¿Uno así para tu negocio?" + "Escríbenos" en rojo grande + @ de la cuenta.
- **Qué tomar para Noveka:** caso real con producto real, una función por escena, titular + palabra clave en color de acento.

## 2. superagold — "Las 6 piezas que necesita tu bot de WhatsApp"

- **Gancho (0–3 s):** escena de ferretería ilustrada (cajones, bolsas) con un celular al centro mostrando un chat. La frase plantea una creencia ("si tu WhatsApp contesta solo, ya tienes un bot") que el video va a desmentir. Texto palabra por palabra en amarillo.
- **Estructura:** lista acumulativa con patrón fijo "problema → solución → nombre de la pieza" repetido 6 veces (modelo, base de conocimiento, visión, seguimiento, pase a humano, CRM). Cada pieza se suma a una tabla-checklist que va creciendo. Cierre: "Ahora sí, eso es un bot".
- **Ritmo:** subtítulo palabra a palabra (cambia cada ~0,3–0,6 s) y cambio de escena cada 1,5–3 s. Voz 3,3 palabras/s. El texto cinético mantiene el ojo ocupado aunque la escena no cambie.
- **Animación:** mockups de celular con chat que se va escribiendo, payloads JSON en tarjeta de código, conectores numerados (1–6) que unen piezas, tabla que se marca con checks, precio tachado en rojo cuando el bot "inventa" un precio.
- **Paleta:** gris carbón `#1A1C1F` aprox., amarillo/ámbar en palabras clave, verde de WhatsApp, rosa/rojo para errores.
- **Tipografía:** sans neutra (tipo Inter) para subtítulos, monoespaciada para código.
- **Texto en pantalla:** subtítulos grandes centrados arriba, palabra clave en amarillo. Etiquetas técnicas pequeñas en las tarjetas.
- **Sonido:** voz en off, tono de explicador técnico pero en lenguaje de dueño de negocio. Música: no verificado.
- **CTA:** "Comenta BOT y te mando la lista de las 6 piezas" (lead magnet por comentario). En pantalla aparece una caja de comentario escribiendo "BOT".
- **Qué tomar para Noveka:** estructura de lista acumulativa, ejemplo de un nicho concreto (ferretería), error visible (precio inventado) como tensión, CTA de palabra clave.

## 3. telo.tree — "El sistema que vendimos a un restaurante"

- **Gancho (0–3 s):** ilustración lineal blanca de un restaurante sobre fondo negro, etiqueta tipo píldora "RESTAURANT AUTOMATION SYSTEM" y contador animado "SOLD FOR $0 → $1.488 → …" (cifra que sube). El gancho es el precio de venta del sistema.
- **Estructura:** problema (el cliente come, paga y desaparece; "0 mensajes enviados") → historia de una clienta con nombre, paso a paso (QR → oferta → registro → menú con chat IA → pedido → reseña → cumpleaños → recordatorios → puntos → referido) → cierre en diagrama circular del "viaje del cliente" y red de clientes. Frase final corta en mayúsculas.
- **Ritmo:** un paso del viaje por escena, ~3 s, con etiqueta-píldora que nombra cada paso. Voz 3,1 palabras/s.
- **Animación:** line art (estilo trazo blanco con glow violeta), personajes simples, celular en contorno con UI minimalista, transiciones de cámara continuas (la escena se desplaza en vez de cortar). Contadores numéricos, línea de tiempo de días (7→1), diagrama circular numerado 1–7.
- **Paleta:** negro puro, blanco, violeta neón `#8B5CF6`/`#A78BFA` aprox. como glow y acento.
- **Tipografía:** sans en negrita para cifras, versalitas espaciadas para etiquetas.
- **Texto en pantalla:** casi sin subtítulos; solo etiquetas-píldora que nombran el paso y cifras grandes.
- **Sonido:** voz en off en inglés, narrativa. Música: no verificado.
- **CTA:** no hay llamado explícito; cierra con la idea fuerza ("one scan, a customer for life"). Es el más compartido.
- **Qué tomar para Noveka:** historia de un cliente de punta a punta, estética line art + glow (encaja casi directo con Liquid Glass cambiando violeta por azul), etiquetas-píldora, diagrama circular de cierre.
- **Ojo:** el gancho usa un precio de venta como prueba. Noveka solo puede usar cifras así si son reales.

## 4. santaia.lab — "Los CRM murieron: ahora un ARM"

- **Gancho (0–3 s):** afirmación polémica en mayúsculas ("LOS **CRM** HAN MUERTO") con lápida "R.I.P. CRM", avatar del presentador (foto de cara sobre cuerpo ilustrado) señalando, y orbe azul tipo "Jarvis". Tema estacional (Halloween: calabazas, luna, murciélagos).
- **Estructura:** enemigo (CRM tradicional: digitar todo, manual de 412 páginas, 1 mes de formación) → solución (lee las ventas desde WhatsApp) → prueba en una empresa real (vendedora en Pereira, venta de ejemplo, líder valida, comisión calculada) → tablero → asistente IA → "te lo dejé en el repo" → academia gratis → CTA.
- **Ritmo:** el más rápido: 3,6 palabras/s y cambio de titular cada 2–3 s. Detector registra varios cortes entre 15–20 s y 24–42 s.
- **Animación:** personajes 2D con caras reales recortadas, props ilustrados (lápida, caja de regalo, calendario, manual), capturas de la app en celular, desenfoque de transición entre secciones, orbe animado.
- **Paleta:** morado oscuro + marrón cálido, acento naranja en palabras clave, azul cian en el orbe.
- **Tipografía:** sans condensada en negrita y mayúsculas para titulares; subtítulos en cajitas tipo etiqueta, palabra a palabra.
- **Texto en pantalla:** titular grande arriba en cada escena + subtítulo palabra a palabra abajo con palabra clave en naranja.
- **Sonido:** voz en off rápida, tono de creador. Música: no verificado.
- **CTA:** "Comenta ARM y te mando la guía con el repositorio y el link de la academia" con mockup de la caja de comentarios escribiendo "ARM".
- **Qué tomar para Noveka:** "enemigo común" como gancho, prueba con un caso concreto (ciudad, vendedor, venta), avatar del fundador para dar cara humana, CTA de palabra clave con entrega gratuita.
- **Ojo:** "los CRM murieron" es una exageración. Para Noveka, usar polémica sin afirmar cosas falsas.

## 5. n8nlabs — "Pulse 1 para citas… y tu paciente se va a otra clínica" (agregado 2026-12-07)

Mismo método local que los otros cuatro (yt-dlp + fotogramas con ffmpeg). Metadatos del 2026-12-07: 106 s, 1080×1920, publicado el 2026-11-24, 111,2 k vistas, 10,1 k me gusta (9,1 %), 52 comentarios, 1.319 compartidos. TikTok no trae subtítulos automáticos de este video, así que **no se midió** palabras por segundo ni música (no verificado).

- **Gancho (0–3 s):** una frase de dolor de la clínica ("Pulse 1 para citas… y tu paciente se va a otra clínica") sobre un celular que ya está en pantalla desde el frame 0. El celular **no se va nunca**: es el protagonista de todo el video.
- **Estructura:** problema (el menú de "pulse 1") → el mismo chat de WhatsApp resuelto por un bot → el bot se "construye en vivo" pieza por pieza → burbuja mala frente a burbuja buena → CTA.
- **Elemento nuevo frente a los otros cuatro:** un **contador de piezas** y **ranuras numeradas abajo** que se van llenando a medida que el bot gana capacidades. Es una lista acumulativa (como superagold) pero pegada al celular, no en pantalla aparte.
- **Chat:** burbujas que se escriben solas, estilo WhatsApp realista en modo oscuro. Se compara una burbuja mala (tachada/marcada) con una buena (con visto).
- **Tarjetas:** ventanas emergentes que entran de lado con el dato de la escena (cita, aviso, ficha) sin sacar al celular.
- **Subtítulos:** arriba, palabra a palabra, con **una palabra clave dentro de un recuadro** con esquinas marcadas.
- **CTA:** burbuja de diálogo blanca ("Escríbenos…") con el recurso. En su caso es un número de teléfono; para Noveka se mantiene "Comenta PALABRA".
- **Qué tomar para Noveka:** celular persistente, subtítulos arriba con palabra clave enmarcada, contador + ranuras, tarjetas laterales, burbuja mala vs. buena, burbuja de CTA. **No** copiar su guion, marca, teléfono, clínicas ni cifras.
- **Ojo:** su pitch es de clínicas dentales; para Noveka se traduce al nicho de cada video (ferretería, restaurante, etc.) con datos de ejemplo marcados.

Prueba hecha con este estilo: `render/preview/videos/11.tsx` (ferretería, voz de ElevenLabs primero, video armado sobre los tiempos de cada palabra). Formato derivado: **F7** en `FORMATOS-ANIMACION.md`.

---

## Patrones que se repiten

1. Voz desde el segundo 0 y titular grande desde el primer fotograma. Nada de logo de intro.
2. Un nicho concreto o un cliente concreto (tienda, ferretería, restaurante, empresa con vendedores).
3. Una idea por video, contada en pasos de ~3 s.
4. Palabra clave resaltada en un único color de acento.
5. UI real o mockup de celular como protagonista visual.
6. Fondo oscuro en los cuatro (encaja con Noveka Liquid Glass).
7. CTA de baja fricción: "Comenta PALABRA" genera más comentarios que "Escríbenos".

Los formatos derivados están en `docs/referencias/FORMATOS-ANIMACION.md`.
