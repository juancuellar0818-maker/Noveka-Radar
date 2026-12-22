---
name: guion-retencion
description: Revisa un guion de Noveka segundo a segundo para que haya razón de seguir. Úsala después de la estructura para poner preguntas abiertas, pagos y cambios de ritmo, y para señalar dónde se iría la gente.
---

# guion-retencion

Convierte la estructura en una línea de tiempo con motivos para no deslizar.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Lista cada pregunta abierta con el segundo en que nace y en que se paga. Máximo 2 abiertas a la vez; ninguna queda sin pagar.
2. Pon una microrrecompensa cada 3 a 6 s: dato, risa, cambio de situación o revelación. Un zoom, un corte o un sonido sin contenido **no** cuenta.
3. Marca las zonas de riesgo: segundos 1 a 3, cada explicación de más de 4 s, el momento en que entra la marca y el cierre.
4. Pasa `guion-director/scripts/chequeos.mjs`: detecta por código huecos sin novedad, exceso de palabras y duración.
5. Ojo: las curvas de Noveka caen fuerte hasta el segundo 3 y luego suave. La entrada del asistente no aceleró la fuga, pero llega cuando queda el 15 %. Si la marca importa, su idea debe verse antes.

## Entrada
```json
{"estructura":{},"gancho":{}}
```

## Salida
```json
{"preguntas":[{"texto":"","abre_s":0,"paga_s":0}],"recompensas":[{"s":0,"tipo":"dato|risa|giro|emocion|accion","que":""}],"riesgos":[{"s0":0,"s1":3,"por_que":"","arreglo":""}],"nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | Todo se entiende en el segundo 2 y el resto confirma. |
| 3 | Hay una pregunta buena, pero pasan 8 s sin nada nuevo. |
| 5 | Cada ventana de 3 s trae algo que la anterior no tenía y la pregunta grande se paga casi al final. |

## Variantes por carril
- **Datos:** cada respuesta abre otra pregunta.
- **Historias (pura o con Noveka):** lo que sostiene es "¿qué va a hacer?", no el misterio.
- **Anuncios:** la demostración ocurre en vivo, no se cuenta.
