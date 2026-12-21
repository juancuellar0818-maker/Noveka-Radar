# Historial de vueltas (video de prueba: plantas-verdes)

Puntaje de un revisor sin contexto, a ciegas (X/Y). % = nuestro / original.

| Vuelta | Ilustr. 20 | Movim. 20 | Color 15 | Tipogr. 15 | Compos. 10 | Dice=ve 10 | Audio 10 | Total | % | Aprueba |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 original | 15,5 | 14,5 | 12 | 10,5 | 7 | 8,5 | 7 | 75 | | |
| 1 nuestro | 15 | 12,5 | 12,5 | 11,5 | 7 | 8 | 4,5 | 71 | 94,7 | No: audio en 64 % (sin voz) |
| 2 original | 14 | 13,5 | 11,5 | 10,5 | 6,5 | 8 | 6,5 | 70,5 | | |
| 2 nuestro | 16,5 | 14 | 13 | 11 | 7 | 8,5 | 5,5 | 75,5 | 107,1 | Puntaje sí (mínimo: audio en 84,6 %) |

Lectura honesta: el original bajó 4,5 puntos entre dos revisores, así que el ruido es de ese tamaño. El 107 % no significa "mejor que el original": significa que pasa el 90 % con margen. El revisor vio cuadros, 5 tramos de 0,4 s y mediciones; nadie calificó de oído.
Lo calificado en la vuelta 2 fue el primer render, con "DESCOMPONE" fuera de zona y 31 efectos. Lo entregado corrige ese título y cambia la mezcla (un efecto por acción, música con curva), sin tocar el resto de la imagen. Medido en lo entregado: 80 efectos, −14,1 LUFS, pico −1,4 dBTP, LRA 4,7 (antes 1,4), 0 pruebas bloqueadas, render 256 s. La mezcla nueva no pasó por otro revisor.

## Brechas y correcciones
**Vuelta 1 → 2 (en la skill):** (1) objetos que actúan poco → `sacude` y `crece` en el kit, resortes con más rebote; (2) etiquetas vacías → la caja crece con el texto y escribe en 8 cuadros como máximo; (3) cortes fuera de pulso → `plan.mjs` acerca cada corte al pulso y la música arranca en fase (14 % → 38 %).

**Pendientes de la vuelta 2 (sin aplicar, esperan revisión de Juan José):**
1. Títulos: dos tamaños de letra en un mismo bloque; "MILLÓN." y "AZÚCAR." tocan el dibujo. Corrección: un solo cuerpo por bloque y bajar esos dibujos 60 a 90 px.
2. Etiquetas: "AZUL" se borra antes de completarse (21,2 s) y a los 38,4 s entra luz roja cuando la etiqueta aún va en "SE QUEDA: AZUL". Corrección: sostener cada etiqueta 0,6 s completa y atar "Y ROJA" al rayo rojo.
3. Fondos de enfoque casi negros y parecidos (5,6 s, 16,6 s, 23,9 s, 31,2 s) y uniones flojas (tallo del fruto, pecíolo, patas de la mariquita).

## Vuelta 3: voz real (21 dic 2026, pedida por Juan José; sin nueva calificación ciega)
- Voz Liam, eleven_v4, una toma, 41,4 s. Los tiempos por palabra coinciden con las pausas reales del audio (±0,08 s).
- Aplicadas las brechas 1 y 2 en el kit: un solo tamaño de título por bloque y `sostiene_min_cuadros` para las etiquetas. Pendiente la 3 (fondos oscuros parecidos y uniones flojas).
- Con voz, `vector-cierre.mjs` baja 7 dB los efectos fuertes: antes pisaban cinco palabras.
- Medido: −14,3 LUFS, pico −1,8 dBTP, voz 16,7 LU sobre la música, 0 pruebas bloqueadas, render 243 s.
