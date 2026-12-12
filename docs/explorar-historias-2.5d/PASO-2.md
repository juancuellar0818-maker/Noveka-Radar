# Paso 2 · Cámara que cuenta la historia

## Tiempos de render (RTX 4060, `angle`, 4 pestañas)

- **Por cuadro, con todo** (set completo, personajes, sombras, humo, partículas, profundidad de campo, bloom, grano y subtítulos): **0,063 s por cuadro** de reloj. Cada pestaña tarda unos 0,25 s por cuadro y corren 4 a la vez.
- **Demo de 45 s (1.349 cuadros): 86 s de render**, más unos 15 s de empaquetado. VRAM máxima de toda la GPU: 5,3 GB de 8 GB (con unos 2,6 GB que ya usa Windows).
- **Costo de cada efecto** (90 cuadros del horno con humo, `node historia25d.mjs tiempos`): sombras +10 %, postproceso +12 %, humo +5 %, partículas +3 %. Ninguno dispara el tiempo.

## Storyboard

Archivo: `tools/render-local/storyboards/historia25d/panaderia-yolanda.json` (10 beats, 100 palabras, 45 s a 2,5 palabras/s). La tabla con miniaturas reales está en `paso2/storyboard.jpg`. Tiene una fila por beat con frase, tiempos, zona, qué se ve y por qué, cámara, expresión, luz y transición.

| Beat | Frase | Zona | Cámara | Transición hacia el siguiente |
| :-- | :-- | :-- | :-- | :-- |
| b1 | Cinco de la mañana. Yolanda ya huele a pandebono. | calle → entrada | Dolly de entrada desde la acera, con rack focus del letrero a Yolanda | Paso por la puerta (sin corte) |
| b2 | Pero el celular no para: audios, pedidos, «¿me guarda seis?» | mostrador | Truck lateral siguiéndola mientras camina con el celular | Continua |
| b3 | Contesta uno, anota otro en una servilleta… | mostrador | Plano detalle de la servilleta y las manos, cámara en mano sutil | Whip pan al horno |
| b4 | …y al abrir el horno, la bandeja salió negra. | horno | Push-in con cámara en mano (estrés), humo | Pase por el humo (llega la noche) |
| b5 | De noche encontró la servilleta: los pandebonos de doña Marta, para el cumple de la nieta. | mostrador | Grúa que baja del techo y revela | Continua |
| b6 | Le quedó mal a la vecina de toda la vida. | mostrador | Push-in lento (punto más bajo) | Match cut: servilleta → celular de Brayan |
| b7 | Brayan le mostró un asistente de Noveka que contesta el WhatsApp y anota cada pedido. | mostrador | Rack focus del celular de Brayan a la cara de Yolanda | Continua |
| b8 | Ella vuelve a lo suyo: hornear. | mostrador | Órbita corta (3/4 → frente → 3/4) | Corte por forma: masa → pan dorado |
| b9 | Al otro día, la caja de doña Marta fue la primera en salir. | calle → vitrina → mostrador | Dolly zoom desde la calle, atravesando la vitrina de la fachada | Continua |
| b10 | Sí, así lo armaron. Link en la bio. | mostrador | Push-in; ella gira a mirar a cámara (cuarta pared) | Final |

El guion es un borrador para probar la cámara. En el Paso 4 lo revisa la skill de guion de historias.

## Reporte automático (`paso2/reporte.json`)

- Zonas: 5 (calle, entrada, mostrador, vitrina, horno). Ángulos distintos: 19.
- Cámara en movimiento: 82,9 % del tiempo. Plano quieto más largo: 2,2 s (regla: máximo 4 s). La hoja de contactos no encontró planos quietos de más de 1,2 s ni cuadros pobres.
- Coherencia por beat: 10 de 10. Cuando la frase nombra horno, bandeja, servilleta, caja, vitrina, calle o puerta, la zona del beat debe mostrarlo.
- Transiciones: puerta, barrido, humo y 2 match cuts. Ningún fundido.
- Cambios de vista del personaje: 9, en el corte o en el movimiento (por ejemplo, la órbita del b8 pasa por 3/4 → frente → 3/4). Ningún personaje de espalda dentro del cuadro.

## Cómo funciona (código en `tools/render-local/src/historia25d/`)

- `storyboard.ts`: los tiempos salen de la frase. Cada palabra dura según su largo, a 2,5 palabras/s. La cámara se calcula con u = 0..1 sobre la duración exacta del beat, con la curva de Noveka `cubic-bezier(0.16, 1, 0.3, 1)` o entra-sale, así que no hay bucles. Movimientos disponibles: dolly, truck, push-in, grúa, rack focus, dolly zoom (la distancia compensa el fov para que el sujeto no cambie de tamaño), órbita, detalle y cámara en mano (suma de senos, determinista). El whip pan gira 75° en 0,22 s a cada lado del corte, con desenfoque. El color script mezcla saturación y calidez de beat a beat en 0,6 s. Las expresiones y poses cambian en la palabra exacta.
- `Historia25D.tsx`: compone el cuadro con los subtítulos palabra por palabra (versión básica; el acabado va en el Paso 5) y el pase por humo.
- `reporte.ts`: hace los chequeos de arriba.
- `StoryboardTabla.tsx`: arma la tabla con miniaturas a 1/3 y 2/3 de cada beat.

Comandos (en `tools/render-local`):
```powershell
node historia25d.mjs storyboard storyboards/historia25d/panaderia-yolanda.json
node historia25d.mjs video storyboards/historia25d/panaderia-yolanda.json
```

## Arreglos hechos en este paso

- **Escala de personajes:** con 1,9 m la cabeza medía 0,69 m y en vertical llenaba el cuadro. Ahora miden 1,6 m, y el mostrador (0,78 m) y la vitrina (0,88 m) bajaron para que la cara quede encima.
- **Manchas blancas en la madera:** el brillo/contraste iba antes del grano y dejaba valores negativos. Ahora va al final.
- **Humo del horno visible:** mezcla normal (no aditiva), más denso.
- **Vidrio de la fachada** más transparente: lavaba el inicio del dolly zoom.

## Pendiente para el Paso 3 (personajes)

Vistas 3/4 y perfil de verdad (torso, brazos, pies, pelo y gorra giran), los dos brazos visibles en "manos en la cabeza", luz del celular como tinte suave y la bandeja quemada en sus manos en el b4 (hoy casi no se ve).
