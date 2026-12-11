# Modelo por tarea (Opus o Sonnet)

Nota del 10 de diciembre de 2026. Idea de Juan José: usar el modelo que cada paso necesita para mantener la calidad y estirar la cuota de 5 horas.

## Regla

| Paso | Modelo | Por qué |
|---|---|---|
| Nicho nuevo, modelo 3D nuevo, cambio de estilo o de motor | Opus | Necesita criterio visual y código nuevo. |
| Guiones (guion-noveka) | Opus | La voz colombiana natural y el gancho son lo que más se nota. |
| Revisión final del lote (hojas de contacto, fallas a ojo) | Opus | Las pruebas automáticas no ven todo. Ejemplos del lote "Nichos variados": pantalla del celular negra, máquina de barbería irreconocible, texto fuera del borde. |
| Storyboards de nichos que ya tienen modelo y plantillas | Sonnet | Siguen los 10 storyboards de `tools/render-local/storyboards/lote-nichos/` como molde. |
| Voces (ElevenLabs), renders, QA automático, métricas en Supabase, copiar entregas | Sonnet | Son comandos ya armados. La calidad está en el código. |

## Cómo hacer que cambie solo

1. **Skills y agentes con modelo fijo.** En Claude Code, una skill o un subagente (`.claude/agents/*.md`) puede llevar `model:` en su encabezado. Así la producción repetida corre en Sonnet aunque la conversación esté en Opus. **Por verificar** en la documentación actual de Claude Code antes de aplicarlo.
2. **Orquestador.** Cuando el coordinador abra un hilo de producción repetida, que lo abra en Sonnet. Los hilos de algo nuevo y la revisión final van en Opus.
3. **Lo que no se puede:** que yo cambie de modelo por mi cuenta en medio de una conversación. Solo lo hago cuando Juan José lo pide con sus palabras.

## Límite de calidad

Si un video hecho en Sonnet falla en la revisión final, se corrige en Opus. La cantidad nunca va por encima de la calidad.
