---
name: guion-investigacion
description: Primer paso del sistema de guion de Noveka. Úsala cuando haya un tema o idea y falte saber qué es cierto, qué sorprende, qué pregunta la gente y qué ya está contado mil veces. Entrega una ficha con fuentes, no un guion.
---

# guion-investigacion

Junta material verdadero para que el guion tenga de dónde sacar sorpresa.

## Antes de empezar
Lee `tools/audiencia/aprendizajes.json` y aplica solo las filas con `estado: "regla"`; las `hipotesis` se prueban, no se imponen. De la skill anterior se reutilizan `guion-noveka/references/perfil-voz.md` y `correcciones.md` (las correcciones de Juan José mandan sobre esta skill). No inventes datos, cifras, testimonios ni urgencias.

## Cómo se hace
1. Busca el hecho central en **2 fuentes independientes** (que no se citen entre sí). Guarda enlace, medio y fecha de consulta. Con una sola fuente el hecho queda `sin_confirmar` y no entra al gancho.
2. Escribe lo que la gente cree y lo que de verdad pasa. Si no hay distancia entre las dos cosas, el tema es flojo: dilo.
3. Recoge preguntas reales (buscador, comentarios públicos, foros) con su fuente. Si no encontraste, déjalo vacío; no las inventes.
4. Lista cómo se ha contado ya (mínimo 3 formas) y márcalas como prohibidas para el gancho.
5. Anota las objeciones de alguien que no cree.

## Entrada
```json
{"tema":"","carril":"datos|historia_pura|historia_noveka|anuncio","publico":""}
```

## Salida
```json
{"hecho_central":"","fuentes":[{"medio":"","url":"","consultado":"AAAA-MM-DD","que_dice":""}],"creencia_vs_realidad":["",""],"detalles_visuales":[],"preguntas_reales":[{"texto":"","fuente":""}],"ya_contado":[],"objeciones":[],"dudas":[],"nota":0}
```

## Rúbrica (1, 3 y 5)
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | "Los delfines son muy inteligentes". Sin fuente, sin sorpresa, contado mil veces. |
| 3 | "Los delfines duermen con medio cerebro", una fuente buena, sin saber qué se puede mostrar. |
| 5 | El mismo hecho con dos fuentes que no se citan, más el detalle filmable: cierra solo el ojo del lado contrario. |

## Variantes por carril
- **Datos:** manda el hecho; dos fuentes o no sale.
- **Historias (pura o con Noveka):** se investiga el oficio: cómo se marca un reloj en un taller, qué se daña si no se recoge. El detalle real hace creíble la ficción.
- **Anuncios:** se investiga la fricción real del negocio y qué puede cumplir hoy el servicio (`docs/COMENTARIOS-CTA.md`).
