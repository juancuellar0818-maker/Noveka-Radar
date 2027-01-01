# Formato 4: "Datos curiosos" (diseño, paso 1)

Rama `mejoras/datos-curiosos`. Estado: **en prueba**. **Ajuste de Juan José del 2026-12-18 (manda sobre todo lo anterior): los datos curiosos son puro entretenimiento.** Sin carriles, sin puente a Noveka, sin UTM ni medición de visitas a la web o DMs, y la página `/datos-curiosos` quedó descartada. Lo leen las tres skills: `marketing-noveka`, `guion-noveka` y `diseno-noveka`. Los pasos 2 a 4 detallan cada skill; este archivo es la definición común del formato y manda sobre ellas si algo choca.

**Ajuste de Juan José del 2027-01-01 (manda sobre lo anterior y sobre las secciones 1 y 7 donde choquen): todos los videos de datos para Instagram y TikTok de Noveka terminan con el final "menú".** El personaje del video rompe la cuarta pared, pregunta si quieres videos como ese para tu negocio, pasan las miniaturas de los otros y cierra con "Escríbenos un mensaje". El dato se cuenta completo antes y sin vender nada. Ese final es el único CTA hablado del video: no se suma otro de seguir, guardar o compartir, ni "Comenta PALABRA". Cómo se arma: `.claude/skills/diseno-datos/references/final-menu.md`. El canal personal de YouTube va sin marca y sin ese final. El guion del dato pasa `revisar-dato.mjs` sin esa frase, que se agrega después en `video.json`.

Etiquetas como en `docs/analitica/2026-12-17/`: **OBS** (está en datos), **INF** (se deduce), **HIP** (hipótesis sin datos propios). El formato es nuevo: no hay ningún video propio de datos curiosos medido, así que **todo número de mezcla, frecuencia o duración de este archivo es HIP** hasta que se mida.

## 1. Para qué sirve y qué no hace

- **Propósito:** puro entretenimiento. El único fin es ganar vistas y seguidores. No tiene relación con lo que hace Noveka: no vende, no anuncia y no lleva enlaces a la web.
- **Métricas que deciden** (por serie y por video): retención a los 3 s, tiempo promedio visto, tasa de finalización, vistas desde "Para ti", compartidos y guardados por vista, seguidores nuevos por cada 1.000 vistas y comentarios. No se mide si mandan gente a la web ni DMs. Cómo se decide si una serie sigue: skill de marketing.
- **Diferencia con los otros formatos:** las historias y los anuncios hablan del dueño de negocio y de Noveka; aquí el protagonista es **el tema**, ilustrado y animado. Noveka aparece solo como marca discreta (el nombre pequeño en una esquina) para que quien llegue por el video reconozca la cuenta. Nunca hay mensajes comerciales dentro del video.

## 2. Veracidad (regla número uno del formato)

Un dato falso le quita credibilidad a una cuenta que vende confianza. Estas reglas no tienen excepción.

1. **Dos fuentes independientes y confiables como mínimo** por dato: organismo oficial (DANE, Banco de la República, MinTIC, SIC, ONU, OMS para datos no médicos, NASA, NOAA…), estudio con nombre y autores, universidad, enciclopedia o museo de referencia, medio de referencia (no blogs ni agregadores). Dos medios que citan la misma nota **no son independientes**: se busca el origen.
2. **Se verifican en la web en el momento**, nunca de memoria. Se guarda la URL, el título, quién la publica y la fecha de consulta.
3. **Si las fuentes no coinciden**, el dato es discutido o depende de la época (precios, cifras del año, récords, usuarios de una app): no se usa, o se usa con **la fecha y la fuente en pantalla** ("según DANE, 2024").
4. **Prohibido:** cifras inventadas, "un estudio dice" sin nombre, datos que no se puedan rastrear, y los temas **salud, política, religión, tragedias y personas identificables** (vivas o muertas con familia pública, incluidos famosos). Tampoco dinero personal (inversiones, créditos) ni consejos legales.
5. **Mitos:** si el dato es una leyenda popular, el video **dice que es un mito** y qué dice la evidencia. Nunca se presenta un mito como verdad para ganar vistas.
6. **Fuente dentro del video o en la descripción:** rótulo breve "Fuente: …" en el plano de la revelación y la lista completa en la descripción del post.
7. **Nivel de confianza** por dato: `alta` (2+ fuentes primarias coinciden), `media` (1 primaria + 1 secundaria seria que coinciden), `baja` (no se publica).
8. **Chequeo automático** (se construye en el paso 3, en `revisar-guion.mjs`). Rechaza el guion si:
   - algún dato tiene menos de 2 fuentes o no tiene fecha de consulta;
   - un número dicho o escrito en pantalla no aparece en el texto citado de alguna fuente (se guarda la cita textual corta, `cita`, para poder comparar);
   - hay absolutos sin respaldo: "siempre", "nunca", "todos", "nadie", "el único", "el más… del mundo" (solo pasa si la cita de la fuente lo dice igual);
   - toca un tema prohibido (lista de palabras por tema, revisable);
   - la confianza es `baja`.

### Ficha de fuentes (va en el brief y en el guion)

Se guarda en `video_briefs.metricas.datos_curiosos.verificacion` (ver sección 9) y en `revision.verificacion` del guion:

```json
{
  "dato": "La frase exacta que dice el video",
  "numeros": ["1.500"],
  "es_mito": false,
  "fuentes": [
    { "titulo": "…", "editor": "DANE", "url": "https://…", "consultado": "2026-12-18", "cita": "texto corto de la fuente donde aparece el número" },
    { "titulo": "…", "editor": "…", "url": "https://…", "consultado": "2026-12-18", "cita": "…" }
  ],
  "depende_de_fecha": false,
  "rotulo_en_pantalla": "Fuente: DANE",
  "confianza": "alta",
  "notas": "por qué las dos fuentes son independientes"
}
```

## 3. Temas (sin carriles)

Los temas se eligen **solo por su potencial de curiosidad y de retención**: que sorprendan, que se entiendan rápido y que se puedan **mostrar con una imagen real** (el tema es el protagonista visual, ver la ficha visual en `guion-noveka/references/datos-curiosos.md`).

Temas que entran: ciencia cotidiana, animales, cuerpo humano (cómo funciona, nunca salud ni consejos médicos), historia ligera, comida, espacio, cultura de internet y Colombia.

Siguen prohibidos: salud, política, religión, tragedias y personas identificables (sección 2). Ya no hay carril afín ni mezcla 70/30, y ningún tema se elige por parecerse al cliente de Noveka.

## 4. Series (nombre fijo y formato repetible)

Una serie se reconoce por su nombre en pantalla (mismo rótulo, misma posición y mismo color en todos sus capítulos) y por su estructura. Así el que la ve sabe qué esperar y vuelve.

| Serie | Promesa | Estructura propia | Cuándo |
| :-- | :-- | :-- | :-- |
| **Número del día** | Un número grande que cambia cómo ves algo | El número aparece animado → qué mide → con qué compararlo → remate | Siempre |
| **Mito o verdad** | Una frase que todos repiten, juzgada con evidencia | La frase → "¿mito o verdad?" → pista → veredicto con sello → qué dice la evidencia | Siempre |
| **Por qué pasa** | Explica algo cotidiano que nadie se pregunta | Lo cotidiano → la pregunta → la causa real → remate | Siempre |
| **Comparación visual** | Dos cosas lado a lado y la diferencia sorprende | A vs B en pantalla → apuesta del espectador → revelación → remate | Siempre |
| **Dato del día** (pedida por Juan José, 2026-12-18) | Una curiosidad corta de cualquier tema, con su explicación | El dato en una frase → por qué es así (su información) → detalle que sorprende → remate. Subtema en pantalla debajo del nombre de la serie | Siempre |
| **3 datos de…** | Tres datos cortos de un mismo tema | Tema → dato 1 → dato 2 → "y el tercero es el mejor" → dato 3 | Más adelante (ver nota) |

**Subtemas de "Dato del día"** (rótulo pequeño bajo el nombre de la serie, para que cada público reconozca el suyo):

| Subtema | Qué entra | Cuidado |
| :-- | :-- | :-- |
| Animales | Comportamiento, cuerpo, récords biológicos | Los récords cambian: fecha y fuente en pantalla. Nada de maltrato ni animales en peligro como chiste |
| Civilizaciones antiguas | Egipto, Roma, mayas, incas, muiscas, Grecia, China: inventos, vida diaria, comida, oficios | Mucha leyenda circula como dato (pirámides, "hombres primitivos"): si es mito, se dice que es mito. Sin teorías conspirativas |
| Tradiciones | Origen de costumbres de Colombia y del mundo: comida, fiestas, juegos, frases | **Solo el lado cultural e histórico.** Nada que juzgue o explique creencias religiosas (regla de temas prohibidos); si una tradición es religiosa, se cuenta qué se hace y desde cuándo, sin opinar |
| Cualquier cosa | Ciencia cotidiana, cuerpo de los objetos, idioma, inventos, comida, cultura de internet | Mismas reglas de veracidad; nada de salud ni consejos médicos |

"Su información": cada Dato del día trae la explicación de por qué es así, no solo el dato suelto. Esa explicación también se verifica con las 2 fuentes y va completa en la descripción del post, con las fuentes.

"Dato del día" se diferencia de "Número del día" en que no necesita una cifra: el protagonista puede ser un hecho, un origen o un porqué. Para no saturar, ninguna serie sale dos días seguidos (lo regula el calendario del paso 2).

Notas:
- **"¿Sabías que…?" no se usa como nombre** de serie ni como gancho: la skill del guionista lo tiene prohibido porque abre en abstracto y suena a plantilla. La misma promesa la cumple "Por qué pasa", que abre con una duda concreta.
- **"3 datos de…" queda en pausa** para el piloto: rompe la regla de una idea por video y triplica la verificación (6 fuentes). Se prueba después, si las otras series funcionan.
- Cada serie lleva número de capítulo en pantalla y en el copy ("Mito o verdad #3").

## 5. Duración y estructura del guion

- **15 a 30 s, una sola idea.** Recomendado 20–25 s (la analítica del 17 dic muestra mejor % completo en videos cortos: OBS, confianza media). 55 a 80 palabras para 20–30 s de voz natural.
- **Beats (sin relleno):**

| Beat | Tiempo | Qué pasa |
| :-- | :-- | :-- |
| Gancho | 0–2 s | Abre **una duda concreta** con la imagen y la voz a la vez. Movimiento y texto desde el cuadro 0 |
| Contexto mínimo | 2–6 s | Lo justo para entender la duda; una frase |
| Escalada | 6–12 s | Sube la apuesta ("y lo mejor viene ahora", una pista, una apuesta del espectador) |
| Revelación | 12–20 s | El dato, con el número grande o el veredicto, y el rótulo de la fuente |
| Remate / bucle | últimos 3–5 s | Giro divertido o sorpresa que **conecta con la imagen inicial** para que verlo otra vez tenga sentido |
| CTA | dentro del remate | Uno solo, suave (sección 7) |

- La revelación nunca llega antes de la mitad. El gancho nunca promete algo que el video no cumple.

## 6. Tono

Divertido, ágil y cercano, en español de Colombia natural (perfil de voz de `guion-noveka`). Sin burlas a personas ni humor a costa de grupos (regiones, oficios, edades, géneros). Sorpresa honesta: el asombro sale del dato, no de exagerarlo.

## 7. CTA de crecimiento (máximo uno por video)

> Desde el 2027-01-01 el CTA hablado es el final "menú" (ver el ajuste al inicio). Lo de abajo queda para el texto de la publicación y para videos sin marca.

Solo CTA que hacen crecer la cuenta, en rotación y sin repetir el mismo en dos videos seguidos del formato:

1. Seguir: "Sígueme para más datos como este."
2. Guardar: "Guárdalo para contarlo después."
3. Compartir: "Compártelo con alguien que…" (alguien concreto y relacionado con el tema: "que tenga gato", "que nunca se pregunta esto").
4. Comentar: "¿Cuál te sorprendió más? Cuéntame en los comentarios."

Reglas:
- Máximo un CTA por video. Nada de puentes a Noveka, ni "mira el enlace de mi bio", ni "escríbenos", ni enlaces a la web.
- Nada de "comenta 1 si…", "solo el 10 % lo sabe", "etiqueta a 3 amigos", ni decir que comentar o compartir ayuda a que el video llegue a más gente.
- Por qué: Instagram dice que no recomienda contenido que pide de forma explícita compartir, comentar o etiquetar para ganar alcance ([Social Media Today, 2 y 5 jun 2024](https://www.socialmediatoday.com/news/instagram-clarifies-advice-single-word-ctas-longer-reels/718151/), fuente secundaria; [ayuda de Instagram](https://help.instagram.com/313829416281232) lista el engagement bait entre lo que no recomienda). TikTok deja fuera del "Para ti" el contenido que intenta manipular para conseguir seguidores, likes o vistas ([Normas de la comunidad, Integridad y autenticidad](https://www.tiktok.com/community-guidelines/en/integrity-authenticity/)). Consultado 2026-12-18. Por eso el CTA va suave, uno solo y nunca ligado a "para que llegue a más gente" (INF).
- Los datos curiosos **no llevan "Comenta PALABRA"**: no hay nada que entregar por DM.

## 8. Identidad visual (resumen; el detalle es del paso 4)

- Más luminoso y juguetón que los anuncios, **dentro de la paleta Noveka** (azules #1D4ED8, #3B82F6, #60A5FA sobre #05070B / #0B0F17, textos #F8FAFC y #94A3B8). Un acento extra por serie (HIP, se define en el paso 4) solo como color de la serie, sin cambiar la marca.
- **Marca discreta:** el nombre de Noveka pequeño en una esquina (o un cierre muy corto), sin animación de anuncio y sin mensajes comerciales.
- Primer cuadro con movimiento y texto. Zonas seguras de TikTok e Instagram. Storyboard obligatorio, 2D elegante y 3D solo si aporta, sin reciclar modelos, medidor de similitud contra los últimos 10 videos.
- El formato motion graphics aprobado (Anuncio Pro v1) **no se toca**.

## 9. Datos en Supabase (sin columnas nuevas)

Todo lo nuevo va dentro de `video_briefs.metricas`, **bajo una sola llave** `datos_curiosos`:

```json
{
  "datos_curiosos": {
    "formato": "datos_curiosos",
    "serie": "mito_o_verdad",
    "capitulo": 1,
    "tipo_gancho": "pregunta_concreta",
    "cta_tipo": "seguir | guardar | compartir | comentar",
    "duracion_objetivo_s": 22,
    "hipotesis": "…",
    "metrica_que_decide": "retención 3 s, tiempo visto, finalización, vistas Para ti, compartidos y guardados por vista, seguidores por 1.000 vistas, comentarios",
    "verificacion": [ { "…ficha de la sección 2…" } ]
  }
}
```

Por qué bajo una llave propia: la función `analytics_ingest` mezcla en `metricas` las llaves `views`, `likes`, `comments`, `shares`, `saves`, `captured_at` y **`fuente`** en cada sincronización (migración `20261217130000`). Si guardáramos las fuentes en `metricas.fuente`, la ingesta las borraría. Dentro de `datos_curiosos` no hay choque.

- `format_type` del brief: la columna solo acepta los 5 de `VIDEO_FORMAT_TYPES`. Se usa `"UI Código Problema-Solución"` como valor de relleno (igual que las historias) y el formato real va en `por_que.formato_video = "datos_curiosos"` y en `metricas.datos_curiosos.formato`.
- Estado del brief: siempre `borrador`. Nunca `listo` ni `programado` (el publicador publica los `listo`).

## 10. Perfil

La propuesta de bio con enlace y UTM de este formato quedó **descartada** con el ajuste del 2026-12-18: los datos curiosos no buscan visitas a la web. La bio de la cuenta sigue siendo la de Noveka y no se cambia por este formato.
