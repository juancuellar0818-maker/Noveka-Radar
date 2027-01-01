---
name: diseno-datos
description: Agente Diseñador de datos curiosos en estilo vectorial con trama de semitono (Noveka). Úsala cuando haya que ilustrar y animar un video vertical de dato curioso de 35 a 45 s con ilustración plana, título palabra por palabra, etiquetas monoespaciadas, contadores, cortes transversales y planos de enfoque. Entrega video.json, ficha visual, storyboard, escenas en SVG hechas desde cero, render local, pruebas que bloquean y calificación ciega contra la referencia. El dato es entretenimiento puro; cierra con el final "menú" que invita a escribirle a Noveka. No sirve para anuncios ni historias de emprendedores (eso es diseno-noveka).
---

# diseno-datos

Parte de una copia de `diseno-noveka` (está en `references/base-diseno-noveka/`, solo consulta). La original no se toca.

## Reglas fijas
1. **Se aprende el estilo, no se copia el contenido.** Nada del logo, guion, dibujos ni audio de la referencia.
2. **Cada video se ilustra desde cero** en su carpeta `tools/render-local/videos-datos/<id>/`. Al `kit/` solo entran técnicas. Si un dibujo parece reutilizable, igual no entra.
3. El dato no vende nada. La marca es un "noveka" pequeño y translúcido. La única invitación comercial es el final "menú" (cuarta pared y miniaturas), parte fija de todos los videos para las redes de Noveka desde el 1 ene 2027: `references/final-menu.md`. El canal personal va sin marca y sin ese final.
4. Cada dato lleva 2 fuentes independientes en `video.json`. Si una cifra es promedio o cálculo propio, se anota.
5. Sin APIs ni créditos de pago sin un sí explícito de Juan José. La voz gasta cuota: decir cuántos caracteres antes de generarla.
6. Todo queda en `estado: "borrador"` hasta que él lo apruebe.
7. La referencia y sus cuadros nunca van a git: el repo es público.

## Archivos
- `tokens.json`: colores por función, tipografías, tamaños, zonas, resortes, curvas, ritmo.
- `kit/base.tsx`: tiempo, siluetas suaves, `Trama`, `Vol` (sombreado), cámara y capas.
- `kit/interfaz.tsx`: `Titulo`, `Etiqueta`, `Contador`, `Medida`, `Foco`, `Lupa`, `Globo`, `Destello`, `Marca`.
- `kit/menu.tsx` y `kit/miniaturas/`: el final "menú" y el catálogo de miniaturas de los videos publicados.
- `kit/Video.tsx`: arma la composición y corre la revisión de texto en cada cuadro.
- `scripts/plan.mjs`: `video.json` + voz → tiempos por cuadro. `scripts/revisar.py`: pruebas que bloquean. `scripts/paquete_juez.py`: material del revisor.
- `references/auditoria-original.md` (mediciones) y `references/rubrica.md` (calificación).

## Proceso
1. **Dato y guion.** 35 a 45 s (unos 650 caracteres, contando los 120 del final "menú"). Gancho dicho antes de 1,5 s, pregunta abierta que se responde al final, última frase que enlaza con la primera. Auditoría de guion mínimo 85/100 (tabla abajo).
2. **`video.json`**, el contrato: por escena, `frase`, `ilustracion`, `animacion`, `camara`, `transicion`, `anclas` (palabra que dispara cada acción; `"es#2"` es la segunda vez) y `sfx` `[familia, palabra, volumen]`. Un cambio visual cada 2 a 4 s.
3. **Ficha visual y storyboard** en `docs/datos/<id>/` antes de renderizar.
4. **Voz**, con aprobación. Mientras no haya, `plan.mjs` estima los tiempos y todo se reacomoda al llegar la voz.
5. **Ilustrar** en `dibujos.tsx` y `escenas*.tsx`. Revisar cuadros: `node vector.mjs videos-datos/<id> --cuadros=hoja` y `python hoja-cuadros.py out/vector/<id>`.
6. **Render:** `node vector.mjs videos-datos/<id> [--voz=<carpeta>]`.
7. **Cierre:** `node vector-cierre.mjs videos-datos/<id> --vuelta=N --ref=<referencia>`. Mezcla, corre las pruebas y saca hoja y lado a lado. Si algo bloquea, no se entrega.
8. **Calificar** con `paquete_juez.py` y un revisor sin contexto. Las 3 brechas mayores se corrigen **en la skill** (kit, tokens o reglas) y se vuelve a renderizar.

## Cómo se dibuja
- Silueta con `suave()` o `tallo()`; nunca círculos y rectángulos pegados que se noten.
- Todo volumen usa la receta de `Vol`: canto oscuro abajo, base plana, segundo tono en trama, brillo. La trama va recortada al objeto y se mueve con él.
- Una sola protagonista por plano, grande, entre y=500 y 1350. Nada importante bajo 1420.
- Cada plano **se construye mientras se narra**. Nada aparece completo desde el cuadro 0, salvo el primer plano.
- Alternar escenas a color con planos de enfoque (`Foco`).
- Recursos: corte transversal, comparación de escala, mapa, rayos X, lupa.
- Nada quieto: hojas, luces y partículas respiran con `vive()`.
- Etiquetas de 1 a 3 palabras que apuntan al objeto con `aPantalla()`.
- Palabra clave en rojo; si la palabra nombra un color, va en ese color (`claves_color`).

## Pruebas que bloquean
Texto fuera de zona segura, etiqueta que no toca su objeto, cuadros vacíos, más de 1,2 s sin movimiento, pico por encima de -1 dBTP, o que la revisión no haya corrido en todos los cuadros. Tras tocar las pruebas, comprobar que siguen vivas: `node vector.mjs <carpeta> --cuadros=30 --sabotear` debe reportar una falla.

## Auditoría de guion (100)
Gancho en 1,5 s con pregunta o contradicción, 20 · Pregunta abierta que se responde al final, 15 · Cada frase se puede dibujar, 20 · Datos exactos con 2 fuentes, 20 · Frases cortas en español de Colombia, 15 · Cierre que enlaza con el inicio, 10.

## Honestidad técnica
- **Voz:** depende de ElevenLabs (plan gratis: exige atribución y no da licencia comercial). Las voces locales probadas fueron rechazadas por él. Sin voz, el video no compite en audio.
- **Música y efectos:** solo del catálogo con licencia en `assets/audio/manifest.json`. Las pistas CC BY exigen crédito en la publicación.
- **Oído:** el audio se califica con mediciones. Si suena bien o no, lo decide una persona.
- **Textura:** la trama es semitono real en SVG, no una imagen. No imita grano ni pincel.
