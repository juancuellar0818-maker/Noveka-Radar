# Compuertas C1 a C6

| Compuerta | Entra y sale | Quién evalúa |
| :-- | :-- | :-- |
| C1 Temas | 20 ideas, filtro por código y repetidos, 8 al panel, quedan 3 | 30 perfiles |
| C2 Datos y ángulo | 3 ángulos por tema, queda 1 | 30 perfiles |
| C3 Gancho, CTA, portada y descripción | varias opciones, queda una combinación | 30 perfiles |
| C4 Guion completo | un guion | chequeos por código, agente-tdah, 100 perfiles |
| C5 Propuesta visual y storyboard | un storyboard | chequeos, agente-tdah, 30 perfiles, **OK de Juan José** |
| C6 Video final | un MP4 | agente-tdah con cuadros, 100 perfiles |

- En C1 a C3 el panel ve la idea como quien desliza: título, primer cuadro y primera frase. Sin explicaciones que el público no tendría.
- Sube de 30 a 100 solo si las dos primeras opciones quedan dentro del margen de desacuerdo.
- Toda ronda lleva una pieza mala de control. Si el panel la aprueba, la ronda se descarta y no se usa.
- Mientras `tools/audiencia/calibracion.json` diga `sirve_para_numeros: false`, el panel **no decide por puntaje**: decide el director leyendo objeciones, motivos y desacuerdos, y toda cifra lleva "simulada, sin calibrar".
- Metas mínimas: salen de la calibración. Sin calibración no hay meta numérica; se exige que cada objeción repetida por 3 o más perfiles tenga respuesta, y que el agente-tdah no salga antes de los 9 s.
- Máximo 3 vueltas. En cada una se escribe la causa común de las objeciones antes de tocar el texto. Si en la tercera sigue la misma causa, se descarta la idea y pasa la siguiente.
- No se reevalúa lo que no cambió: los lotes se guardan por hash.
- Consumo: anota por compuerta los `subagent_tokens` que devuelve cada agente y el total, y muéstraselo a Juan José.
- El agente-tdah tampoco predijo la fuga real (6 videos). Si no bloquea, eso no prueba que el gancho sea bueno.
- Versiones parecidas en la misma ronda: la segunda sale castigada con "ya lo vi". Compáralas con `tools/audiencia/primera-vista.mjs`, solo donde cada una se vio primero.
