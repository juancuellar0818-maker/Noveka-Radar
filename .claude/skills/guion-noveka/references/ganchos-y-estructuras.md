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

## 6. Historias que no se ven iguales (desde 2026-12-10)

Diagnóstico del lote de 10 historias del 9 dic (`docs/referencias/INVESTIGACION-VIDEO-2026-12.md`, sección 7): los 10 guiones tenían el mismo esqueleto (hora y lugar → nombre → problema → cliente perdido → "Con un asistente…" → "Comenta X y te mando la checklist"), y 9 de 10 ganchos solo ambientaban. Estas reglas lo corrigen.

### 6.1 El conflicto va en la primera frase

El gancho de una historia **dice qué se está perdiendo o qué pide el cliente**, no solo dónde y cuándo. Hora y lugar se ponen en el rótulo de pantalla, no gastan la primera frase.

| Tipo de gancho de historia | Ejemplo | Por qué retiene |
| :-- | :-- | :-- |
| Mensaje literal del cliente | "¿Ya está mi moto?" | El dueño lo ha leído mil veces; se ve en el celular grande (inserto). |
| Consecuencia primero | "La empresa ya reservó en otro lado. Y fue por contestar a las cuatro." | Empieza por el final y obliga a ver cómo pasó. |
| Contador del oficio (de ejemplo) | "Treinta mensajes, y son las siete de la mañana." | Un número concreto y creíble del día a día, marcado como ejemplo en pantalla. |
| Frase del dueño | "Yo no tengo tiempo de escuchar un audio de tres minutos." | Primera persona: el dueño se reconoce (solo con protagonista hombre, por la voz de Liam). |
| Cliente que se va | "Ese señor no volvió. Y yo ni supe por qué." | Abre la pregunta "¿por qué?" que el video responde. |
| Error del dueño | "Don Hernán hizo lo que casi todos: lo dejó para la noche." | Error común en forma de historia. |

Prohibido en historias: gancho que solo dice hora y lugar ("Una de la tarde, y la cocina está llena"), arrancar con el nombre del personaje, arrancar con "Esta es la historia de…".

### 6.2 Puntaje del gancho (revísalo antes de entregar)

Cada criterio vale 0, 1 o 2. **Mínimo 8 de 10**; si no, reescribe. Anota el puntaje en `revision.puntaje_gancho`.
1. **Conflicto**: ¿hay algo en juego o una pregunta abierta en la primera frase?
2. **Concreto**: ¿hay un objeto, un mensaje o un número del oficio (no "un problema", "un cliente")?
3. **Reconocimiento**: ¿un dueño del nicho piensa "eso me pasa a mí"?
4. **Se ve**: ¿se puede mostrar en el cuadro 0 (mensaje en el celular, objeto, cara)? Si no se puede dibujar, no es gancho.
5. **Corto**: ¿≤ 10 palabras y se entiende sin sonido con `on_screen_text`?

### 6.3 "Pero" y "por eso", nunca "y entonces"

Cada párrafo se une al anterior con **pero** (algo se complica) o **por eso** (consecuencia). Si dos párrafos seguidos se pueden unir con "y entonces", el segundo sobra o hay que darle una causa. Regla de los creadores de South Park (fuente en la investigación). No hace falta decir las palabras "pero" o "por eso" en voz: es la lógica entre escenas.

### 6.4 Re-gancho, payoff concreto y cierre en bucle (obligatorios en historias)

- **Re-gancho** entre el 40 % y el 60 % del video, una frase corta: "Y lo peor no es la fila." / "Pero el problema no es el horno." Abre una segunda pregunta justo antes de la solución.
- **Payoff concreto**: la solución muestra **el mensaje exacto** que manda el asistente (va al celular del Diseñador) y qué hace ahora el dueño. Mal: "Un asistente responde con el catálogo." Bien: "El asistente contesta: 'Sí hay, extensión de cinco metros. ¿Te la separo?'. Don Hernán solo la entrega."
- **Cierre en bucle**: la última frase antes del CTA vuelve al objeto o al mensaje del gancho ("Y el '¿ya está mi moto?' ya no le llega a él."). Invita a ver de nuevo, y en TikTok las repeticiones cuentan.

### 6.5 Seis variantes de historia (en un lote: ninguna en más de 3 de 10)

Anota la variante en `revision.variante_historia`.

| Variante | Arco | Plano sugerido para el Diseñador |
| :-- | :-- | :-- |
| A. Crisis | Mensaje o consecuencia → quién es → pero se complica → re-gancho → asistente en acción → bucle + CTA | inserto → medio → primer → general → solución |
| B. Cuenta regresiva | Plazo ("El pedido es para las siete") → cada escena descuenta tiempo → casi se pierde → asistente → CTA | rótulos de hora en cada escena, primer plano en el pico |
| C. Contada por el cliente | El cliente narra lo que vivió del otro lado (narrador, no primera persona si es mujer) → por eso se fue → cómo sería con asistente → CTA | cliente en primer plano, dueño en general |
| D. Dos dueños | Mismo mensaje, dos negocios: uno contesta tarde, otro tiene asistente → a quién le compran → CTA | plano general dividido o alternado entre los dos locales |
| E. Un día en 4 momentos | 7 a. m., 12 m., 6 p. m., 10 p. m.: el mismo problema crece → asistente → CTA | rótulo de hora + cambio día/noche |
| F. El contador | "Mensaje número catorce" → el número sube en cada escena → el dueño explota (sin burla) → asistente → contador en cero → CTA | inserto con contador, primer plano de la cara |

### 6.6 CTA según la etapa (rotarlo en el lote)

Un solo CTA por video, siempre algo que **existe hoy**. Revisa `docs/COMENTARIOS-CTA.md` antes de prometer qué pasa al comentar: hoy el flujo responde en público y pide escribir por DM, así que la frase honesta es "Comenta PALABRA y te escribimos por DM" o "…y te paso la checklist por DM" (no "te llega sola").

| Tipo | Para qué etapa | Frase de ejemplo |
| :-- | :-- | :-- |
| Recurso (checklist) | atraer | "Comenta ESTADO y te paso la checklist por DM." |
| Demo personalizada | confiar / convertir | "Comenta DEMO y te mostramos cómo se vería con tu negocio." (solo si Juan José confirma que hay capacidad para hacer demos esa semana) |
| Pregunta abierta | atraer (comentarios reales) | "¿En tu negocio cuál es el mensaje que más se repite? Escríbelo aquí." (sin palabra clave; sirve para el algoritmo y para ideas de guion) |
| Enviar a alguien | atraer (envíos) | "Mándaselo a alguien que tenga un taller." (pesa para llegar a no seguidores en Instagram) |
| Llamada | convertir | "Si te pasa todos los días, escríbenos por DM y lo vemos en una llamada de quince minutos." |

Reglas: la palabra clave es **una palabra** del nicho, de 4 a 10 letras, sin tildes, que nadie escribiría por casualidad (evita SI, INFO, HOLA, PRECIO). No pidas en el mismo CTA "dale like", "compártelo" ni "comenta para que llegue a más gente" (riesgo de contenido de baja calidad para Meta). En un lote de 10, máximo 6 CTA de recurso: el resto, pregunta abierta, enviar a alguien o llamada.

### 6.7 Palabra de búsqueda

TikTok transcribe la voz y lee el texto en pantalla. En las **dos primeras frases** di la palabra que un dueño buscaría (el oficio: "taller de motos", "ferretería", "consultorio"), y ponla en `on_screen_headline` de la escena 1 o 2 y al inicio de `post_copy`. Anótala en `revision.palabra_busqueda`. Si el gancho es un mensaje literal sin el oficio, la palabra va en la segunda frase.
