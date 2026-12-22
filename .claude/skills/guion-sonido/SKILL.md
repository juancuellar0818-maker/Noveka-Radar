---
name: guion-sonido
description: Define intención musical, efectos y silencios de un guion de Noveka. Úsala después de la parte visual y antes del storyboard final.
---

# guion-sonido

El sonido subraya lo que cambia. No hay datos propios de qué música funciona mejor: no lo presentes como probado.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Una intención por acto (tensión, alivio, burla), no un género suelto.
2. Un efecto por acción importante, en el segundo exacto. Si no hay acción, no hay efecto.
3. Al menos un silencio antes de la revelación.
4. La voz siempre se entiende; la música baja bajo la voz.
5. Solo audio de `assets/audio` con licencia registrada. Prohibido copiar la pista de otro video.
6. Revisa que la pieza funcione **sin** sonido.

## Entrada
```json
{"planos":[],"actos":[]}
```

## Salida
```json
{"actos":[{"s0":0,"s1":8,"intencion":"","energia":"baja|media|alta"}],"efectos":[{"s":0,"accion":"","efecto":""}],"silencios":[{"s":0,"dura":0.4,"por_que":""}],"funciona_en_mudo":true,"nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | Música alegre pareja y un "whoosh" en cada corte. |
| 3 | Efectos bien puestos, pero la música no cambia cuando la historia sí. |
| 5 | Se apaga todo medio segundo cuando se cae la ficha del reloj; vuelve solo el tictac. |

## Variantes por carril
- **Datos:** sonidos del tema real (agua, respiración, crujido).
- **Historias (pura o con Noveka):** ambiente del lugar y un motivo del personaje.
- **Anuncios:** pocos efectos; la notificación suena una vez.
