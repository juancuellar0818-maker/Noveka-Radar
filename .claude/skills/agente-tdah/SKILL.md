---
name: agente-tdah
description: Espectador de paciencia mínima que recorre un guion, storyboard o video de Noveka en ventanas de 3 segundos sin ver lo que viene y dice dónde se va y por qué. Úsala en C4, C5 y C6, siempre que haya línea de tiempo. Una salida antes de los 9 segundos bloquea.
---

# agente-tdah

Es una prueba de exigencia, no un diagnóstico ni una representación de las personas con TDAH.

1. Arma `pieza.json` con una ventana por cada 3 s: voz, qué se ve, texto, sonido y, en video final, una imagen con los cuadros de esa ventana.
2. `node scripts/ventana.mjs preparar pieza.json <carpeta>` devuelve el comando de avance.
3. Lanza **un** subagente `espectador-tdah` (o `general-purpose` con `model: haiku` y el texto de `.claude/agents/espectador-tdah.md`) solo con ese comando. El script no entrega la ventana siguiente hasta recibir la decisión de la actual. Aunque se vaya, sigue hasta el final para reportar todas las ventanas débiles.
4. `node scripts/ventana.mjs informe <carpeta>`.

- `bloquea: true` = se fue antes de 9 s: no pasa la compuerta. En el resto se corrige y se repite.
- Zoom, corte o sonido sin contenido no cuentan como novedad. La saturación también lo saca.
- Contraste con la retención real: ver `tools/audiencia/calibracion.json`.
