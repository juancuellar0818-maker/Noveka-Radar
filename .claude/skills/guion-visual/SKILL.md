---
name: guion-visual
description: Decide qué se ve en cada frase de un guion de Noveka y qué puede contarse sin palabras. Úsala antes del storyboard (C5) o cuando la imagen no corresponde a lo que se dice.
---

# guion-visual

Lo que se dice es lo que se ve. Si la imagen ya lo cuenta, la frase sobra.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Por cada frase: sujeto, acción y cambio visible. "Tarjeta con texto" no es una acción.
2. Marca `sin_palabras` donde la imagen alcanza y borra esa frase.
3. El sujeto de la frase ocupa el cuadro. En un celular no se leen chats diminutos: un mensaje por plano y grande.
4. El primer cuadro se ve claro desde 0,0 s, sin fundido.
5. Cada plano cambia algo; un escenario quieto 15 s pierde aunque la voz siga.
6. Entrega al diseñador (`diseno-datos` o la de historias); esta skill no escribe código ni elige estilo.

## Entrada
```json
{"guion":{},"carril":""}
```

## Salida
```json
{"planos":[{"s0":0,"s1":2.5,"frase":"","se_ve":"sujeto + acción + cambio","texto":"","sin_palabras":false}],"frases_borradas":[],"nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | La voz dice "la comida se enfría" y el personaje sigue quieto detrás del mostrador. |
| 3 | Se ve el objeto del que se habla, pero no le pasa nada. |
| 5 | Las cajas de bombones se ablandan al sol mientras ella sonríe sin saberlo: la imagen sabe más que el personaje. |

## Variantes por carril
- **Datos:** el tema real en pantalla al menos el 70 % del tiempo.
- **Historias (pura o con Noveka):** acción y reacción; el texto solo si aporta.
- **Anuncios:** la interfaz aparece grande, una sola vez y con el dato de ejemplo marcado.
