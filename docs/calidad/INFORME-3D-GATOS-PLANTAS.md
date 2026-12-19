# Informe: gato y plantas en 3D (meta 4,0 en revisión ciega con Opus)

Rama `mejoras/calidad-visual-audio`. No se fusionó a main. Briefs en borrador. Sin APIs ni créditos de pago. El trasteo (anuncio) no se tocó en este paso.

## Resultado en una línea

- **Plantas (hojas-verdes):** cumple la meta en las dos pasadas de la vuelta 4: **4,06 y 4,00**. Profundidad y detalle en 4, ningún criterio por debajo de 3,5.
- **Gato (gatos-vision):** queda a un pelo: **3,94 y 4,00** (media de las dos 3,97). Profundidad y detalle en 4 en ambas. El único criterio que lo frena es movimiento (3,5), por el salto de cámara del segundo 13.

## ¿El video de plantas ya existía?

Sí. Existía en la rama como `hojas-verdes`, en 2D. Se rehízo desde cero en 3D con three.js. La versión 2D quedó respaldada fuera del repo, en `out/calidad/v3/hojas-verdes-2d.tsx.bak`. El dato se mantuvo con sus 2 fuentes por estructura: la clorofila absorbe sobre todo luz azul y roja y refleja la verde. Se muestra con hoja, célula, cloroplasto, tilacoides, clorofila y espectro con valores reales en nm.

## Voz

Los dos van **sin voz**, con subtítulos grandes palabra por palabra y palabra ancla. No usé TTS de pago y no instalé ningún TTS local en este paso.

## Rúbrica por vuelta (revisión ciega, 2 pasadas, videos mezclados sin etiqueta)

| Video | Vuelta 1 | Vuelta 2 | Vuelta 3 | Vuelta 4 |
|---|---|---|---|---|
| Gato antes (2D) | 2,78 / 2,17 | 2,67 / 2,56 | 2,61 / 2,22 | 2,61 / 2,83 |
| Gato 3D | 3,61 / 3,39 | 3,94 / 3,78 | 3,83 / 3,61 | **3,94 / 4,00** |
| Plantas antes (2D) | 2,78 / 2,56 | 2,94 / 2,72 | 2,83 / 2,44 | 2,83 / 2,89 |
| Plantas 3D | 3,78 / 3,67 | 3,89 / 3,83 | 3,94 / 3,61 | **4,06 / 4,00** |

El detalle de cada vuelta, con puntajes por criterio y evidencia citada por cuadro, está en `docs/calidad/revision-v3/ronda1.json` a `ronda4.json`. En la vuelta 3 y la 4 también se mezcló la vuelta anterior como control. Ningún criterio difirió más de 1 punto entre pasadas, así que no hizo falta reconciliar.

### Vuelta 4 por criterio

| Criterio | Gato p1 | Gato p2 | Plantas p1 | Plantas p2 |
|---|---|---|---|---|
| Profundidad | 4 | 4 | 4 | 4 |
| Luz y color | 4 | 4 | 4 | 4 |
| Movimiento | 3,5 | 3,5 | 4 | 3,5 |
| Tipografía | 4 | 4 | 4 | 4 |
| Composición | 4 | 4 | 4 | 4 |
| Coherencia | 4 | 4 | 4,5 | 4,5 |
| Detalle | 4 | 4 | 4 | 4 |
| Marca | 4 | 4 | 4 | 4 |
| Gancho y cierre | 4 | 4,5 | 4 | 4 |

Evidencia clave de la vuelta 4, en palabras de los revisores:
- **Gato:**
  - título completo con "sin luz" en naranja desde el cuadro 0 (clave-0_0);
  - pelaje con microfibra y luz de ventana con borde (clave-0_0);
  - "conos" legible (hoja 14 s);
  - salto fuerte en el segundo 13 (paso de retina a bastones);
  - final casi quieto;
  - bastones algo plásticos.
- **Plantas:**
  - título legible en el cuadro 0;
  - ojo con iris y párpado que recibe la luz verde (hoja 20 a 24 s);
  - esferas tipo PBR y células translúcidas con microdetalle;
  - gancho de 0 a 2 s algo lento;
  - poco movimiento entre 20 y 25 s.

## Qué cambió en cada vuelta

1. **Vuelta 1:** los dos videos en 3D desde cero, con:
   - ojo de gato con córnea, pupila vertical que se dilata, iris, cristalino, retina con bastones y conos, y tapetum metálico;
   - hoja con nervaduras y translucidez, células, cloroplastos con grana y clorofila, y espectro en nm;
   - subtítulos con palabra ancla, píldora Liquid Glass, grano, viñeta y mezcla v2.
2. **Vuelta 2:**
   - campo instanciado de bastones y conos en la retina, con materiales de rugosidad y relieve;
   - capa de lípidos en la membrana del tilacoide;
   - más grano y partículas;
   - cámara del gato con giro y distancia separados para quitar los saltos.
3. **Vuelta 3:** etiquetas ancladas a estructuras visibles, el remate del gato sin reposo y la cámara del rayo verde más suave.
4. **Vuelta 4:**
   - tapetum como espejo metálico tornasolado;
   - etiquetas que entran más rápido;
   - chips de marca y de serie opacos;
   - título del gancho completo desde el cuadro 0;
   - ancla siempre resaltada;
   - ojo humano con párpados;
   - capa de partículas en primer plano dentro del cloroplasto;
   - menos desenfoque en el zoom a la pupila.

## QA automático (vuelta 4)

| Prueba | Gato | Plantas |
|---|---|---|
| Cuadros vacíos | 0 | 0 |
| Planos quietos > 1,2 s | 0 | 0 |
| Subtítulos en zona segura | sí | sí |
| Cuadro 0 con sujeto, movimiento y texto | sí | sí |
| Etiquetas dentro de su estructura | 15/15 | 31/31 |
| Similitud con los últimos 10 videos | 7 | 0 |
| Detector de saltos | 20 cuadros marcados | 0 |
| `listo` | no (por los saltos) | sí |

Los 20 cuadros marcados en el gato están entre 13,4 y 14,1 s. Es el viaje rápido de la cámara a través del campo de bastones. El cambio por cuadro (14,1 a 14,6) apenas pasa el umbral de 14 y sube y baja como una campana, sin un corte único. Es movimiento rápido sobre una textura muy fina, no un salto de montaje. Aun así, los dos revisores lo notaron, y es lo que deja el movimiento en 3,5.

## Audio (vuelta 4)

| Medida | Gato | Plantas |
|---|---|---|
| Música | `musica/curioso/envision` | `musica/curioso/derp-nugget` |
| Volumen | −14 LUFS | −14 LUFS |
| Pico | −1,4 dBTP | −1,3 dBTP |
| Efectos | 7 | 4 |
| Cortes en el pulso (librosa, ±70 ms, el que usa el pipeline) | 100 % | 100 % |
| Cortes en el pulso (rejilla del manifiesto, `audio.json`) | 0 % (desfase mediano 233 ms) | 50 % |

Las dos mediciones de pulso no coinciden. El pipeline ajusta los cortes al pulso que detecta librosa en la pista (99,4 y 107,7 BPM). En cambio, `audio.json` mide contra el BPM nominal del manifiesto (99 y 100). Para plantas, 107,7 contra 100 no es la misma rejilla. Para el gato, el BPM coincide, pero la fase no: la rejilla nominal arranca en 0 y el primer golpe real de la pista no. Lo dejo anotado sin maquillar. El arreglo sería que `medir-audio` use los pulsos detectados.

El uso de cada pista queda registrado en `assets/audio/uso.json`. Ninguna pista se repite en dos videos seguidos: andreas-theme se descartó para plantas porque la había usado el gato v2.

## Tiempos de render (solo render de Remotion, por video)

| Pasada | Gato | Plantas |
|---|---|---|
| Iteraciones de trabajo (r1 a r6) | 86 a 141 s | 55 a 72 s |
| Final vuelta 1 | 137 s | 52 s |
| Final vuelta 2 | 135 s | 57 s |
| Final vuelta 3 | 134 s | 81 s |
| Final vuelta 4 | 143 s (7 min con mezcla y QA) | 62 s (4 min con mezcla y QA) |

Ninguna vuelta se acercó a las 2 horas.

## Veracidad

- Cada estructura dibujada está en la ficha visual con 2 fuentes. Fichas: `out/calidad/v3/entrega/*/ficha-visual.md`, generadas desde `storyboards/datos/*.json`.
- El brillo de los ojos del gato es luz reflejada por el tapetum, no luz propia. Así lo dicen el guion y el sello MITO.
- La proporción de conos en la retina es ilustrativa (1/6 en el parche y 1/14 en el campo), y así está marcada en la ficha.
- El storyboard con la columna "parte real del tema" está en `out/calidad/v3/entrega/*/storyboard.md`.

## Entregables (en tu PC, fuera de git porque pesan)

Carpeta `tools/render-local/out/calidad/v3/entrega/`:
- `gatos-vision/` y `hojas-verdes/`:
  - MP4 a 1080×1920 y copia liviana para el celular;
  - contact sheet;
  - `clave/` con 8 cuadros a tamaño completo y 8 a tamaño de celular;
  - ficha visual, storyboard, QA, etiquetas, métricas y audio.
- `gatos-antes-despues.png`: antes, versión 5.2 y ahora, en 7 momentos.
- `hojas-antes-despues.png`: antes y ahora, en 7 momentos.

## Lo que no se logró

1. **El gato no llega a 4,0 en las dos pasadas** (3,94 y 4,00). Para cerrarlo haría falta:
   - partir el viaje retina→bastones (13 a 14 s) en dos planos con un corte motivado, o hacerlo más lento con menos densidad de bastones;
   - mantener la cámara viva en el último segundo;
   - dar a los bastones un material más orgánico, con subsuperficie.
2. **El detector de saltos sigue marcando el gato**, así que su `listo` queda en falso aunque el resto del QA pasa.
3. **Las dos mediciones de cortes en el pulso no coinciden** (ver Audio).
4. **No hay voz.** Si quieres voz, habría que probar un TTS local gratuito (por ejemplo Piper en español) y decidir si suena natural.

STOP: no se aplicó nada al resto del catálogo. Espero tu revisión.
