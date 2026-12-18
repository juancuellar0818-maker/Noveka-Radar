# Caja de remates (formato 4, datos curiosos)

El remate es la última frase antes del CTA (o la que lo contiene). Su trabajo: un giro gracioso o una sorpresa extra que **conecta con la imagen del gancho**, para que volver a ver el video tenga sentido (bucle). Cada guion anota `revision.remate_id`. El revisor (`scripts/revisar-dato.mjs`) rechaza un remate que no esté aquí o que se haya usado en los últimos 10 guiones (`remates-usados.json`). Después de aprobado un guion, se agrega `{ "remate_id", "fecha", "titulo" }` al final de ese archivo.

Son **moldes**, no frases para copiar: se reescriben con las palabras del dato. Ninguno se burla de personas ni de grupos.

| Id | Tipo | Molde | Cómo hace el bucle |
| :-- | :-- | :-- | :-- |
| R01 | Vuelta al objeto | "Así que la próxima vez que veas [objeto del gancho], ya sabes por qué." | La última imagen es el objeto del cuadro 0 |
| R02 | Giro de escala | "Y eso es solo [unidad pequeña]. Imagínate [unidad grande]." | Termina con el número del gancho creciendo |
| R03 | Pregunta que se responde sola | "¿Y [pregunta del gancho]? Ahora mírala otra vez." | La pregunta vuelve a pantalla con la respuesta encima |
| R04 | El dato al revés | "O sea que no era [lo que creías]: era [el dato]." | El texto del gancho se tacha y se reescribe |
| R05 | Lo cotidiano cambia | "Desde hoy, [acción diaria] no se va a sentir igual." | Plano de la acción diaria del inicio |
| R06 | Sorpresa extra corta | "Y un detalle más: [segundo hecho del mismo dato, verificado]." | El detalle aparece sobre la imagen inicial |
| R07 | Comparación absurda (verdadera) | "Es como si [comparación concreta con algo de casa]." | La comparación se dibuja al lado del objeto inicial |
| R08 | El mito se cae | "Así que la próxima vez que alguien lo diga, ya tienes la respuesta." | Vuelve la frase del mito con el sello MITO |
| R09 | La verdad que nadie creía | "Suena a mito, pero no: es verdad." | Vuelve la frase con el sello VERDAD |
| R10 | Cambio de punto de vista | "Y para [el animal / el objeto], lo raro somos nosotros." | La cámara se pone del lado del protagonista del gancho |
| R11 | Línea de tiempo | "Y eso pasó hace [tiempo]. Todavía lo usamos." | El año del dato vuelve junto al objeto de hoy |
| R12 | Cuenta que cierra | "Haz la cuenta: [operación simple con el dato]." | El número del gancho aparece como resultado |
| R13 | Se lo vas a contar a alguien | "Este se lo vas a contar a alguien hoy." | Corte al gancho, como si empezara la conversación |
| R14 | Ironía amable | "Todo eso para que [resultado cotidiano y simple]." | Vuelve el objeto simple del cuadro 0 |
| R15 | El dato en una palabra | "En una palabra: [palabra clave]." | La palabra clave queda sobre la imagen inicial |
| R16 | Antes y ahora | "Antes era [antes]. Ahora es [ahora]. Y casi nadie lo notó." (solo si la fuente lo respalda; si no, "y pocos lo notan") | Pantalla dividida que vuelve al inicio |
| R17 | Pregunta abierta real | "¿Tú lo sabías o te acabas de enterar?" (también sirve como CTA de pregunta) | Vuelve el texto del gancho |
| R18 | El lado de negocio (solo afín) | "Y si tienes un negocio, esto también le pasa a tus clientes." | El objeto del gancho dentro de un mostrador o un chat |
| R19 | Número que se repite | "[Número]. Acuérdate de ese número." | El número grande vuelve igual que en el gancho |
| R20 | Pausa y remate seco | "Sí. [Dato en cuatro palabras]." | Corte seco al primer cuadro |

Para agregar un remate nuevo: siguiente id (R21…), tipo, molde y cómo hace el bucle. No se borran ids viejos.
