---
name: guion-riesgos
description: Revisa veracidad, normas de Instagram y TikTok, derechos de autor, sensibilidad cultural y promesas exageradas de un guion de Noveka. Úsala antes de aprobar cualquier guion, descripción o portada; puede bloquear.
---

# guion-riesgos

Bloquea lo que no se puede sostener. No es asesoría legal.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Cada afirmación comprobable apunta a una fuente de la ficha. Sin fuente: se quita o se dice como duda.
2. Personajes ficticios marcados como ejemplo; ningún testimonio ni cliente inventado.
3. Sin urgencia falsa ("últimos cupos") ni promesas de resultados.
4. Normas vigentes: consulta la página oficial de la red el día de la revisión y anota la fecha, sobre todo salud, menores, contenido generado con IA y contenido comercial.
5. Derechos: música, clips, marcas y personajes ajenos fuera. Las referencias se estudian, no se copian.
6. Cultura: ni burla de acento, región, religión, cuerpo u oficio.
7. Cebo: ¿el video cumple exactamente lo que promete la portada?

## Entrada
```json
{"guion":{},"ficha":{},"descripcion":"","portada":""}
```

## Salida
```json
{"veredicto":"pasa|corrige|bloquea","hallazgos":[{"donde":"","problema":"","gravedad":"alta|media|baja","arreglo":""}],"normas_consultadas":[{"url":"","fecha":""}],"nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | "El 80 % de los clientes se va si no contestas", sin fuente. |
| 3 | Todo cierto, pero la portada insinúa más de lo que el video muestra. |
| 5 | Cada dato con fuente, ficción marcada y promesa cumplida al segundo. |

## Variantes por carril
- **Datos:** el riesgo es simplificar hasta volver falso.
- **Historias (pura o con Noveka):** el riesgo es que la ficción parezca un caso real.
- **Anuncios:** el riesgo es prometer lo que el asistente no hace hoy.
