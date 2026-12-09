# Ganchos, estructuras y retención

Material de trabajo del Guionista. Sale de los videos de referencia revisados el 2026-12-08 (ver `docs/referencias/ANALISIS-VIDEOS-YOUTUBE.md`) y de la referencia `social/short-form-video` de coreyhaines31/marketingskills (MIT), reescrito para Noveka. Nada de esto trae cifras: las plataformas no publican "el % que decide en 3 s", así que no se cita.

## 1. Tipos de gancho

Los 3 `ab_test_hooks` deben ser de **tipos distintos** de esta lista (y distintos del `hook_3s`). Cada uno ≤ 10 palabras, concreto y sin la marca.

| Tipo | Qué hace | Ejemplo Noveka |
| :-- | :-- | :-- |
| Objeto/momento | Pone en escena algo que el dueño vive | "Te mandan la foto de una pieza rota." |
| Pregunta del cliente | Repite lo que el cliente escribe | "¿Hay cita el sábado?, a las once de la noche." |
| Error común | Nombra lo que casi todos hacen mal | "Lo primero que haces cuando te piden precio está mal." |
| Cómo funciona por dentro | Promete explicar un mecanismo | "Así sabe un bot qué pieza es la de la foto." |
| Contraste | Dos caminos reales; el video elige uno | "¿Responder tú a las once o dejar que responda el bot?" |
| Advertencia honesta | Señala un riesgo real, sin miedo inventado | "Si tu bot inventa precios, te va a meter en líos." |
| Dato con fuente | Un dato verificable y su fuente en pantalla | "Meta cobra distinto según quién escribe primero." (solo con fuente) |
| POV | Escena actuada desde los ojos de alguien | "POV: eres la recepcionista un 24 de diciembre." |

Prohibidos como gancho: "¿Sabías que…?", "Hoy te traigo…", "Esto va a cambiar tu negocio", cualquier número sin fuente, saludos.

## 2. Estructuras de guion

Elige **una** por video y anótala en `revision.estructura`. En un lote, ninguna estructura se repite en más de 3 de 10 videos. Los `role` del JSON siguen siendo `hook`, `tension`, `beat`, `payoff`, `cta` (el validador acepta cualquier texto, pero el Diseñador y la hoja de locución usan estos).

1. **Problema → solución** (la de siempre). hook (escena) → tension (por qué duele) → 2–3 beat (cómo se resuelve, una pieza por beat) → payoff → cta.
2. **Explicativo "cómo funciona por dentro"** (video 2). hook (pregunta que todos se han hecho) → tension (el error que casi todos cometen) → beat (la causa, paso a paso, 2–3 escenas, cada paso un cambio visual) → payoff (la solución concreta, que se pueda hacer hoy) → cta corto y útil ("si te pasa seguido, comenta PALABRA"). Sirve para el nicho del cliente (por qué el cliente pregunta precio y no vuelve) o para la tecnología (cómo lee la foto un bot). Cada dato del paso a paso **se verifica con búsqueda web** y va en `revision.fuentes`.
3. **Error común y su arreglo** (video 2, ejemplo del hielo). hook ("lo primero que harás es lo peor") → tension (por qué ese reflejo empeora todo) → beat (qué hacer en su lugar, 2–3 pasos) → payoff (resultado) → cta.
4. **Dato curioso con humor** (video 1). hook (situación absurda pero real del oficio) → beat (la explicación con un gag visual) → payoff (giro o remate) → cta. Personaje ilustrado, ritmo rápido, una sola risa por escena. Sin burlarse del cliente.
5. **Historia del dueño / POV**. hook (escena en primera persona) → tension (el momento en que todo se complica) → beat (lo que cambia) → payoff (cómo termina el día) → cta. Ideal con F8.
6. **Contraste con decisión**. hook (opción A u opción B) → beat (A con su costo real) → beat (B con su costo real) → payoff (cuál conviene y cuándo) → cta. Las dos opciones deben ser reales y el video elige.
7. **Historia de emprendedor** (formato 2, F12, desde 2026-12-08). hook (crisis con hora, lugar y objeto: "Once de la noche: cien buñuelos para mañana") → tension (quién es y qué pierde si falla) → beat (el giro: el pedido se pierde, el cliente se va) → beat ("pasa casi cada noche", sin cifras inventadas) → payoff (el asistente de Noveka resuelve en pantalla, con mensajes concretos) → cta. Personajes de ejemplo, marcados así en pantalla. Un párrafo por escena, cada uno con lugar y hora.

## 3. Retención (aplica a todas)

- **Primera palabra fuerte**: el video arranca en la acción; nada de saludo, marca ni contexto.
- **Bucle abierto**: el gancho deja una pregunta que se responde en el payoff, nunca antes de la mitad.
- **Re-gancho a mitad** (≈ 40–60 % del video): una frase que reabre la tensión ("pero hay un detalle", "y aquí casi todos fallan"). Una sola por video, en voz natural.
- **Un cambio visual cada 2–4 s**, pedido en `visual_direction` (el Diseñador decide cómo).
- **Cierre que conecta con el inicio** cuando se pueda (la última imagen vuelve al objeto del gancho): invita a ver de nuevo.
- **CTA que entrega algo**: el recurso existe y se nombra en una frase.

## 4. Señales de texto escrito por IA (revisar antes de entregar)

Adaptado de `copywriting/references/ai-tells.md` (coreyhaines31/marketingskills, MIT). En voz hablada se nota todavía más.

| Patrón | Regla | Arreglo |
| :-- | :-- | :-- |
| "No es X, es Y" / "No solo X, sino Y" | Prohibido | Di Y directo con su razón concreta |
| Lista de negaciones ("sin X, sin Y, sin Z") | Prohibido | Di lo que sí pasa, en orden |
| Pregunta y respuesta propia ("¿El resultado? …") | Prohibido | Borra la pregunta, deja el dato |
| Dos puntos de revelación ("Lo mejor: …") | Máximo 1 por guion | Frase normal |
| Frases sueltas en ráfaga ("Rápido. Fácil. Listo.") | Prohibido | Una frase completa con un dato |
| Tríadas de beneficios o adjetivos | Máximo 1 por guion, solo si son 3 hechos reales | Usa el dato más fuerte |
| Coletilla con gerundio ("…, asegurando que…") | Prohibido | Termina la frase en la idea principal |
| Mismo largo y forma en todas las frases | Evitar | Alterna largas y cortas |
| Rayas (—) en `voiceover` | Prohibido | Punto o coma |

## 5. Cómo usar un video de referencia

Cuando Juan José pase un video que funcionó (link o transcripción):
1. Escribe en `revision.referencia`: tesis, ángulo, estructura por bloques, tipo de gancho y por qué retiene.
2. Anota qué le falta que Noveka sí puede aportar (su nicho, una escena local, una demo con datos de ejemplo) y qué se descarta.
3. Escribe el guion **con la estructura**, nunca con las frases: no se traduce ni se parafrasea el texto de otro creador. Si no se pudo ver el video ni leer su transcripción, dilo y pide la transcripción; no se adivina su contenido.
