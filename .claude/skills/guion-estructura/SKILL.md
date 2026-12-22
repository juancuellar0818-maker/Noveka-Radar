---
name: guion-estructura
description: Ordena un guion de Noveka en arco, conflicto, escalada y giro con duración justificada. Úsala cuando ya hay gancho elegido y hay que decidir qué pasa, en qué orden y cuántos segundos vale la pieza.
---

# guion-estructura

Decide qué pasa y cuánto dura. 29 de los 30 videos de marca cuentan la misma secuencia (llega un mensaje, no contestas, el cliente se va, un asistente lo arregla): repetirla otra vez cuenta como fallo.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Escribe el conflicto en una línea: **quién quiere qué y qué se lo impide**. Uno solo.
2. Encadena los tiempos con "pero" o "por eso". Si solo cabe "y entonces", sobra.
3. Escala: cada tiempo empeora o cambia lo que sabíamos.
4. Pon un giro que el espectador no adelante. Prueba: con el gancho leído, ¿alguien adivina el final? Si sí, cámbialo.
5. Da a cada tiempo un `gana_su_lugar`: qué se pierde si lo borras. Si no se pierde nada, bórralo. La duración sale de ahí, no al revés; solo el 6 % termina un video de ~32 s y el 10 % uno de ~21 s.

## Entrada
```json
{"ficha":{},"gancho":{},"carril":"","guiones_recientes":[]}
```

## Salida
```json
{"conflicto":"","actos":[{"s0":0,"s1":3,"que_pasa":"","enlace":"pero|por eso","gana_su_lugar":""}],"giro":{"s":0,"que":"","por_que_no_se_adivina":""},"duracion_s":0,"parecido_a":[],"nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | Lista de ventajas sin que nadie quiera nada. |
| 3 | Problema y solución claros, pero el final se adivina desde el segundo 2 (la secuencia de siempre). |
| 5 | Un deseo, un obstáculo que empeora por culpa del propio personaje y un giro que cambia el sentido del comienzo. |

## Variantes por carril
- **Datos:** pregunta, primera respuesta que no alcanza, explicación, consecuencia rara. 20 a 45 s.
- **Historias (pura o con Noveka):** deseo, decisión equivocada, costo, giro, imagen final. En la pura no aparece ninguna marca.
- **Anuncios:** una sola fricción y una sola demostración. 15 a 25 s.
