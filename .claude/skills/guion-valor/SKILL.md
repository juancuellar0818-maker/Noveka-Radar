---
name: guion-valor
description: Define qué se lleva el espectador de un video de Noveka y por qué lo guardaría o se lo mandaría a alguien. Úsala cuando un guion entretiene pero no deja nada, o cuando el panel dice "¿y a mí qué?".
---

# guion-valor

Responde una pregunta: si alguien lo ve completo, ¿qué tiene que antes no tenía?

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Elige **una** ganancia: aprende, se ríe, se emociona o puede aplicar algo hoy.
2. Escribe el momento "ajá" en una frase y su segundo.
3. Completa: "Se lo mandaría a ___ porque ___". Una persona concreta, no "a sus amigos". Si no sale, no hay motivo para compartir.
4. Novedad: di qué parte no estaba en `ya_contado`.
5. No prometas ganancia que el video no da.

## Entrada
```json
{"ficha":{},"estructura":{}}
```

## Salida
```json
{"ganancia":"aprende|rie|emociona|aplica","aja":{"s":0,"frase":""},"se_lo_manda_a":{"quien":"","por_que":""},"motivo_guardar":"","novedad":"","nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | "Automatizar ayuda a tu negocio." |
| 3 | Aprende algo cierto pero que ya sospechaba; no sabría a quién mandarlo. |
| 5 | "Se lo mando a mi hermano, que duerme con un ojo abierto como el delfín": dato nuevo con destinatario. |

## Variantes por carril
- **Datos:** el ajá es el dato y se puede repetir en una frase en la mesa.
- **Historias (pura o con Noveka):** la ganancia es reconocerse o conmoverse, no una moraleja.
- **Anuncios:** el espectador puede usar la idea aunque nunca compre.
