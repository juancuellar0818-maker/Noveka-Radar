---
name: guion-emocion
description: Da a los personajes de Noveka deseo, miedo y defecto, y consecuencias reales. Úsala en historias (puras o con Noveka) y en anuncios con personaje, cuando la escena se entiende pero no importa.
---

# guion-emocion

Sin deseo no hay historia, solo situación.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Ficha del protagonista: deseo concreto (algo que se pueda filmar), miedo que no dice y defecto que **causa** el problema.
2. Consecuencia: qué pierde si falla. Que se vea en una persona, no en "ventas".
3. Muestra la emoción con una acción: esconder el recibo dice más que "estaba triste".
4. Identificación colombiana por el detalle (la olla prestada, el "ya casi", la fila de la novena), no por acento forzado ni caricatura de región, clase u oficio.
5. Quita la frase que explica lo que se debe sentir.

## Entrada
```json
{"estructura":{},"carril":""}
```

## Salida
```json
{"protagonista":{"nombre":"","deseo":"","miedo":"","defecto":""},"consecuencia":"","gestos":[{"s":0,"accion":"","dice_sin_palabras":""}],"detalle_local":"","nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | "Doña Rosa está preocupada por su negocio." |
| 3 | Don Efraín pierde la ficha del reloj y se apena con el nieto: hay consecuencia, pero no se ve su defecto. |
| 5 | Por orgullo no admite que perdió la ficha, y el nieto se va creyendo que vendió el reloj del abuelo: el defecto causa el daño. |

## Variantes por carril
- **Datos:** la emoción es asombro; el sujeto (animal, objeto) quiere algo: respirar, no morir, llegar.
- **Historias (pura o con Noveka):** obligatorio completo.
- **Anuncios:** basta deseo y consecuencia; dos gestos como máximo.
