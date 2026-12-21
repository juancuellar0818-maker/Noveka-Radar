# Auditoría del original (medida, no de memoria)

Fuente: `referencias/estilo-datos/original.mp4` (copia local, nunca va a git). 213 cuadros a 0,5 s, 6 transiciones cuadro a cuadro (2,6 · 10,6 · 23,0 · 41,6 · 46,8 · 82,0 s) y audio medido. Archivo: 576x1024, 30 fps, 106,43 s, 3193 cuadros, video 513 kb/s, audio HE-AACv2 32 kb/s. Todo se convierte a 1080x1920.

## Mediciones de Juan José: qué se confirmó
| Dato | Resultado |
|---|---|
| 9:16, 30 fps | Confirmado |
| Línea 1 del título cerca de y=285 | Confirmado (centro 285) |
| Línea 2 cerca de y=385 | **Corregido: centro 377** (salto de 92 px). Hay grupos de 3 líneas: la tercera en 469 |
| Palabra por palabra en posición final | Confirmado: aparece en unos 3 cuadros y sube unos 12 px. El grupo siguiente reemplaza de golpe |
| Palabra clave en rojo | Confirmado, #EF3A23 muestreado (indicado: #ED4633) |
| Noche, mar, fondo oscuro, crema | Cercanos: #0A0F35, #1E68CA a #2C76D1, #0A0B10 (centro #0D0E14), #F6E9D2 |
| Etiqueta lima, monoespaciada, barra lateral, letra a letra, línea al objeto | Confirmado. Caja #182030 algo transparente |
| Ilustración entre y=500 y 1350, tercio inferior limpio | Confirmado |

## Geometría
Siluetas de curva larga, pocas puntas. Cada objeto tiene un canto oscuro desplazado hacia abajo que le da grosor. Un protagonista por plano, grande, centrado.

## Color, textura y luz
- Trama de semitono en red hexagonal, periodo de unos 12 px, inclinada unos 35°. El punto crece con la sombra.
- La trama está **pegada al objeto**: en un acercamiento mide 21,6 px. No es un filtro encima del video.
- Volumen: base plana, segundo tono por puntos hacia abajo a la derecha (unos 45°), brillos blancos en trazo y óvalo.
- Los cielos y el suelo también usan trama, y el suelo se deshace hacia la zona baja oscura.
- Halos suaves en luces. Bandas diagonales de luz dentro del agua.

## Movimiento
- Diferencia media entre cuadros (gris 48x85): mediana 0,727. El 74 % de los cuadros supera 0,3. Nunca hay más de 1 s quieto.
- 44 picos en 106 s: un golpe visual cada 2,4 s.
- Pop: nace pequeño, se pasa hacia el cuadro 3 y se asienta entre el 6 y el 7.

## Cámara y transiciones
- Casi todo es corte seco, unos 2 cuadros antes de la palabra.
- Descensos y paneos de 10 a 14 cuadros con salida suave, dentro de un mundo continuo.
- Círculo con aro lima que crece en unos 12 cuadros y sirve de transición.
- Destello blanco: 2 cuadros arriba y 10 a 12 de caída.

## Planos de enfoque
Fondo casi negro con centro apenas claro: globo, cifra gigante, ícono en círculo, rejilla de unidades, rayos X y recuadro.

## Sonido
-20,7 LUFS, LRA 2,2, pico -5,5 dBTP, unos 95,7 BPM, 3,3 ataques por segundo, sin silencios. El 34 % de los cortes cae a menos de 70 ms del pulso y el 73 % tiene un golpe a menos de 100 ms. La relación voz/música no se puede medir sin las pistas separadas.

## Lo que no se copia
Logo, nombre, guion, dibujos, personajes ni audio.
