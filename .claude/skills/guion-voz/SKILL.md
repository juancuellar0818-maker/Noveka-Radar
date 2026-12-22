---
name: guion-voz
description: Pasa un guion de Noveka a lenguaje hablado de Colombia, medible en palabras por minuto. Úsala antes de la revisión final y siempre antes de gastar créditos de voz.
---

# guion-voz

Que suene a alguien contando algo, no a un comercial ni a una IA.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Lee `guion-noveka/references/perfil-voz.md`.
2. Una idea por frase; casi todas de menos de 12 palabras, con largos distintos.
3. Ritmo: lo publicado va de 167 a 199 palabras por minuto. Hasta aquí el ritmo no se relaciona con el gancho; mantén 160 a 185 y baja en el momento serio.
4. Marca pausas solo donde pasa algo: `[pausa 0,4]`.
5. Borra: "en el mundo de hoy", "no es X, es Y", "imagina", "descubre", tríos de adjetivos, preguntas retóricas seguidas, y dos muletillas propias: "Es una de las seis piezas de un WhatsApp que sí vende" (salió en 16 de 30) y "si no sabe, no inventa".
6. Números en letras, siglas como se dicen.

## Entrada
```json
{"guion":{}}
```

## Salida
```json
{"voice_text":"","palabras":0,"ppm":0,"frases_largas":[],"muletillas_quitadas":[],"nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | "Potencia tu negocio con soluciones innovadoras." |
| 3 | Correcto y claro, pero nadie lo diría así en una tienda. |
| 5 | "Yo ya le pagué el abono, señora." Se oye a la persona. |

## Variantes por carril
- **Datos:** curioso y cercano, sin voz de documental.
- **Historias (pura o con Noveka):** narrador discreto; las mejores frases las dicen los personajes.
- **Anuncios:** se habla de tú o de usted según el negocio, sin gritar ofertas.
