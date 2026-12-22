---
name: guion-cierre
description: Escribe remate, bucle y llamada a la acción de un video de Noveka según su carril. Úsala cuando el guion está armado y falta el final, o cuando el final se siente como comercial.
---

# guion-cierre

El final paga la promesa y deja una razón concreta para hacer algo.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Remate: última idea nueva, en una frase corta. No resumas.
2. Bucle: la última imagen o frase conecta con el cuadro 0.
3. Una sola llamada, según el carril (abajo). La razón va antes que la orden.
4. Pregunta para comentar: que se responda con una anécdota o una postura, no con "sí".
5. La palabra clave no tiene evidencia de atraer público: 36 de los 45 comentarios con palabra salen de una sola cuenta por red. Úsala solo en anuncios, y promete únicamente lo que cumple `docs/COMENTARIOS-CTA.md`.

## Entrada
```json
{"guion":{},"carril":""}
```

## Salida
```json
{"remate":"","bucle":"","cta":{"tipo":"seguir|comentar|compartir|bio|palabra","texto":"","razon":""},"pregunta":"","nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | "Esperamos que te haya gustado, síguenos para más." |
| 3 | Buen remate y luego un "Comenta CITA" que no viene de la historia. |
| 5 | El delfín cierra un ojo mirando a cámara: "Sí: duerme con un ojo abierto." Vuelve al primer cuadro. |

## Variantes por carril
- **Datos:** seguir o compartir. Sin marca, enlace ni palabra.
- **Historias (pura o con Noveka):** pura: pregunta de postura, sin venta. Con Noveka: una mención que resuelva algo y "link en la bio".
- **Anuncios:** "Comenta PALABRA y te decimos cómo", solo aquí.
