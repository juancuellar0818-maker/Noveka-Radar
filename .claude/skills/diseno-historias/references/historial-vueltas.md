# Historial de vueltas (video de prueba: "La última hamburguesa")

Porcentaje = nuestro puntaje / promedio de ref-1 y ref-2. Cada vuelta la puntúa un revisor nuevo, sin contexto.

## Vuelta 1

| Categoría | Máx. | ref-1 | ref-2 | Nuestro | % |
|---|---|---|---|---|---|
| Personajes y expresión | 20 | 12,5 | 13 | 16,5 | 129 |
| Escenarios y profundidad | 15 | 11,5 | 12,5 | 11,5 | 96 |
| Animación | 20 | 13 | 12 | 13,5 | 108 |
| Cámara y montaje | 15 | 10 | 12,5 | 12 | 107 |
| Historia y gancho | 15 | 12,5 | 13,5 | 11 | 85 |
| Subtítulos | 5 | 4 | 4 | 3,5 | 88 |
| Audio | 10 | 7 | 7,5 | 5 | **69** |
| **Total** | 100 | 70,5 | 75 | 73 | 100 |

No aprueba: el audio queda por debajo de 80 %. El revisor vio la marca en pantalla, así que la prueba no es del todo ciega.

**Corregido en la skill para la vuelta 2**
1. **Audio:** solo 75 % de los cortes caía con un golpe. `audio.py` busca los cortes del video y pone un golpe suave donde falte.
2. **Animación:** el codo se volteaba de un cuadro a otro. En `personaje.tsx` el brazo ahora se acorta y pasa al otro lado.
3. **Subtítulos:** la línea quedaba descentrada mientras entraban las palabras. Ahora se centra con cada palabra.

**Corregido en el video:** bloque de Noveka de 14,8 a 13 %, hamburguesa en cuartos (cuatro personas, cuatro porciones), aviso entero en cuadro, perro frente a la reja cerrada, vapor más suave sobre las caras.

## Vuelta 2

| Categoría | Máx. | ref-1 | ref-2 | Nuestro | % |
|---|---|---|---|---|---|
| Personajes y expresión | 20 | 13,5 | 13,5 | 17 | 126 |
| Escenarios y profundidad | 15 | 13 | 12,5 | 12 | 94 |
| Animación | 20 | 14 | 13 | 14 | 104 |
| Cámara y montaje | 15 | 10 | 13 | 12,5 | 109 |
| Historia y gancho | 15 | 13,5 | 13,5 | 12,5 | 93 |
| Subtítulos | 5 | 3,5 | 4 | 3,5 | 93 |
| Audio | 10 | 7 | 7 | 4,5 | **64** |
| **Total** | 100 | 74,5 | 76,5 | 76 | 101 |

**No aprueba.** Los cortes con golpe pasaron de 75 a 96 % y la nota de audio no subió: las dos veces el primer defecto fue que no hay voz narrada. Sin voz esa categoría no llega a 80 %, y la voz necesita aprobación de Juan José. Se detiene aquí.

**Pendiente para la vuelta 3 (con voz):** tiempos reales de la voz en `plan.mjs` y mezcla con la música por debajo (`audio.py` aún no recibe voz), puntas negras en codos y mangas, entrada del subtítulo sin salto de línea base, "VIERNES" dentro del papel, rayas de la camiseta sentada, bloque de Noveka más corto o al final.

## Vuelta 3 (primera con voz)

| Categoría | Máx. | ref-1 | ref-2 | Nuestro | % |
|---|---|---|---|---|---|
| Personajes y expresión | 20 | 13,5 | 14 | 16,5 | 120 |
| Escenarios y profundidad | 15 | 11,5 | 13 | 11,5 | 94 |
| Animación | 20 | 14 | 12 | 14 | 108 |
| Cámara y montaje | 15 | 10 | 13 | 12 | 104 |
| Historia y gancho | 15 | 13 | 13,5 | 10,5 | **79** |
| Subtítulos | 5 | 3,5 | 4 | 3,5 | 93 |
| Audio | 10 | 7 | 7 | 8,5 | 121 |
| **Total** | 100 | 72,5 | 76,5 | 76,5 | 103 |

**No aprueba:** la voz subió el audio de 64 a 121 %, pero Historia bajó a 79 %. El revisor señaló el bloque de Noveka cortando el clímax y el segundo cliente tarde (1,8 s).

**Corregido para la vuelta 4:** `voz.py` permite quitar frases de la toma ya grabada; clientes en cuadro antes de 1 s; bloque de Noveka de 12,4 a 11 % y con Nidia sin dar abasto; porciones con cara de corte, presión y rebote; dedos delante del pan; nuca de Octavio; peatones que no tapan a Nidia.

## Vuelta 4

| Categoría | Máx. | ref-1 | ref-2 | Nuestro | % |
|---|---|---|---|---|---|
| Personajes y expresión | 20 | 12,5 | 12 | 15,5 | 127 |
| Escenarios y profundidad | 15 | 11,5 | 12,5 | 11,5 | 96 |
| Animación | 20 | 14 | 12 | 13,5 | 104 |
| Cámara y montaje | 15 | 10 | 12,5 | 12 | 107 |
| Historia y gancho | 15 | 13 | 13,5 | 10,5 | **79** |
| Subtítulos | 5 | 4 | 4 | 3,5 | 88 |
| Audio | 10 | 6,5 | 7 | 8 | 119 |
| **Total** | 100 | 71,5 | 73,5 | 74,5 | 103 |

**No aprueba y se detiene** por la regla de dos vueltas seguidas con menos de 2 puntos de mejora (76 → 76,5 → 74,5; el revisor cambia en cada vuelta y su vara también se mueve 2 o 3 puntos).

**Qué bloquea:** la estructura del guion, no el dibujo. (1) El asistente y "link en la bio" van entre el clímax y el cierre. (2) La llegada del salón no está sembrada. (3) Nunca se ve que el arriendo se pagara. En las próximas historias en modo b: la invitación va después del cierre, el giro se siembra antes y lo que estaba en juego se resuelve en pantalla.
