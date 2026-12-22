# Fase 0 · Auditoría de los 4 videos

Material local de Juan José (no va a git): `referencias/historias/`. Se miraron cuadros cada 0,5 s, tiras de cuadros consecutivos en transiciones y gestos, y el audio medido. Del estilo se aprende; de sus personajes, guiones, dibujos y audio no se toma nada.

- **ref-1** y **ref-2**: referencias narrativas. **anterior-25d**: "Telas Luz Dary". **anterior-ferreteria**: versión 2D anterior.
- **Acabado diseno-datos**: `tools/render-local/out/vector/plantas-verdes/vuelta-3/plantas-verdes-con-voz.mp4`.

## Mediciones

| | ref-1 | ref-2 | anterior-25d | ferretería |
|---|---|---|---|---|
| Duración (s) | 77,7 | 71,5 | 38,8 | 22,8 |
| Movimiento mediano por cuadro (0–255) | 7,27 | 5,65 | 2,58 | 0,40 |
| Tramo quieto más largo (s) | 0 | 0 | 0 | 2,2 |
| Cortes detectados | 20 | 35 | 7 | 0 reales (fundidos) |
| Plano mediano / más largo (s) | 3,2 / 15,5 | 2,1 / 3,2 | 4,1 / 9,1 | sin cortes |
| Saturación / brillo (%) | 40 / 58 | 41 / 64 | 54 / 46 | 34 / 58 |
| Volumen (LUFS) / rango (LU) / pico (dBTP) | −14,4 / 3,8 / +0,6 | −17,6 / 3,0 / −3,5 | −22,7 / 2,1 / −6,5 | −18,1 / 2,8 / −4,3 |
| Ataques de sonido por segundo | 5,3 | 4,9 | 4,9 | 5,2 |

## Qué se conserva y qué se descarta

| Aspecto | Se conserva | Se descarta | Por qué |
|---|---|---|---|
| **Arte** | Contorno grueso (~3 % del ancho de la cabeza), brillo especular, fondos de color frío y cálido (refs). Trama de puntos, grano fino y color limpio (diseno-datos). | Luz café apagada (anterior-25d). Blancos planos sin sombra (ferretería). | El contraste frío/cálido separa la figura del fondo; el café baja el brillo a 46 % y ensucia las pieles. |
| **Personajes** | Cabeza grande, ojos y cejas que cambian cada pocos cuadros, pelo y accesorios que reaccionan (refs). | Personajes pegados encima del set, caras tapadas por objetos (anterior-25d). Personajes todos blancos (ferretería). | La cara cuenta la historia; si el contorno o la luz no coinciden, se nota el pegado. |
| **Escenarios** | Un lugar recorrible con interior y calle (anterior-25d). Fondos con detalle y gente (refs). | Mesas y paredes vacías, un solo fondo frontal. | Un set con profundidad permite cambiar de ángulo sin redibujar. |
| **Cámara** | Retroceso continuo que va revelando, plano sobre el hombro con primer término borroso, inserto de detalle (refs). Varios ángulos y entrada por la puerta (anterior-25d). | Ángulo único (ferretería). Planos vacíos: 10–13 s de anterior-25d solo muestran una mesa. | Cada ángulo debe responder a quién siente qué en ese momento. |
| **Animación** | Todo se mueve siempre: respiración, parpadeo, anticipación y rebote (refs). | Casi congelado: hasta 2,2 s quieto (ferretería). | Es la mayor distancia medida: 0,40 contra 5,65–7,27. |
| **Subtítulos** | 1 a 3 palabras, sitio fijo (~69 % de la altura), palabra clave amarilla, borde oscuro (refs). | Subtítulos que cambian de lugar o caen sobre caras y mostrador (los dos anteriores). | El ojo no debe buscar el texto. |
| **Ritmo** | Dilema en ~1,5 s, corte cada 2–3 s, el final repite el inicio (refs). | Fundidos encadenados (ferretería), planos de 9 s sin evento (anterior-25d). | El fundido apaga el impulso; el eco final cierra la historia. |
| **Sonido** | Música que cambia con la emoción y un efecto por acción (refs). | Volumen bajo: −22,7 LUFS (anterior-25d). | En el celular se oye débil al lado de otros videos. |

## Límites de esta auditoría

Un modelo no oye: música, voz y efectos se describen con mediciones y con lo que se ve en pantalla, no con gusto. Si algo suena bien o mal lo decide una persona.
