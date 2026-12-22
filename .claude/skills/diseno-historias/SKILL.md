---
name: diseno-historias
description: Agente Diseñador de historias cartoon verticales de 45 a 60 s (Noveka) con cámara de varios ángulos. Úsala cuando haya que contar una historia con personajes 2D propios (cabeza grande, contorno grueso, expresiones y manos) en un escenario colombiano recorrible, con cámara en calle, entrada, mostrador, detrás del mostrador, detalle y cliente. Dos modos, historia pura sin marca, o historia con Noveka (máximo 15 % del video, cuarta pared y link en la bio). Entrega historia.json, auditoría de guion, hojas de personaje, storyboard, tomas en Remotion hechas desde cero, música por acto, efectos, pruebas que bloquean y calificación ciega contra las referencias. No sirve para anuncios (diseno-noveka) ni datos curiosos (diseno-datos).
---

# diseno-historias

Parte de una copia de `diseno-noveka` (`references/base-diseno-noveka/`, solo consulta). La original no se toca. Une el lenguaje narrativo de las referencias, la cámara de varios ángulos del 2.5D anterior y el acabado de `diseno-datos`. El porqué de cada decisión está en `references/auditoria.md`.

## Reglas fijas
1. **Estilo sí, contenido no.** Nada de los personajes, guiones, dibujos ni audio de las referencias (incluido el hombre de chistera).
2. **Cada historia se dibuja desde cero:** reparto, escenario, utilería y tomas viven en `tools/render-local/videos-historias/<id>/`. Al `kit/` solo entran técnicas. Si una pieza parece reutilizable, igual no entra.
3. **Primero la historia, después la marca.** Modo a: Noveka no aparece. Modo b: máximo 15 % de la duración, como algo que el personaje usa; `plan.mjs` lo mide y `revisar.py` bloquea si se pasa.
   - Lección de las vueltas 3 y 4: la marca entre el clímax y el cierre baja la nota de Historia. El asistente actúa dentro de la acción y la invitación va después del cierre. El giro se siembra antes y lo que estaba en juego se resuelve en pantalla.
4. Aviso "Historia de ejemplo · personajes ficticios" siempre visible y discreto. Ninguna cifra de resultado.
5. Sin APIs ni créditos de pago sin un sí explícito de Juan José. Voz solo si suena natural; si no, el video va sin voz y se dice.
6. Todo queda en `estado: "borrador"` hasta que él lo apruebe.
7. Las referencias y sus cuadros nunca van a git: el repo es público.

## Archivos
- `kit/mundo.tsx`: la cámara. Un solo set en metros, filmado desde cualquier ángulo. `Escena` proyecta planos, cajas y fichas; la misma función `lit` ilumina set y personajes; sombra de contacto y desenfoque por distancia al foco.
- `kit/personaje.tsx`: personaje paramétrico (frente, 3/4, perfil, espalda, sentado), `actuar(f, claves)`, brazos con codo, 9 gestos de mano. `kit/caras.ts`: 16 expresiones.
- `kit/Video.tsx`: subtítulos fijos, acabado y revisión en cada cuadro. `kit/base.tsx`, `tokens.json`: trama, resortes, curvas y medidas.
- `scripts/plan.mjs` (tiempos), `voz.py` (reparte la toma de voz), `audio.py` (voz, música por acto, ambientes y efectos), `revisar.py` y `medir.py` (pruebas y mediciones), `paquete_juez.py` (material del revisor ciego).
- `references/`: `auditoria.md`, `rubrica.md`, `historial-vueltas.md`.

## Proceso
1. **Guion** en `historia.json`: 45 a 60 s. Dilema en 1,5 s, deseo, obstáculo, caída, giro y cierre que repite el primer plano con otro significado. Auditoría mínima 85/100 (tabla en `references/rubrica.md`).
2. **Reparto** (`reparto.tsx`): pieles, edades, ropa y peinados distintos. Hojas con `node historia.mjs videos-historias/<id> --fichas`: 4 vistas, 16 expresiones, 9 manos.
3. **Escenario** (`barrio.tsx` en el ejemplo): un set en 5 capas (cielo y cerros, casas de enfrente, calle con gente, andén y mostrador, interior). Mínimo 6 ángulos. Cada hora del día es un juego de luz, no un filtro.
4. **Voz** (con el sí de la regla 5): una sola toma con el texto exacto de `historia.json`. Estimar créditos antes y no repetir la llamada. Con los tiempos por palabra en `palabras.txt`, `python voz.py <ffmpeg> <historia> <carpeta voz>` la reparte por toma sin estirarla (solo cambian los silencios, según `aire`). Todos los comandos de `historia.mjs` reciben entonces `--voz=<carpeta>`.
5. **Storyboard:** `--cuadros=sb` y revisar antes de renderizar.
6. **Render:** `node historia.mjs videos-historias/<id>`.
7. **Audio:** `python audio.py <ffmpeg> <historia> <salida> <assets/audio>`. `efectos.json` ancla cada sonido a una acción de la toma.
8. **Pruebas:** `python revisar.py <ffmpeg> <mp4> <salida> <ref-1> <ref-2> <anterior-1> <anterior-2>`. Si bloquea, no se entrega.
9. **Calificar** con `paquete_juez.py` y un revisor sin contexto. Las 3 brechas mayores se corrigen en la skill y se repite. Dos vueltas seguidas con menos de 2 puntos de mejora: parar y explicar.

## Cómo se actúa
- Cada personaje en cuadro reacciona, no solo el que manda. Las reacciones entran 3 a 6 cuadros después de la acción, nunca todas a la vez.
- Una clave de actuación cada 8 a 16 cuadros: mirada primero, cabeza después, manos al final.
- Anticipación antes de cada gesto grande (baja 5 cuadros), llegada con rebote, y el pelo y los accesorios llegan tarde (`lag`).
- Codos hacia afuera y abajo. Manos con gesto escogido, nunca la palma neutra por defecto.
- La cara nunca queda tapada: objetos y vapor van debajo de la nariz o al lado.

## Cómo se filma
- Corte cada 2 a 4 s y dentro de la toma la cámara también viaja: acercamiento en la duda, retroceso para revelar, barrido para buscar a alguien.
- El ángulo dice de quién es la emoción: general para la situación, primer plano para decidir, mirada subjetiva para el dilema, detrás del mostrador para mirar a quien se va, detalle para el objeto que importa.
- Todo lo que se nombra se ve entero dentro del cuadro. Un aviso o un billete cortado por el borde no cuenta.
- Ningún plano sin alguien vivo: si el lugar quedó solo, que haya un perro, un vecino o una sombra que se mueva.
- Transiciones con motivo: un bus que cruza, una reja que baja y sube, el golpe del cuchillo. Sin fundidos encadenados.
- Desde adentro la imagen queda en espejo: `E.dir` vale -1 y la derecha del mundo aparece a la izquierda.

## Color y acabado
- Fondo frío contra piel y comida cálidas. La luz cálida conserva el tono de la piel (`iluminar` comprime el brillo sin amarillear).
- Contorno `#1C1230` en set y personajes, más delgado cuanto más lejos. Trama de puntos recortada en la sombra, brillo especular, grano fino.

## Subtítulos y sonido
- Línea fija en y=1372, 1 a 3 palabras, palabra clave amarilla. Las caras quedan entre y=250 y 1310; si una baja, se baja la mira de la cámara.
- Música distinta por acto; el silencio antes del giro también es música. Un efecto por acción visible. −14 LUFS y pico de −1 dBTP o menos.
- Con voz: la música queda 18 a 22 dB por debajo mientras habla y los efectos ceden 6 dB. `audio.py` imprime la distancia.
- El plan gratis de ElevenLabs no da licencia comercial: esa voz sirve para probar, no para publicar.
- Las pistas CC BY exigen crédito en la publicación: salen en `licencias.json`.

## Lo que no se puede juzgar aquí
Si la música, los efectos o una voz suenan bien lo decide una persona: el audio se califica con mediciones.
