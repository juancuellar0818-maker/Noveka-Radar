---
name: panel-100
description: Panel simulado de 100 espectadores colombianos comunes (perfiles fijos) para encontrar objeciones a temas, ganchos, guiones, storyboards o videos de Noveka. Úsala en las compuertas C1 a C6 o para comparar dos versiones. Evalúa en lotes de 10 con Haiku y agrega por código. Sus cifras son simuladas; revisa la calibración antes de citarlas.
---

# panel-100

**Qué es y qué no es.** Es un modelo imitando personas, no público real. Los 100 perfiles de `personas.json` son **supuestos**: Zernio no entrega edad, ciudad ni género. Lee `tools/audiencia/calibracion.json` antes de usarlo; si dice `sirve_para_numeros: false`, solo sirve como lista de objeciones.

## Uso
1. Escribe la ronda (formato en la cabecera de `scripts/preparar.mjs`), con una pieza mala en `control`. Sin métricas, autor ni versión: el script lo rechaza.
2. `node scripts/preparar.mjs ronda.json --n 30` (o 100). Da un archivo por lote; los ya evaluados no se repiten.
3. Lanza un subagente por lote, tipo `panel-lote` (modelo Haiku, contexto limpio). Si ese tipo no está cargado, usa `general-purpose` con `model: haiku` y el texto de `.claude/agents/panel-lote.md`. Dale solo la ruta del lote. Nunca le cuentes qué versión prefieres.
4. `node scripts/agregar.mjs <carpeta>`: retención por segundo, métricas sobre 100, segmentos, motivos, desacuerdos y objeciones. El código suma probabilidades, no síes y noes.
5. Si sale RONDA DESCARTADA, no uses nada de ella.

## Reglas
- Dos versiones: las dos van en la misma ronda, con los mismos perfiles; el orden ya se mezcla por lote.
- Reacción de 40 o más sin segundo citado se anula.
- "Posibles clientes" solo se mide con perfiles que tienen negocio y solo si `carril` es `marca`.
- `personas.json` no se regenera ni se retoca para que suba una nota. Si llegan datos reales de audiencia, se crea la versión 2 y se marca qué dejó de ser supuesto.
- Reporta primero las objeciones más duras y después lo bueno.
- Costo medido: un lote de 10 perfiles con 11 videos en imagen gasta unos 135.000 tokens de Haiku; con solo texto es bastante menos.
