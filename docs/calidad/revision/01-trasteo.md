# Revisión visual: 01-trasteo (anuncio motion, E1, 17 dic)

Revisión hecha solo con imágenes: `contact.png` (un cuadro cada 0,5 s), los 6 cuadros clave (`clave-2_06`, `clave-6_76`, `clave-10_84`, `clave-14_98`, `clave-17_24`, `clave-19_9`), `plan.json`, `storyboard.md`, `metricas.json` y `ritmo.txt` de `tools/render-local/out/anuncio/e1-01-trasteo/`. No hay cuadro clave del plano 2 (reloj); para ese plano uso el contact en 4.5 s y 5.0 s.

Dato de contexto: el video dura 21,8 s, tiene 7 planos y 36 % de 3D (llaves en los planos 1 y 7). El render medido fue de 45,1 s en la RTX 4060. `ritmo.txt` marca 2,6 s quietos seguidos entre 1,5 y 4,2 s (justo en el gancho) y cuadros pobres en 5.5, 8.5, 9.5 y 17.0 s.

## 1. Puntajes

| Criterio | Puntaje | Evidencia | Por qué |
|---|---|---|---|
| Profundidad y capas | 3 | `clave-2_06`, `clave-6_76`, `clave-10_84`, `clave-17_24` | Las llaves tienen sombra suave y las tarjetas de chat se superponen con sombra, pero los planos 4 y 6 son texto sobre un fondo casi liso, sin paralaje ni primer plano. |
| Luz y color | 3 | `clave-6_76`, `clave-2_06`, `clave-17_24` | El resplandor radial naranja del plano 3 sí guía la mirada a la tarjeta de "Otra empresa"; en cambio, la luz sobre las llaves es genérica (no se ve brillo de metal) y en el plano 6 la "cinta" café borrosa queda como una mancha sucia en el centro. |
| Calidad del movimiento | 2 | contact 1.5–3.5 s, contact 4.0 s, contact 18.0–21.5 s | El gancho está quieto 2,6 s (las llaves no cambian entre 1.5 y 3.5 s), la transición whip-tilt deja un cuadro con barras verticales en 4.0 s, y el "giro-revela" del cierre apenas rota las llaves. Lo único con buen peso es la burbuja que salta de chat a chat (contact 6.5–7.5 s). |
| Tipografía y legibilidad | 3 | `clave-6_76`, `clave-19_9`, contact 5.0 s, contact 17.5 s | La pareja Space Grotesk + Instrument Serif en cursiva da jerarquía clara. Pero "sin responder · 12 min" y "Sin leer" son muy chicos y de bajo contraste, "tu precio." entra tarde y arrinconado a la izquierda, y detrás de "TRASTEO" se ve un rectángulo oscuro de la sombra (`clave-19_9`). |
| Composición y encuadre | 2 | `clave-10_84`, `clave-17_24`, `clave-6_76` | En `clave-10_84` dos tercios de la pantalla quedan vacíos con dos puntos sueltos; en `clave-17_24`, el cierre de la idea ("solo falta tu precio") es casi pantalla vacía; y la tarjeta "Tu empresa" es un cuadro vacío. La ficha (`clave-14_98`) sí está bien encuadrada. |
| Coherencia dicho/visto | 3 | `clave-2_06`, contact 11.5–13.0 s, `clave-14_98`, `clave-17_24` | Los pasos se encienden con la voz ("llega" → Paso 2, "fecha" → Paso 4) y la ficha se chulea a tiempo. Pero "nadie contesta" se ilustra con unas llaves quietas (no hay chat ni mensaje sin respuesta), los íconos de Origen y Destino son una tienda y el de Piso es una persona, y "tu precio" es solo texto. |
| Riqueza de detalle | 2 | `clave-2_06`, `clave-19_9` | Las llaves son de pocos polígonos, con caras planas y sin reflejo de metal; el llavero tiene un glifo blanco roto (parece un "7" o "Icon" mal impreso). No hay grano ni microdetalle en fondos; las tarjetas de vidrio son lo más trabajado. |
| Consistencia de marca | 3 | contact 0.0 s vs. 5.0–17.5 s, `clave-14_98` | La identidad del formato (vidrio, serif en cursiva de acento, subtítulo en píldora) es constante. Pero el plano 1 es frío azul-gris y el resto es ladrillo cálido, y la paleta no usa los azules de Liquid Glass; además `plan.json` marca el nicho como "arriendos" aunque el video es de trasteos. |
| Gancho (0–3 s) y cierre | 2 | contact 0.0–3.5 s, `clave-19_9` | El cuadro 0 tiene sujeto y titular ("Domingo, 10 p. m."), pero no hay movimiento ni conflicto visible: nada muestra a un cliente sin respuesta. El cierre sí tiene CTA claro, aunque "TRASTEO" aparece dos veces a la vez (titular y subtítulo) y el remate visual es el mismo plano del inicio con menos movimiento. |

**Promedio: 2,56 / 5.**

## 2. Las 5 mejoras de mayor impacto (orden impacto/esfuerzo)

Costos de render estimados (no medidos) sobre los 45,1 s del render base, con las referencias de la rúbrica (efecto 2D de CSS/SVG 1–5 % por plano; sombras ≈ +11 % y posproceso ≈ +12 % en planos three.js).

1. **Gancho con conflicto visible y sin quietud (plano 1, 0–4,12 s).**
   Qué hacer: a los 0,3 s entra una burbuja de chat 2D "¿Cuánto vale un trasteo?" junto a las llaves; a los 2,72 s ("contesta") aparece debajo la etiqueta "Sin leer · 10:02 p. m." con los chulos grises. Al mismo tiempo, un acercamiento lento de cámara (push-in del 8–10 %) con un barrido de luz que recorra el metal entre 1,5 y 4,1 s, para eliminar los 2,6 s quietos que marca `ritmo.txt`.
   Impacto: alto (es el cuadro que decide la retención). Esfuerzo: bajo. Costo: ≈ +2 % del render total (≈ +1 s), estimado.

2. **Payoff "solo falta tu precio" con imagen propia (plano 6, 16,48–18,0 s).**
   Qué hacer: quitar la cinta café borrosa y continuar la ficha del plano 5: aparece una quinta fila "Precio" con el campo vacío, un cursor que parpadea y un resplandor de acento en el campo; "tu precio." en serif tamaño L centrado sobre la fila, entrando en 16,9 s ("falta") y no en 17,5 s.
   Impacto: alto (hoy es el cuadro más pobre, `clave-17_24`, y es la promesa del video). Esfuerzo: bajo. Costo: ≈ +1 %, estimado.

3. **Limpieza de artefactos y textos chicos (planos 1–3 y 7).**
   Qué hacer: corregir el cuadro con barras verticales del whip-tilt (4,0 s), la banda negra de la máscara en 18,0 s y el rectángulo de sombra detrás de "TRASTEO" (19,9 s); durante el CTA esconder la píldora de subtítulo o dejarla en "y te decimos cómo" para no repetir TRASTEO; subir "sin responder · 12 min" y "Sin leer" a por lo menos 36 px con contraste AA; separar el texto "7:30 a. m." de la aguja del reloj (contact 4.5–5.0 s).
   Impacto: medio. Esfuerzo: bajo. Costo: ≈ 0 %.

4. **Recomponer el diagrama de pasos (plano 4, 8,2–13,48 s).**
   Qué hacer: mostrar el Paso 1 desde los 8,3 s (hoy 8,5 s es pantalla vacía), escalar la lista 1,3× y centrarla en vertical, y ocupar el lado derecho con una ilustración 2D que crezca con la voz: un pin de origen y otro de destino unidos por una ruta punteada que se dibuja en "llega" (11,36 s), un edificio con el piso cuatro resaltado en "piso" (12,08 s) y la hoja de calendario en "fecha" (12,72 s). Cambiar los íconos: casa (Origen), bandera o pin (Destino), edificio con escalera (Piso).
   Impacto: alto (es el plano más largo, 5,3 s). Esfuerzo: medio. Costo: ≈ +2 % (≈ +1 s), estimado.

5. **Llaves 3D con material creíble y giro real (planos 1 y 7).**
   Qué hacer: biselar la llave y el llavero, material metálico PBR con mapa de entorno para que el barrido de luz se refleje, sombra de contacto sobre la superficie, reemplazar el glifo roto del llavero por una casita grabada en relieve; en el cierre, que el giro sea de verdad (30–45° visibles entre 18,0 y 19,3 s) y se detenga con un pequeño rebote cuando entra "TRASTEO" (19,28 s).
   Impacto: medio. Esfuerzo: medio. Costo: ≈ +5–6 % (sombras + entorno en 7,9 s de 3D), estimado.

## 3. Se queda simple a propósito

- **La ficha "Todo anotado" (plano 5).** Es el plano mejor resuelto (`clave-14_98`): una sola tarjeta de vidrio, chulos que entran con la voz y la etiqueta "Datos de ejemplo" que cumple la regla de honestidad. Meterle 3D o más capas solo competiría con la lectura. El único ajuste es sacar la cinta café que la cruza.
- **Los subtítulos en píldora con palabra resaltada.** Son legibles, están en zona segura (y ≈ 1380–1470) y son la constante del formato; no hay que decorarlos.
- **El fondo de los planos 2D.** Fondos oscuros y casi lisos son correctos para un anuncio de 22 s; la mejora va en el sujeto y la composición, no en llenar el fondo de partículas.
- **No agregar más 3D.** El 36 % actual ya está en el rango del estándar Anuncio Pro v1 (33–36 %). Ningún otro plano pide volumen, rotación ni revelación en profundidad.

## 4. Tabla por plano

| Plano | Segundos | Decisión | Técnica | Costo de render (estimado) | Prioridad |
|---|---|---|---|---|---|
| 1 · llaves de noche (gancho) | 0,00–4,12 | 3D (se mantiene) | Push-in de cámara + barrido de luz sobre metal PBR; burbuja 2D "¿Cuánto vale un trasteo?" y "Sin leer" encima. Si se rehace el modelo, considerar una caja de trasteo como protagonista, que es el tema real; las llaves son más de arriendos. | +3 % | 1 |
| 2 · reloj 10:04 → 7:30 | 4,12–5,32 | 2D mejorado | Aguja que corre rápido con desenfoque de movimiento, degradado de noche a amanecer en el fondo, texto separado de la aguja y "Sin leer" a 36 px. | +1 % | 3 |
| 3 · dos chats | 5,32–8,20 | 2D mejorado | Llenar "Tu empresa" con la burbuja sin leer y chulos grises, paralaje leve entre las dos tarjetas, sombra de contacto, resplandor que pasa de una tarjeta a la otra cuando "Otra empresa" responde. | +2 % | 3 |
| 4 · diagrama de pasos | 8,20–13,48 | 2D mejorado | Recomposición centrada, íconos correctos, ruta origen–destino que se dibuja, edificio con piso resaltado; nada de pantalla vacía en 8,5 s. | +2 % | 2 |
| 5 · ficha "Todo anotado" | 13,48–16,48 | Dejar igual | Solo quitar la cinta borrosa que cruza la tarjeta y diferenciar los dos barrios ("Barrio A", "Barrio B" de ejemplo). | 0 % | 4 |
| 6 · "solo falta tu precio" | 16,48–18,00 | 2D mejorado | Continuación de la ficha con fila "Precio" vacía, cursor y resplandor de acento; "tu precio." en serif L centrado. | +1 % | 1 |
| 7 · cierre llaves + CTA | 18,00–21,80 | 3D (se mantiene) | Giro real con rebote al entrar TRASTEO, metal con reflejo, sombra de contacto; quitar el rectángulo detrás de TRASTEO y no repetir la palabra en el subtítulo. | +4 % | 2 |

Regla del 3D aplicada: solo los planos 1 y 7 son 3D, con un único objeto protagonista. Se justifica si la luz interactúa de verdad con el metal y hay rotación visible; hoy ninguna de las dos cosas se nota. Si no se va a mejorar el material, mejor dejarlos como 2D con paralaje, que hoy dan casi el mismo resultado.

## 5. Tope de render extra

**+15 % sobre el render base (de 45,1 s a ≈ 52 s, ≈ 2,4 s de render por segundo de video), estimado.** Las cinco mejoras suman ≈ +10–13 %; el margen restante cubre ajustes. Si el tope se pasa, lo primero que sale es el entorno PBR de la mejora 5, porque las mejoras 1, 2 y 3 dan casi todo el impacto por menos del 3 %.
