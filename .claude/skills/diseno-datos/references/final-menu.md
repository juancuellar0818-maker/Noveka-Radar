# Final "menú": cuarta pared y miniaturas

Pedido de Juan José (1 ene 2027) para los videos de datos que van a las redes de Noveka: el personaje del video le habla a quien mira, su video se vuelve miniatura, pasan las de los otros como un menú y se invita a escribirle a Noveka. Reemplaza la regla vieja de "sin CTA comercial" solo en este final: el dato se cuenta completo antes y sin vender nada.

**Estado:** aprobado por Juan José el 1 ene 2027 ("actualicemos el formato para que los próximos sean así"). Es parte fija de todo video de datos para las redes de Noveka. Modelo: `videos-datos/colibri`. Si Juan José pide cambios, se corrigen en `kit/menu.tsx` para que los hereden todos.

## Cómo se arma
1. La última escena de `video.json` tiene `"id": "menu"` (con ese id se precargan las miniaturas) y estas anclas: `oye`, `si`, `quieres`, `este`, `escoge`, `escribele`, `noveka`. Agregar `"cola_s": 1.5` para que el botón se alcance a leer.
2. Texto base, unos 8 s y 120 caracteres: «Oye, tú. Sí, te estoy viendo. ¿Quieres videos como este para tu negocio? Escoge el que más te guste, y escríbele a Noveka.» La primera parte se puede adaptar al animal; las palabras de las anclas se conservan.
3. En `dibujos.tsx`, dibujar al personaje **de frente**, mirando a la cámara, con `habla` (abre la boca o el pico), `toca` (golpea el vidrio), `mira` y `parpadeo`. Es un dibujo nuevo por video.
4. En `escenas.tsx`: `<MenuNoveka f d a actual="<id>" otros={[...]} fondo={...} personaje={(p) => ...} punta={[x, y]} />`. El `fondo` es el de la escena anterior, sin `<Lienzo>`.
5. Miniatura propia: `node vector.mjs <carpeta> --sin-titulo --cuadros=1 --salida=out/vector/<id>-mini`, recortar 3:4 sin etiquetas, guardar a 540 × 720 en `kit/miniaturas/<id>.jpg` y registrarla en `MINIS` de `kit/menu.tsx`. Usar entre 5 y 6 en `otros`.

## Reglas
- No prometer respuestas automáticas ni pedir una palabra clave que el flujo de comentarios no conozca. El botón dice "ESCRÍBENOS UN MENSAJE".
- Solo entran videos publicados en las redes de Noveka. El basilisco es del canal personal: no entra.
- **Canal personal de YouTube:** esa versión va sin marca y sin esta escena (`"marca": false` y quitar la escena `menu`).
- `vector.mjs` avisa si un video con marca no termina en `menu`. Los videos anteriores a 2027 se quedan como están.
- El remate del dato va antes del "Oye": quien se vaya en el final ya vio el dato completo.
