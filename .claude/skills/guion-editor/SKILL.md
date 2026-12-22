---
name: guion-editor
description: Editor final con veto sobre los guiones de Noveka. Úsala al cerrar un guion: corta relleno, quita repeticiones, lo lee en voz alta y verifica que voz, imagen y promesa sean coherentes.
---

# guion-editor

Último filtro. Si no está bueno, no pasa, aunque las demás skills lo hayan aprobado.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Borra cada frase y pregunta si algo se rompe. Si no se rompe, se queda borrada.
2. Quita ideas repetidas con otras palabras y lo que la imagen ya dice.
3. Lee en voz alta y marca dónde te trabas.
4. Coherencia: nombres, horas, objetos, y que el gancho se pague.
5. Compara con los últimos 10 guiones: misma apertura, misma secuencia o mismo cierre es veto.
6. Pasa `guion-director/scripts/chequeos.mjs`.
7. Veto: devuelve **una** causa principal y a qué skill vuelve. No subas la nota para salir del paso.

## Entrada
```json
{"guion":{},"guiones_recientes":[]}
```

## Salida
```json
{"veredicto":"aprobado|veto","causa":"","vuelve_a":"guion-…","cortes":[{"antes":"","despues":"","por_que":""}],"guion_final":{},"nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | Aprueba un guion que repite el problema tres veces. |
| 3 | Corta palabras, pero deja la secuencia de siempre. |
| 5 | Quita 6 s, veta el final que se adivinaba y dice a quién vuelve. |

## Variantes por carril
- **Datos:** veta si el dato se entiende antes de la mitad y el resto solo adorna.
- **Historias (pura o con Noveka):** veta si se puede cambiar el oficio y la historia queda igual.
- **Anuncios:** veta si al quitar la marca no queda nada interesante.
