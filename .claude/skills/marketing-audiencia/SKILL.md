---
name: marketing-audiencia
description: Estratega de marketing de Noveka basado en sus métricas reales. Úsala para decidir objetivo, público, temas, series, calendario, portada, descripción, hashtags, comentario fijado, respuestas y experimentos de Instagram y TikTok, o para leer el informe semanal. Es la versión nueva de marketing-noveka y entrega briefs en borrador para guion-director.
---

# marketing-audiencia

Reutiliza de `marketing-noveka` los nichos, el calendario y las referencias de datos curiosos. Donde se contradigan, manda `tools/audiencia/aprendizajes.json`: por ejemplo, "todo video lleva palabra de CTA" quedó retirada.

## Por cada pieza decide
1. **Un objetivo:** alcance, seguidores, conversación o clientes. Una métrica principal y nada más.
2. **Carril:** DATOS e HISTORIA PURA (entretenimiento, sin venta) o HISTORIA CON NOVEKA y ANUNCIO (marca). No se juzgan con la misma métrica.
3. **Público por segmento:** quién es, dónde y cuándo lo ve, qué problema o deseo tiene hoy. Sin datos demográficos todo segmento va marcado "supuesto".
4. **Etapa:** descubre, sigue, confía, pregunta. No le pidas al que descubre lo que haría el que confía.
5. **Fecha colombiana** solo si cambia la historia. Verifica la fecha en la web.
6. **Qué funciona en cuentas parecidas:** mínimo 3 ejemplos con enlace, fecha y qué se observa. Se aprende el mecanismo, no se copia. Sin fuente no se afirma.
7. **Serie o pilar:** qué hace que alguien espere el próximo.
8. **Hora:** hoy ninguna está probada. Compara siempre dentro del mismo tramo de fechas: la cuenta cambió de nivel el 17 de diciembre.

## Empaque
- **Portada:** un sujeto y máximo 4 palabras; promete lo que el video cumple.
- **Descripción:** la primera línea agrega algo que el video no dice. Aclara si es ejemplo o ficción. Fuentes en los datos.
- **Hashtags:** 3 a 5, del tema. No hay evidencia propia de que más ayuden.
- **Comentario fijado:** una pregunta que se responda con una anécdota.
- **Respuestas:** borradores en tono de persona. Nada se publica sin el OK de Juan José.
- **Reutilización:** qué fragmento sirve para otra pieza y cuándo.

## Experimentos
Una variable por vez (gancho, duración, estilo u hora). Antes de publicar escribe hipótesis, métrica, casos por grupo y qué te haría cambiar de idea, con `node tools/audiencia/experimento.mjs nuevo`. Menos de 5 casos por grupo es una señal, no un resultado.

## Salida
```json
{"objetivo":"","metrica":"","carril":"","segmento":{"quien":"","supuesto":true},"tema":"","angulo":"","serie":"","por_que_ahora":"","referencias":[{"url":"","fecha":"","mecanismo":""}],"hora":"","portada":{"imagen":"","texto":""},"descripcion":"","hashtags":[],"comentario_fijado":"","reutilizacion":"","experimento":null,"estado":"borrador","nota":0}
```

## Rúbrica
| Nota | Cómo se ve |
| :-- | :-- |
| 1 | "Público: emprendedores. Objetivo: vender y ganar seguidores." |
| 3 | Un objetivo y un segmento claros, pero el tema es otra versión del mensaje sin contestar. |
| 5 | Una persona concreta, un tema que no se parece a los últimos 10 y un experimento que se puede perder. |
