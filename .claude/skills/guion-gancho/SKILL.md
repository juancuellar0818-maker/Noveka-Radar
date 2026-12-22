---
name: guion-gancho
description: Escribe y puntúa los primeros 1,5 segundos de un video de Noveka (frase, imagen y texto en pantalla). Úsala para sacar 10 variantes de gancho de una idea ya investigada o para arreglar un gancho que el panel o el agente-tdah rechazó.
---

# guion-gancho

En los 30 videos medidos queda el 75 % a 1 s y el 46 % a 3 s: aquí se pierde más gente que en todo el resto. Las dos redes coinciden en qué gancho aguanta, así que es lo que mejor se puede medir y mejorar.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Escribe **10 variantes**, 2 por palanca: curiosidad, contradicción, dilema, identificación y sorpresa visual.
2. Cada una son tres cosas a la vez: `frase` (se entiende en 1,5 s, unas 5 palabras), `imagen` (qué pasa en el cuadro 0, ya en acción) y `texto` (máximo 5 palabras, **no** repite la frase).
3. Prueba muda: tapa la voz. Si imagen y texto no plantean el problema, se rehace (el panel supone que buena parte va sin sonido).
4. Prueba de promesa: escribe en qué segundo se paga. Si el video no la paga, se borra.
5. Descarta: cuadro casi negro o fundido de entrada, decir la hora antes del conflicto, saludo, logo, "¿sabías que…?", y cualquier apertura parecida a las 5 últimas publicadas.

## Entrada
```json
{"ficha":{},"carril":"","aperturas_recientes":[]}
```

## Salida
```json
{"variantes":[{"id":"g1","palanca":"curiosidad","frase":"","imagen":"","texto":"","se_paga_en_s":0,"nota":0}],"elegidas":["g1","g4","g7"],"por_que":""}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | "Sábado, siete de la noche. Alguien escribe…" sobre pantalla casi negra. Quedó 31 % a 3 s, el más bajo de los videos de marca. |
| 3 | "Tres de la tarde, y la silla está vacía", con la doctora quieta. Hay problema, pero nada pasa en el cuadro (43 %). |
| 5 | "¿Ya está mi moto? Mensaje número catorce del día": alguien reclama, hay una escalada en una frase (55 % en TikTok y solo 29 % de salto en Instagram). |

## Variantes por carril
- **Datos:** pregunta con contradicción visible en la imagen, nunca "dato curioso:".
- **Historias (pura o con Noveka):** arranca en medio de la acción, con la voz de un personaje o un objeto a punto de fallar.
- **Anuncios:** un pedido concreto del cliente que ya está saliendo mal; el producto no aparece.
