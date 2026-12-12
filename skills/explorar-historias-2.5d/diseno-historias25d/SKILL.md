---
name: diseno-historias25d
description: Copia de exploración del Diseñador solo para historias 2.5D (rama explorar/historias-2.5d): storyboard por beats con cámara dentro de un set 3D three.js, personajes 2D con vistas frente/3/4/perfil, transiciones motivadas, color script, recetas desde cero sin caché y ADN comparado con los últimos 10. Para otros formatos se usa diseno-noveka de main.
---

> **Copia de exploración (rama `explorar/historias-2.5d`).** Esta skill es una copia de la de `.claude/skills/` con una sección nueva arriba que manda **solo para historias 2.5D**. Para cualquier otro formato vale la skill original de main, que no se modificó. Si algo de abajo contradice la sección "Historias 2.5D", gana la sección.

## Historias 2.5D (exploración): reglas que mandan

Motor: **three.js dentro de Remotion** (regla del piloto: 3D + personajes 2D/interfaz → three.js). Código en `tools/render-local/src/historia25d/`, CLI `tools/render-local/historia25d.mjs`. Se renderiza en el PC de Juan José (RTX 4060, `--gl=angle`, 4 pestañas): ~0,065 s por cuadro, 45 s en ~90 s.

1. **Storyboard obligatorio** en `tools/render-local/storyboards/historia25d/<id>.json`, una fila por beat: frase, zona, qué se ve y por qué, hora y luz, cámara (`desde`/`hasta`, foco, enMano, órbita o dolly zoom), personajes (posición, rumbo, expresión, pose y cambios en la palabra exacta), props y transición. `node historia25d.mjs storyboard <json>` arma la tabla con miniaturas reales y el reporte; si una regla falla, no se renderiza.
2. **Reglas de cámara:** al menos 4 zonas o ángulos, ningún plano quieto de más de 4 s, transiciones motivadas (puerta, vitrina, whip pan, match cut, humo), ningún fundido genérico. Movimientos con intención: dolly de entrada para presentar, truck para seguir, push-in para la emoción, grúa para revelar, rack focus para pasar la atención, dolly zoom para el clímax, cámara en mano sutil para el estrés, plano detalle para el objeto que importa.
3. **Encuadre vertical:** personajes de 1,6 m (cabeza grande); la cámara nunca a menos de ~1,2 m de una cara salvo un primer plano pedido; ningún personaje entre la cámara y el objeto clave; el objeto clave (horno, bandeja, servilleta, caja) se lee en el cuadro.
4. **Vistas del personaje** según el ángulo real cámara ↔ personaje: frente (< 22°), 3/4 (22–62°), perfil (> 62°). Nunca de espalda dentro del cuadro: si el rumbo deja al personaje a más de 115°, se cambia el rumbo o se resuelve con un corte. Cada vista tiene su dibujo (torso, brazos, pies, pelo y accesorios giran).
5. **Animación al largo exacto del beat** (curva Noveka `cubic-bezier(0.16, 1, 0.3, 1)` o entra-sale), cambios de expresión y pose en la palabra que los motiva, nunca bucles.
6. **Color script:** frío y desaturado en la lucha, cálido después del giro; la luz cambia con la hora del día (madrugada, mañana, día, tarde, noche).
7. **Subtítulos** palabra por palabra, grandes (92 px), en zona segura, sin tapar caras ni el objeto clave: elige `subtitulo: arriba | centro | abajo` por beat mirando la miniatura.
8. **Recetas, no caché:** el set (paleta de `src/historia25d/receta.ts`: menta, terracota, amarillo-pueblo, durazno), los personajes (`REPARTO25D`, dibujados en canvas cada cuadro) y los props se construyen desde código en cada render. No se guardan modelos ni planos renderizados.
9. **ADN por video:** `node historia25d.mjs video <json>` escribe `metricas.json` con el ADN (nicho, receta, protagonista, reparto, zonas, secuencia de cámara, transiciones, color script, gestos, props) y lo compara con los últimos 10 (`tools/render-local/estado/historial-historia25d.json`). Si una parte se parece más de 20 % a alguno, cambia esa parte antes de entregar (otra receta, otro reparto, otra secuencia de cámara). También corre la similitud de cuadros contra esos videos.
10. **Acabado:** la referencia de calidad es `docs/explorar-historias-2.5d/referencia-acabado/` (copia de Anuncio Pro v1 adaptada a tono cálido; ver su `ACABADO-HISTORIAS.md`).

11. **Errores ya vistos en la demo (no repetir):**
   - **El objeto del giro tiene que leerse.** Si un personaje le muestra el celular a otro, usa la pose `mostrar-celular` (brazo estirado, celular 1,3 veces más grande, chat legible, lejos de la cara) y apunta la cámara al celular al empezar el rack focus. La pose `celular` es para mirar uno mismo la pantalla, no para mostrarla.
   - **Planos de tele o desde la calle hacia adentro** (dolly zoom, fov < 30): los haces de luz aditivos se apagan solos (`Escena25D`) y la niebla empieza detrás del sujeto. No agregues haces, humo ni vidrios opacos entre la cámara y el sujeto en esos planos.
   - **Metal sin brillo duro:** con `roughness` < 0,5 el reflejo pasa de 1,0 y el ajuste de saturación del color script lo vuelve un punto verde. Usa metal satinado (`roughness` ≥ 0,6, `metalness` ≤ 0,3).
   - **El sujeto no tapa el objeto clave:** en el horno, el personaje va al lado de la boca (de perfil, mirándola), no entre la cámara y la boca.
   - **El letrero se lee completo** en los primeros 1,5 s del plano de calle: nombre en 2 líneas, la escena espera a que cargue la fuente (si no, cada pestaña del render usa otra y el tamaño titila).
   - Revisa siempre `contact.png` buscando: caras cortadas sin intención, objeto clave tapado, imagen lavada, puntos de color raros.
12. **Errores vistos en el lote de 15 (2026-12-12, no repetir):**
   - **Dicho = visto, al final del plano.** Si la frase cita un mensaje o dice dónde se apuntó algo, el plano termina con ese chat o esa nota legible (curva suave para que la cámara llegue pronto y se quede). Un truck que termina a 2 m del mostrador no deja leer un celular de 16 cm: termina a ~0,4 m con fov 30.
   - **El chat va en un celular apoyado en el mostrador** (prop `chat`) y el personaje lo mira con pose `abajo`. Si además le pones pose `celular`, salen dos celulares.
   - **Lo que la frase niega no se dibuja:** si dice "lo anota en la mano porque no encuentra papel", no pongas una nota de papel. Sin prop que lo cuente, el plano va a las manos.
   - **"Media pizarra" es media:** el borrado de notas deja las últimas líneas corridas, no la pizarra en blanco. Una pizarra se encuadra completa (~1,9 m), no letra por letra.
   - **Cámara dentro mirando a la calle = contraluz oscuro.** Para que alguien llegue desde la calle, filma desde afuera y que camine de lado (perfil), no de espaldas.
   - **El plano de cuarta pared apunta a donde está el protagonista en ese beat** (no al preset de la zona), si no sale el mostrador vacío.
   - **El objeto que cae se encuadra donde cae** (caneca, piso) con un plano medio, sin que la caneca tape todo.
13. **Set genérico del lote de 15:** `SetLocal.tsx` (misma planta que la panadería) + `kits.tsx` (15 nichos: equipo, estantería, vitrina y mostrador propios) + `PropsLocal.tsx` (nota, chat con burbujas, objetos). El storyboard pide `kit`, `reparto`, `voz` (tiempos reales de ElevenLabs) y `musica`. El lote se arma con `node tools/render-local/lote15.mjs storyboards` desde `docs/explorar-historias-2.5d/lote-15/lote15.mjs`, y `node cuadros25d.mjs <json>` saca un cuadro al final de cada beat para revisar en un minuto antes de renderizar.

Entrega: MP4, `storyboard.png`, contact sheet (`render/preview/tools/contact-sheet.mjs <mp4> contact.png 0.5 10`), `reporte-render.json` y `metricas.json`.

---

# Skill original (sin cambios)

# diseno-noveka — Agente Diseñador

Convierte **brief + guion + voz real** en **un archivo `.tsx` de Remotion**. El orden del flujo es fijo: **voz primero, código después**. Nunca se anima "a ojo" y luego se pega el audio.

Lee antes:
- `docs/referencias/FORMATOS-ANIMACION.md`: formatos F1–F10 y cómo variar en un lote.
- `docs/referencias/ANALISIS-VIDEOS.md` (sección 5, n8nlabs): de dónde sale la base común.
- `templates/NovekaVideo.v2.template.tsx`: plantilla **probada** (typecheck y render con audio). Es el punto de partida.
- `templates/NovekaVideo.template.tsx`: plantilla v1 (chat/checklist/card/split/kanban/journey). Solo como fuente de componentes para F1–F6 cuando el brief lo pida.
- `render/preview/tools/` (ver "Herramientas").

## Flujo "voz primero"

1. **Guion listo** (de `guion-noveka`): una locución por escenas (párrafos), con `[etiquetas]` de tono opcionales.
2. **Voz con tiempos.** `render/preview/tools/generar-voz.mjs` llama a ElevenLabs (`convertWithTimestamps`) y guarda `public/voz.mp3` y `public/voz.json` (`durationSec` y `words[{w,start,end,scene}]`, un `scene` por párrafo).
   - **Cuesta cuota.** Plan gratis: 10.000 caracteres al mes. Antes de generar, corre `node tools/cuota.mjs`, di cuántos caracteres va a gastar el video y **pide aprobación** si no la hay. No regeneres la voz por cambios menores: ajusta el código.
   - Voz actual aprobada: Liam (`TX3LPaxmHKxFdv7VOQHJ`, modelo `eleven_v4`). Las voces de la biblioteca (colombianas) no funcionan en el plan gratis. No pagar ni cambiar de plan sin aprobación de Juan José.
   - La clave vive solo en `.env` (ignorado por git). Nunca imprimirla ni ponerla en el frontend.
3. **Config del video** en JSON (`tools/config-<tema>.json`): `keywords`, `brand`, `chat`, `escenas`. Todo se ancla a palabras de la voz con `at: "palabra"` (y `nth` si se repite). Si la voz cambia, los tiempos se realinean solos.
4. **Armar:** `node tools/armar.mjs tools/config-<tema>.json videos/NN.tsx` (mete la voz y la config en la plantilla).
5. **Probar:** typecheck, stills de gancho/medio/final y render con audio (ver "Cómo probarlo"). Primero una vista rápida a media resolución (`--scale=0.5`) y solo después el render final.
5b. **Revisión objetiva obligatoria:** `node tools/qa-video.mjs out/x.mp4 public/voz.json` sobre el MP4 renderizado. Debe responder `OK` (sin parpadeos, saltos ni contenido en los bordes). Si falla, **no se entrega**: se corrige y se vuelve a renderizar. Mirar stills no basta: el parpadeo del 2026-12-08 no se veía en un still suelto.
6. **Entregar** el `.tsx`, el MP4 de prueba, la `portada.png` y cuántos caracteres de ElevenLabs se gastaron.

## El contrato con el render (no se negocia)

`render_app.py` hace esto con lo que entregas:
1. Escribe `video_code.code` tal cual en `src/NovekaVideo.tsx`.
2. Corre `npx remotion render src/NovekaVideo.tsx NovekaVideo out/<job>.mp4 --props=...`.
3. Las props son **siempre** `{ hasAudio, audioFile, scenes }`. La v2 **ignora `scenes`**: la duración y las escenas salen de la voz embebida (`VOZ`). Por eso el audio que se suba en la web debe ser **el mismo mp3** del que salieron los tiempos.

El archivo debe:
- `registerRoot(...)` y `<Composition id="NovekaVideo">` de **1080×1920 a 30 fps** con `calculateMetadata`.
- Importar **solo** de `"react"` y `"remotion"`.
- `<Audio src={staticFile(audioFile)} />` solo si `hasAudio`.
- Animar solo con `useCurrentFrame`/`interpolate`/`spring`. Nada de `Date.now()`, `Math.random()`, `setTimeout` ni CSS transitions.
- Sin emojis (el servidor de render no tiene la fuente) y sin imágenes externas.

## Formato 2: historias de emprendedores (F12, plantilla `NovekaHistoria.template.tsx`)

Si el brief trae `por_que.formato_video = "historia"`, NO uses la plantilla v2: usa `templates/NovekaHistoria.template.tsx` poniendo `"plantilla": "historia"` en la config (ejemplo completo: `render/preview/tools/config-historia-panaderia.json`). Mismo contrato con el render, misma voz primero, mismos subtítulos grandes y misma revisión `qa-video`.

- **Escenarios** (librería `ESCENARIOS`/`PALETAS`): `panaderia`, `taller`, `consultorio`, `restaurante`, `ferreteria` y, desde el 2026-12-10, `ropa` (boutique: percheros, espejo, maniquí), `celulares` (pared de forros, vitrina de equipos), `videojuegos` (neón GAMER ZONE, TV, estantes de juegos), `comidarapida` (menú iluminado, freidora), `elegante` (restaurante de manteles: cuadro, cava, candelabros), `barberia` (espejos redondos, poste, silla), `tienda` (tienda de barrio: estantes y nevera FRÍAS) y `casa` (cocina humilde: calendario, recibos, estufa, cajas; para el "antes" de las series). Para un nicho sin escenario, usa el más parecido y cambia el `rotulo` (ver `docs/referencias/NICHOS.md`); si el nicho se repite en dos lotes, agrega el escenario a la plantilla. Habitación en perspectiva con punto de fuga, pared con ladrillo o baldosa, piso con líneas que fugan, sombras de contacto, luces colgantes con cono de luz (degradados, nunca blur) y `hora`: `dia` o `noche` (ventana de noche y capa azul plana).
- **Reparto** (librería `REPARTO`): `panadero`, `panadera`, `mecanico`, `odontologa`, `cocinera`, `mesero`, `ferretero`, `cliente`, `clienta`, `asesor` y, desde el 2026-12-10, `vendedora` (Valentina), `vendedor` (Andrés), `gamer` (Santi), `cajero` (Kevin), `chef` (Chef Mauricio), `barbero` (Jhon), `tendero` (Don Álvaro), `emprendedora` (Marcela), `emprendedor` (Yeison) y `mama` (Doña Gloria). Cada rol se ve **siempre igual** en todos los videos. Un rol nuevo se agrega a `REPARTO` (no se dibuja aparte en un video).
- **Por personaje en escena:** `quien`, `x`, `plano` (`torso` detrás del mostrador, `cuerpo` de pie adelante), `expr` (`preocupado`, `estresado`, `sorpresa`, `alivio`, `feliz`, `neutral`), `exprDesde` (cambia de gesto en una palabra), `pose` (`celular`, `cabeza`, `caderas`, `saluda`, `senala`, `brazos`, `abajo`), `mira`, `voltear`, `escala`, `habla`.
- **Boca sincronizada:** solo el personaje con `habla: true` mueve la boca, y solo si la voz es suya (primera persona). La boca abre una vez por sílaba (grupos de vocales de cada palabra con sus tiempos reales), la abertura depende de la vocal (a abre, i casi cierra, o/u redondean) y se suaviza con los cuadros vecinos. Con narrador, nadie mueve la boca: actúan con gestos.
- **Escenas:** `historia` (escenario + personajes + `rotulo` de hora/lugar), `solucion` (igual, más el celular con el asistente de Noveka y mensajes anclados a palabras), `inserto` (nuevo, ver abajo) y `cta`.
- **Encuadre (nuevo 2026-12-10):** campo `encuadre` por escena: `general` (todo el local, por defecto), `medio` (torso del personaje `foco`) o `primer` (su cara). Es un **corte de plano fijo**, no movimiento de cámara: no cuenta para el límite de 3 % ni titila. `foco` = índice del personaje en `personajes` (0 por defecto). En `medio` y `primer` los subtítulos bajan a y = 1270 y se oscurecen los bordes laterales (si no, la pared clara toca el borde y `qa-video` falla).
- **Inserto (nuevo):** `kind: "inserto"` con `inserto: { hora, notifs: [{ de, t, at, hora? }], contador?: { desde, hasta, at } }`. Pantalla bloqueada grande con notificaciones de WhatsApp que entran en su palabra, sobre el escenario oscurecido; el contador rojo sube entre `desde` y `hasta` en su palabra. Máximo 4 notificaciones (entran de arriba hacia abajo sin mover las anteriores). En la escena 0 el celular ya está en el frame 0 y la primera notificación lleva `"at": 0`. Es el mejor gancho cuando el guion abre con el mensaje literal del cliente.
- **CTA (cambió):** de fondo queda la escena anterior, quieta y oscurecida con una capa plana (el final ya no cae a una pantalla vacía). `brand.ctaSub` dice qué pasa al comentar: por defecto **"y te decimos cómo"** (Noveka nunca escribe primero; ver `docs/COMENTARIOS-CTA.md`). `brand.ctaResource` es opcional: vacío, el CTA muestra `ctaSub` grande en vez de la tarjeta del recurso. Paralaje 2.5D: el fondo se mueve menos que los personajes y el mueble del frente, todo dentro del 3 % de cámara. El CTA nunca escala (su degradado grande se rompía en el render).
- **Honestidad:** la etiqueta "Historia de ejemplo · personajes ficticios" se ve en todas las escenas menos el CTA. Mensajes del celular con datos de ejemplo.
- **Ubicación:** subtítulos en y = 1030 (sobre el pecho de los personajes, como la referencia); personajes de pie entre x 120 y 880; el celular de `solucion` ocupa x 520–940, así que el protagonista va a la izquierda (x ≈ 270).
- Fondos generados con IA local (ComfyUI en el computador de Juan José) son solo una opción para escenarios que no estén en la librería, y con su aprobación; la versión en código es la principal.

### Reglas de planos para historias (desde 2026-12-10)

Diagnóstico del lote del 9 dic: los 5 cuadros de cada video eran el mismo plano general, así que nada cambiaba aunque cambiara la voz (`docs/referencias/INVESTIGACION-VIDEO-2026-12.md`, sección 7). Ahora:
1. **Nunca dos escenas seguidas con el mismo encuadre** (cuenta `inserto` como su propio plano).
2. **El cuadro 0 muestra el gancho**: si el guion abre con un mensaje, escena 0 = `inserto` con ese mensaje y `"at": 0`; si abre con una cara o una emoción, `encuadre: "primer"`. Nunca un plano general quieto con el personaje neutral.
3. **El pico de la tensión va en primer plano** (`estresado` o `sorpresa`), y la solución en general (se ve el celular del asistente y el personaje aliviado).
4. **Cliente y dueño**: cuando aparece el cliente que se va, plano general con los dos (el contraste se ve).
5. Mezcla por variante de historia (la anota el Guionista en `revision.variante_historia`): A crisis `inserto → medio → primer → general → solucion → cta`; B cuenta regresiva: rótulo de hora en cada escena y `primer` en el pico; C contada por el cliente: el cliente en `primer`; D dos dueños: alterna dos escenarios; E un día en 4 momentos: `hora` día/noche alternada; F contador: `inserto` con `contador` al inicio y otro `inserto` con el contador en cero antes del CTA.
6. Ejemplo probado (render + `qa-video` OK, 2026-12-10): `render/preview/tools/config-historia-taller-inserto.json` (taller, "¿Ya está mi moto?"; su `voz.json` es el del video 07 del lote de historias, en la carpeta del proyecto).

## Modo serie: historias "mejoradas con Noveka" (F13, misma plantilla de historia)

Para las series tipo "historias con IA" (persona humilde, negocio que no arranca, lo logra; Noveka es la herramienta que usó, no el anuncio). Guion: `guion-noveka`, sección 7. Ejemplo probado (render + `qa-video` OK): `render/preview/tools/config-serie-galeria.json`.
- `brand.serie` ("De cero a vender") y `brand.capitulo` ("Capítulo 1"): sello grande arriba los primeros ~2,4 s y luego pequeño arriba a la izquierda. Misma serie = mismo nombre y mismo protagonista en todos los capítulos.
- `brand.ctaModo: "bio"`: el cierre es flecha hacia arriba + "Link en la bio" + `ctaSub` (por ejemplo "Capítulo 2 mañana"). `"comenta"` (por defecto) es el CTA de siempre.
- Por escena: `animo` (`triste`, `tension` con viñeta, `esperanza`, `triunfo`, `normal`): capa de color plana que cuenta la emoción sin blur; `lluvia: true` (líneas que caen, deterministas) para el punto más bajo; `aCamara: "texto"`: globo del personaje hablándole a la cámara (cuarta pared). Úsalo **una vez** por capítulo, normalmente en la `solucion` ("Yo lo uso para vender más").
- Ritmo de la serie: el arco de color va `triste → tension → esperanza → triunfo`; el escenario `casa` de noche con lluvia es el "antes"; el pico va en `primer`; el triunfo en `general` con el local lleno o el celular sonando.
- La etiqueta "Historia de ejemplo · personajes ficticios" sigue visible. Si el capítulo se inspira en un caso real, solo con permiso escrito y sin cifras inventadas.

## Formato 3: anuncio motion graphics (F14, plantilla `NovekaAnuncio.template.tsx`)

Para videos "de publicidad" de Noveka (lo que hace el asistente o la automatización). Reemplaza la mezcla v2 de celular + fila "Piezas 0/6" que Juan José rechazó el 2026-12-09 ("tantas cositas abajo", "una pantalla que solo cambia de texto"). Config con `"plantilla": "anuncio"`. Ejemplo probado (render + `qa-video` OK): `render/preview/tools/config-anuncio-ferreteria.json`.
- **Sin fila de piezas, sin tarjetas laterales.** Cada escena tiene **un** foco grande. Fondo oscuro con rejilla en perspectiva que avanza y dos brillos fijos.
- **Escenas** (`kind`):
  - `golpe`: texto cinético. `lineas` [{`t`, `at`, `acento`, `chico`}] que entran con máscara (de abajo hacia arriba) y barrido de color en las de `acento`; `gigante` = palabra o número enorme en contorno que deriva detrás (profundidad); `numero` = contador {`desde`, `hasta`, `at`, `sufijo`, `etiqueta`}. Es el gancho: en la escena 0 las líneas con `at` ≤ 0,3 s ya se ven en el cuadro 0.
  - `chat`: celular con inclinación 2.5D (solo `rotate`/`skewY` 2D) y `foco` {`msg`, `at`, `nota`}: acercamiento al mensaje clave con contorno y nota.
  - `comparar`: `sin` / `con` (bloques con filas que entran en su palabra).
  - `flujo`: `nodos` [{`t`, `sub`, `icono`, `at`}] unidos por una línea que se dibuja y un punto que viaja (cómo funciona por dentro). Iconos: `chat`, `ia`, `agenda`, `crm`, `aviso`, `catalogo`, `pago`, `reloj`.
  - `dato`: número grande + barras, con etiqueta "Ejemplo" (`ejemplo: true` por defecto si el dato no tiene fuente).
  - `cta`: `lineas` opcionales de cierre + "Comenta / PALABRA" con máscara + comentario escribiéndose + `ctaSub` ("y te decimos cómo") + marca.
- **Transiciones** por escena (`transicion`): `barrido` (panel azul diagonal de 9 cuadros), `zoom` o `corte`. Alterna: nunca 3 barridos seguidos.
- **Subtítulos**: solo en `chat` (hasta que aparece la nota) y `flujo`; en `golpe`, `dato` y `cta` el texto grande ya es el mensaje.
- **Prohibido en esta plantilla:** CSS 3D (`perspective`, `rotateX/Y`): titila en el render (58 fallas en la prueba del 2026-12-10). El 3D se finge con `rotate`/`skewY`/`scale` 2D.
- **Mezcla por tono** (lo anota el Guionista en `revision.tono`): `maravilla` = golpe(gancho) → chat(problema, foco) → golpe+numero → chat(solución, zoom) → flujo → cta. `tecnico` = golpe → flujo (5 nodos) → comparar → dato → chat → cta. Nunca dos videos seguidos del lote con la misma mezcla.
- Ritmo de motion graphics pro: una sola curva de animación, entradas de 0,3–0,6 s, escalonado de 0,05–0,1 s entre elementos, algo cambia cada 1,5–2,5 s.

## Formato 4: Anuncio Pro v1 (F15, estándar oficial de todo anuncio, desde 2026-12-10)

**Por defecto, todo video de formato `anuncio` sigue este estándar.** Está congelado en la etiqueta `anuncio-pro-v1-aprobado` (rama de respaldo `respaldo/anuncio-pro-v1`, que no se modifica nunca). La **referencia de calidad** son los dos anuncios aprobados en `docs/anuncio-pro-v1/` (celulares y comida rápida): MP4, contact sheets, storyboards, ADN y reporte. Míralos antes de diseñar uno. Este estándar vale **solo para el formato anuncio**: las historias (F12/F13) y la plantilla F14 siguen como estaban.

Lee `references/anuncio-pro.md` antes de diseñar: trae las recetas completas. Reglas que no se negocian:

1. **Storyboard obligatorio antes de renderizar** (`tools/render-local/storyboards/<video>.json`). Una fila por plano con: la frase exacta y sus tiempos, qué se ve y por qué, técnica (2D, 3D o mixto), composición, movimiento, transición de entrada y salida, y el chequeo de coherencia. `anuncio.mjs` lo muestra como tabla en `storyboard.png` y `storyboard.md`.
2. **La imagen ilustra la frase.** Si un plano no pasa el chequeo de coherencia, el storyboard se rechaza y no se renderiza nada.
3. **3D solo cuando aporta** (producto, revelación, gancho, giro, cierre): del 30 % al 40 % del tiempo y máximo **un** objeto protagonista por plano. El chat de vidrio y el celular con mensajes, una vez por video como máximo.
4. **2D elegante:** UI, barras en perspectiva con desenfoque, iconos de vidrio, trazos que se dibujan, retícula y espacio negativo.
5. **Transiciones motivadas** por la relación entre planos, de un catálogo de 13. Sin fundidos genéricos. No se repiten dentro del video ni la misma secuencia en videos seguidos.
6. **Animación calculada a la duración exacta del plano.** Nunca bucles: `anuncio.mjs` detecta ciclos y saltos y el video no queda listo si hay alguno.
7. **Texto en dos capas:** titulares (sans pesada más una palabra en serif cursiva, escala fija de 3 tamaños) y subtítulos palabra por palabra con la activa en el acento.
8. **Sin caché:** nada de librerías de modelos ni planos prerenderizados. Cada video modela, anima y renderiza desde cero con su semilla. Esta skill guarda recetas, nunca archivos renderizados.
9. **ADN por video** en `metricas.anuncio` (`--job=<uuid>` lo guarda en `video_briefs.metricas`). Se compara con los últimos 10 videos: si una parte se parece más de 20 %, se regenera esa parte. La similitud de cuadros debe quedar por debajo de 10 %.
10. **Cero reciclaje dentro del video y entre videos:** el mismo tipo de movimiento no se repite en un video ni en dos seguidos, un objeto que vuelve lo hace con otro ángulo, otra luz y otra acción, y los modelos varían por semilla.

Salida: `node anuncio.mjs storyboards/<video>.json` en el PC de Juan José (RTX 4060). Entrega MP4 a -14 LUFS, storyboard, contact sheet, portada y `metricas.json` con % de 3D y 2D, coherencia por plano, bucles, similitud y tiempo de render.

### Elegir estilo y objetos 3D por nicho y franja

Usa `docs/referencias/NICHOS-ESCENAS.md`: cada nicho trae 3 escenas con escenario, luz, props, ícono 3D y gancho.
| Franja (del brief) | Formato | Qué eliges |
| :-- | :-- | :-- |
| Almuerzo 12:00–1:30 p. m. (15–25 s) | F15 Pro (o F14) | Storyboard con el objeto 3D del nicho en gancho y cierre; acento cálido si el giro es alivio, frío si es técnica |
| Noche 6:30–9:30 p. m. (40–60 s) | Historia 2.5D (F12/F13) | Escenario, `luz` y `props` de la escena del nicho; gestos cansado → duda → alivio |
| Tarde-noche 9:30–11 p. m. (25–45 s) | Técnica (F15) o historia corta | Visuales 2D de proceso (traspaso, catálogo, reloj) con nombres simples |

## Historias 2.5D, fase 2 (desde 2026-12-11)

La plantilla de historia ahora tiene profundidad real:
- **Capas con paralaje** (de atrás hacia adelante): fondo con textura de pared (0,3), medio (0,6), bruma, personajes, mostrador, props (1,7), personajes de frente (1,8), props cercanos (2,2), cono de luz + polvo (1,2), oclusores suaves (3,4). La cámara hace dolly y deriva; cada capa se mueve según su profundidad.
- **Luz por escena:** `luz: "ventana" | "lampara" | "pantalla"` (cono con volumen y polvo).
- **Props que cuentan la historia:** `props: [{tipo, x, y, escala?, cerca?}]` con `tipo` en frasco, vaso-sopa, reloj, postits, factura, celular-mesa, taza, cuaderno, caja, calendario. Máximo 3 por escena.
- **Gestos nuevos:** `cansado` (párpados a media asta, ojeras) y `duda` (una ceja arriba, boca de lado). Respira y parpadea siempre.
- **Corte limpio** entre escenas (sin doble exposición) y el rótulo "Historia de ejemplo" una sola vez, 2,5 s.
- **CTA sin caja de comentario falsa:** solo "Comenta PALABRA" y `ctaSub`.

## Catálogo de escenas (lo que da la variedad)

La plantilla v2 trae `ui` (celular + tarjeta lateral + ranuras), `toon` (ilustración) y `cta`. La variedad sale de **cómo combinas** estas piezas y de cambiar el contenido:

| Escena | Qué es | Variantes a cambiar por video |
| :-- | :-- | :-- |
| `ui` + `left: "ficha"` | Celular + ficha de producto SVG | producto (dibujar otro SVG), nombre, referencia |
| `ui` + `left: "reloj"` | Celular + reloj de tiempo sin respuesta | texto y tiempo |
| `ui` + `left: "aviso"` | Celular + aviso al mostrador | texto del aviso |
| `toon` | Personaje ilustrado, boca sincronizada con la voz | personaje (ferretero, mesera, odontóloga…), props, fondo |
| `cta` | Burbuja "Comenta PALABRA" + comentario escribiéndose + recurso | palabra, recurso |
| `texto` | Texto cinético (F9): frases grandes ancladas a palabras de la voz | `lines` (`t`, `at`, `big`, `accent`) |
| `explica` | **Nuevo (F11)**: diagrama paso a paso "cómo funciona por dentro". Rótulo arriba y 2–5 tarjetas que entran en su palabra, unidas por una línea que crece | `titulo`, `pasos` (`t`, `at`, `tipo`: `causa`, `efecto`, `error` tachado con ×, `solucion` con ✓) |

Subtítulos (ambas plantillas, desde 2026-12-10): un grupo de subtítulo **nunca termina en palabra de enlace** (y, de, la, por, con, que, un…): se espera a la palabra siguiente si cabe (≤ 4 palabras, ≤ 20 letras). Antes salían "y la", "preguntan por", "de Don Hernán" y se leían como frases cortadas. Si el guion trae frases largas sin comas, pide al Guionista comas naturales: los cortes también siguen la puntuación.

Campos que sirven en **cualquier** escena y dan variedad sin tocar el contenido:
- `camara`: `quieta` (por defecto), `acercar` (sube 3 % durante la escena) o `alejar`. `paneo` ya no desliza (se deja quieto): sacaba elementos del cuadro. Máximo 1 de cada 2 escenas con cámara: si todo se mueve, nada destaca.
- `gesto` (solo `toon`): `preocupado` (ceño y sudor, para el problema), `alivio` (sonrisa, para la solución) o `neutral`.
- `fondo`: `rejilla` (por defecto) o `bokeh` (luces azules desenfocadas que flotan; da profundidad). Úsalo en escenas de explicación o de cierre, no en todas.

Probado el 2026-12-08: typecheck y stills con la voz de la ferretería (escena `explica` con fondo `bokeh` y cámara `acercar`).

Burbujas del chat: `from`, `product`, `verdict: "good" | "bad"` (la mala se tacha), `divider`.

**Reglas de variedad (obligatorias en un lote):**
1. Cada video usa un **nicho y una escena ilustrada distintos** (no repetir el ferretero).
2. Cambia el **orden** de escenas: no todos arrancan en chat; alterna gancho en `toon`, en `ui` o en texto cinético.
3. Cambia el **número de piezas** (3–6) y los **nombres de las ranuras** según el guion.
4. No más de 3 de 10 videos con la misma mezcla de escenas.
4b. Varía también la **puesta en escena**: cámara (`acercar`, `alejar`), gesto del personaje, fondo (`rejilla`/`bokeh`), personaje y props del `toon`, colores del escenario ilustrado (`pared`, `mostrador`) y número de pasos de `explica`. Dos videos del mismo nicho no comparten personaje ni escenario.
5. Si el brief pide F9 (texto cinético) o F10 (mockup de app) y la plantilla no lo trae, **agrega un componente nuevo en el mismo archivo** (mismo tema `T`, sin dependencias) y súmalo a la plantilla v2 como escena nueva para los siguientes lotes. Dilo en el reporte.

## Qué escena para qué estructura de guion

El Guionista anota la estructura en `revision.estructura` (ver `.claude/skills/guion-noveka/references/ganchos-y-estructuras.md`). Punto de partida:

| Estructura | Mezcla sugerida |
| :-- | :-- |
| explicativo | `toon` o `ui` (gancho) → `explica` (causa paso a paso, `bokeh`) → `ui` (la solución en el celular) → `cta` |
| error-comun | `texto` (el error, grande) → `explica` (por qué empeora: pasos `causa`/`error`) → `ui` (qué hacer) → `cta` |
| dato-curioso | `toon` con gag (props exagerados, `camara: acercar` en el remate) → `texto` → `cta` |
| historia-pov | `toon` → `ui/reloj` → `toon` (cambia la cara) → `ui/ficha` → `cta` |
| anuncio (tono maravilla o técnico) | **plantilla de anuncio (F14)**, ver mezcla por tono arriba |
| serie / historia mejorada con Noveka | **plantilla de historia en modo serie (F13)**: `casa` triste con lluvia → local (tensión, `primer`) → cliente que se va → `solucion` con `aCamara` → triunfo → `cta` bio |
| historia-emprendedor | **plantilla de historia (F12)**: `historia` (crisis, de noche) → `historia` (el giro) → `historia` (cliente que se va) → `solucion` (celular con el asistente) → `cta` |
| contraste | `texto` (A o B) → `ui` (A) → `ui` (B) → `explica` (cuándo conviene cada una) → `cta` |
| problema-solucion | la mezcla F7 de siempre |

Si el guion pide algo que ninguna escena hace (por ejemplo un corte transversal de un objeto), dibújalo como SVG dentro del mismo archivo, con el tema `T` y sin dependencias, y súmalo a la plantilla para los siguientes lotes.

## Sonido, música y portada

- El archivo solo lleva **la voz**. Los `sound_fx_cue` del guion se resuelven con movimiento visible (pop, tachado, check), porque el render no tiene archivos de efectos.
- La música de fondo se agrega **al publicar**, desde la biblioteca de sonidos de TikTok/Instagram, a volumen bajo bajo la voz. Nunca se mete música con derechos en el MP4. Anótalo en el reporte como sugerencia (energía: tranquila, media o alta). Si la cuenta de TikTok es de empresa, solo sirve la **Biblioteca de Música Comercial**.
- **Original y limpio:** se sube el MP4 de Remotion directo a cada red, nunca descargado de otra (las marcas de agua de otras apps bajan el alcance en Instagram y TikTok).
- **Variante B del gancho (gratis):** para probar un `ab_test_hook` sin gastar voz, cambia solo el texto en pantalla y el primer plano de la escena 0 (la voz queda igual) y exporta un segundo MP4. Se publica como **Trial Reel** de Instagram (lo ven solo no seguidores). Anota cuál es A y cuál B en el reporte.
- **Portada:** exporta un still del cuadro con el titular más claro (normalmente el final del gancho) como `portada.png` y repórtalo en la salida.
- Si Juan José manda capturas de un estilo que le gusta, se toma el ritmo y la composición, dentro de la paleta Noveka; no se copian personajes, marcas ni dibujos de otros.

## Base común (se mantiene siempre)

Celular persistente con WhatsApp oscuro realista, subtítulos **grandes** de 1–3 palabras sincronizados con la voz (104 px, peso 900, borde oscuro grueso, palabra clave en azul hielo; arriba en escenas de celular y abajo, sobre la ilustración, en escenas `toon`), contador "Piezas n/6" con ranuras, tarjeta lateral que entra de lado, burbuja de CTA. Las ranuras se dibujan una sola vez (capa global) y se ocultan en escenas `toon`. Es lo que hace que se sienta una misma cuenta aunque los videos varíen. Estilo de referencia de Juan José: cartoon 2D con escenas ilustradas y subtítulos grandes; por eso conviene usar `toon` en el gancho y en al menos otra escena.

## Paleta, tipografía y movimiento (fijos de marca)

- Fondo `#05070B` → `#0B0F17` con glow azul; vidrio con borde 1 px y fondo casi opaco `rgba(11,15,23,0.94)`. **En el video no se usa `backdropFilter` ni `blur`**: en el Chrome sin pantalla del render hace que cuadros enteros pierdan el contenido y la pantalla titila (causa del parpadeo del 2026-12-08). El blur 20 px es solo para la web. Acentos `#1D4ED8`, `#3B82F6`, `#60A5FA`. Texto `#F8FAFC`, apoyo `#94A3B8`. Rojo solo error, verde solo "listo".
- WhatsApp en modo oscuro (`#0B141A`, entrada `#202C33`, salida `#005C4B`) solo dentro del celular.
- Fuente `Inter` con respaldo `Liberation Sans`. Curva `Easing.bezier(0.16, 1, 0.3, 1)`.
- Titular/subtítulo visible desde el frame 0.

## Safe zones 9:16

`SAFE = { top: 230, bottom: 420, left: 60, right: 140 }`. Subtítulos arriba desde y = 230; celular entre y 470 y 1210, hasta x = 940; ranuras ≈ y 1250–1445. Nada importante a la derecha de x = 940 ni debajo de y = 1500.

## Herramientas (`render/preview/tools/`)

| Archivo | Para qué |
| :-- | :-- |
| `cuota.mjs` | Muestra caracteres usados/límite de ElevenLabs sin imprimir la clave. |
| `generar-voz.mjs` | Genera `public/voz.mp3` + `public/voz.json` desde un texto por párrafos. **Gasta cuota.** |
| `armar.mjs` | Plantilla v2 + `voz.json` + config → `videos/NN.tsx`. Gratis, repetible. |
| `config-historia-panaderia.json` | Ejemplo de config del formato 2 (historia 2.5D). |
| `config-anuncio-ferreteria.json` | Anuncio F14 (golpe, chat con foco, contador, flujo, CTA). |
| `config-serie-galeria.json` | Serie F13 y galería de los escenarios nuevos (casa, ropa, celulares, videojuegos, comida rápida). |
| `config-historia-taller-inserto.json` | Historia con inserto de notificaciones, contador y cortes de plano (general, medio, primer). |
| `qa-video.mjs` | Revisa un MP4: parpadeos (brillo que cae y vuelve en ≤4 cuadros), saltos bruscos fuera de los cambios de escena y contenido pegado a los bordes. Sale con código 1 si encuentra problemas. Gratis, usa el ffmpeg de Remotion. |
| `config-ferreteria.json` | Ejemplo completo de config (video de prueba). |

## Cómo probarlo en local (gratis)

```powershell
cd render/preview
node tools/armar.mjs tools/config-ferreteria.json videos/11.tsx
npx tsc --noEmit --jsx react-jsx --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution bundler --lib dom,dom.iterable,esnext videos/11.tsx
npx remotion still videos/11.tsx NovekaVideo out/f.png --frame=150 --props='{"hasAudio":false,"audioFile":"voz.mp3","scenes":[]}' --browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe"
npx remotion render videos/11.tsx NovekaVideo out/prueba.mp4 --props='{"hasAudio":true,"audioFile":"voz.mp3","scenes":[]}' --browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe"
```

Luego `node tools/qa-video.mjs out/prueba.mp4 public/voz.json` (debe decir `OK`). Revisa mínimo un cuadro del gancho, uno del medio y uno del final, y **mira los cuadros** (texto cortado, solapes, subtítulo que cambia tarde).

## Guardar en Supabase (solo si te lo piden)

Igual que antes (`docs/FLUJO-LOTE.md`), con estas particularidades de la v2:
- **Código liviano:** `node tools/minify-tsx.mjs videos/NN.tsx out/NN.min.tsx` quita comentarios y sangría (el archivo pesa ~50 KB sin minificar). Prueba que el minificado compila y renderiza antes de guardarlo.
- **Plantilla común + bloque propio:** la parte fija (todo menos el bloque entre `VOZ` y `ESCENAS`) se sube una sola vez a una tabla temporal por partes y cada video agrega su bloque con `||`; al final se verifica `md5` contra el archivo local y se borra la tabla temporal.
- `insert into video_code (job_id, version, render_stack, filename, code, props_json) …` y `update video_jobs set status='code_ready'`. Con la v2, `props_json` = `{"hasAudio": true, "audioFile": "audio.mp3", "scenes": []}`.
- **El audio no se puede subir por SQL ni con el conector:** el mp3 de cada video (`render/preview/voces/<carpeta>/voz.mp3`) lo sube Juan José desde la web (Estudio de Video → el video → subir audio), que lo guarda como `<jobId>/audio.mp3` y pasa el estado a `audio_uploaded`. Debe ser **el mismo mp3** del que salieron los tiempos.
- `video_briefs.estilo_animacion` solo acepta F1–F6 (check de la base). Para F7–F10 se guarda el código más parecido (F7→F2, F8→F3, F9→F4, F10→F6, F11→F2) y el estilo real queda en `por_que.estilo_real` y en las notas del job. Ampliar el check requiere migración aprobada.
- Sin aprobación de Juan José no se toca Supabase.

## Salida

```json
{
  "formato": "F7",
  "mezcla_de_escenas": ["ui/ficha", "toon", "explica", "ui/ficha", "ui/aviso", "cta"],
  "planos": "solo historias: [\"inserto\", \"medio\", \"primer\", \"general\", \"solucion\", \"cta\"]",
  "variante_b_gancho": "opcional: texto en pantalla de la variante B y archivo",
  "puesta_en_escena": { "camaras": ["acercar", "alejar"], "fondos": ["bokeh"], "personaje": "ferretero con chaleco" },
  "musica_sugerida": "energía media, sin letra, volumen bajo (se agrega al publicar)",
  "portada": "out/portada.png (frame 90)",
  "por_que_formato": "una línea",
  "filename": "NovekaVideo.tsx",
  "code": "…archivo .tsx completo…",
  "elevenlabs_caracteres": 500,
  "qa": ["checklist marcado", "qa-video: OK"]
}
```

## Checklist de calidad (todo debe ser sí)

- [ ] La voz se generó **antes** del código y `VOZ` viene de `voz.json` (no de tiempos inventados).
- [ ] Se reportaron los caracteres gastados y no se regeneró voz sin necesidad.
- [ ] `registerRoot` + `Composition id="NovekaVideo"`, 1080×1920, 30 fps; solo `react` y `remotion`.
- [ ] Cada cambio de escena cae en el inicio de un párrafo de la locución; mensajes y checks salen en la palabra que los nombra.
- [ ] Algo cambia en pantalla cada 2–4 s.
- [ ] La mezcla sigue la estructura del guion y la puesta en escena (cámara, fondo, personaje) es distinta a la de los otros videos del lote.
- [ ] Máximo 1 de cada 2 escenas con cámara en movimiento; `bokeh` no en todas.
- [ ] Hay `portada.png` y sugerencia de música; el MP4 no trae música con derechos.
- [ ] Mezcla de escenas y nicho distintos a los otros videos del lote.
- [ ] Todo dato de ejemplo dice "ejemplo" en pantalla; cero cifras, clientes o logos inventados.
- [ ] Dentro de safe zones y sin texto cortado en los stills.
- [ ] `tsc` sin errores y el render con audio termina.
- [ ] `qa-video.mjs` responde `OK` sobre el MP4 final.
- [ ] Ningún `backdropFilter`/`blur` en el código del video; cámara ≤ 3 % y nada sale del cuadro.
- [ ] Subtítulos grandes legibles en celular (1–3 palabras a la vez) y sincronizados con la voz; ningún grupo termina en "y", "de", "la", "por"…
- [ ] (Historias) El cuadro 0 muestra el gancho (inserto o primer plano), no hay dos escenas seguidas con el mismo encuadre y el pico de tensión va en primer plano.
- [ ] (Historias) El CTA tiene la escena anterior de fondo y `ctaSub` dice algo que el flujo de comentarios cumple hoy ("y te decimos cómo"; nunca "te escribimos por DM").
- [ ] (Series) Sello de serie y capítulo, un solo `aCamara`, CTA `bio` con el siguiente capítulo, mismo protagonista que el capítulo anterior.
- [ ] (Anuncio F14) Sin fila de piezas, sin CSS 3D, un foco grande por escena y transiciones alternadas.

## Lo que NO debe hacer

- Generar voz sin revisar cuota ni sin aprobación, o pagar/cambiar de plan.
- Imprimir o exponer claves (`ELEVENLABS_API_KEY`, `service_role`).
- Agregar dependencias, fuentes o imágenes externas.
- Inventar cifras, clientes, logos o testimonios; copiar marca, guion o teléfono de las referencias (solo estilo).
- Cambiar el texto del guion: si algo no cabe, se reporta para que el Guionista lo ajuste.
- Hacer commit, push o tocar Supabase sin aprobación.
- Usar CSS 3D (`perspective`, `rotateX/Y`) en el video: titila.
- Usar `backdropFilter`/`blur` en el video, paneos o zooms de más de 3 %, o vibraciones continuas: titila y saca cosas del cuadro.
- Entregar un video sin pasar `qa-video.mjs`.
