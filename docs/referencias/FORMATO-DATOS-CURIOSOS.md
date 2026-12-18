# Formato 4: "Datos curiosos" (diseño, paso 1)

Rama `mejoras/datos-curiosos`. Estado: **propuesta en revisión** (paso 1 de 6). Lo leen las tres skills: `marketing-noveka`, `guion-noveka` y `diseno-noveka`. Los pasos 2 a 4 detallan cada skill; este archivo es la definición común del formato y manda sobre ellas si algo choca.

Etiquetas como en `docs/analitica/2026-12-17/`: **OBS** (está en datos), **INF** (se deduce), **HIP** (hipótesis sin datos propios). El formato es nuevo: no hay ningún video propio de datos curiosos medido, así que **todo número de mezcla, frecuencia o duración de este archivo es HIP** hasta que se mida.

## 1. Para qué sirve y qué no hace

- **Propósito:** atracción. Ganar seguidores, vistas y visitas al perfil, al enlace de la bio y a la web. No vende servicios en el video.
- **Métrica principal del formato:** seguidores nuevos por 1.000 vistas. De apoyo: retención a 3 s (TikTok) y salto (Instagram), compartidos y guardados por 1.000 vistas, visitas al perfil y a la web (UTM), DMs. Cómo se decide si una serie sigue: paso 2 (skill de marketing).
- **Diferencia con los otros formatos:** las historias y los anuncios hablan del dueño de negocio y de Noveka; aquí el protagonista es **el dato**. Noveka aparece solo como firma (logo discreto) y, a veces, en un puente suave al final.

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

## 3. Dos carriles de contenido

| Carril | Qué cubre | Para qué | Mezcla inicial (HIP) |
| :-- | :-- | :-- | :-- |
| **AFÍN** (prioridad) | Negocios y consumo, comercio en Colombia, psicología del cliente, WhatsApp y mensajería, tecnología e IA cotidiana, ventas y atención al cliente | Atraer seguidores que se parecen al cliente de Noveka (dueños, vendedores, emprendedores) | 70 % |
| **AMPLIO** (solo alcance) | Ciencia cotidiana, historia ligera, animales, comida, cultura de internet. Divertido y seguro | Alcance y seguidores en general; probar si ese público también escribe o visita la web | 30 % |

- Cada brief lleva `carril`. Se mide **por separado** qué carril trae seguidores que escriben por DM o visitan la web (UTM, ver paso 2). El sitio hoy solo guarda `utm_source`, `utm_medium` y `utm_campaign` (`src/lib/utm.ts`), así que el carril y la serie van dentro de `utm_campaign` (por ejemplo `dc-afin-mito1`). Ojo: la bio tiene un solo enlace, así que la visita por video solo se puede atribuir con enlaces propios por video (DM, comentario fijado o una página de datos, paso 5); el enlace de la bio mide el formato entero.
- El carril AMPLIO nunca lleva puente a Noveka (no tiene sentido y suena a trampa).
- Ejemplos de temas AFÍN (sin verificar todavía, solo para orientar): por qué los precios terminan en 900, de dónde salen los dos chulitos azules, cuándo nació el código de barras, por qué el carrito del supermercado es cada vez más grande, cuántas veces al día se revisa el celular, la historia del "¿me regala…?" en Colombia.

## 4. Series (nombre fijo y formato repetible)

Una serie se reconoce por su nombre en pantalla (mismo rótulo, misma posición y mismo color en todos sus capítulos) y por su estructura. Así el que la ve sabe qué esperar y vuelve.

| Serie | Promesa | Estructura propia | Carril típico |
| :-- | :-- | :-- | :-- |
| **Número del día** | Un número grande que cambia cómo ves algo | El número aparece animado → qué mide → con qué compararlo → remate | Afín y amplio |
| **Mito o verdad** | Una frase que todos repiten, juzgada con evidencia | La frase → "¿mito o verdad?" → pista → veredicto con sello → qué dice la evidencia | Afín y amplio |
| **Por qué pasa** | Explica algo cotidiano que nadie se pregunta | Lo cotidiano → la pregunta → la causa real → remate | Afín sobre todo |
| **Comparación visual** | Dos cosas lado a lado y la diferencia sorprende | A vs B en pantalla → apuesta del espectador → revelación → remate | Amplio sobre todo |
| **Dato del día** (pedida por Juan José, 2026-12-18) | Una curiosidad corta de cualquier tema, con su explicación | El dato en una frase → por qué es así (su información) → detalle que sorprende → remate. Subtema en pantalla debajo del nombre de la serie | Amplio sobre todo |
| **3 datos de…** | Tres datos cortos de un mismo tema | Tema → dato 1 → dato 2 → "y el tercero es el mejor" → dato 3 | Más adelante (ver nota) |

**Subtemas de "Dato del día"** (rótulo pequeño bajo el nombre de la serie, para que cada público reconozca el suyo):

| Subtema | Qué entra | Cuidado |
| :-- | :-- | :-- |
| Animales | Comportamiento, cuerpo, récords biológicos | Los récords cambian: fecha y fuente en pantalla. Nada de maltrato ni animales en peligro como chiste |
| Civilizaciones antiguas | Egipto, Roma, mayas, incas, muiscas, Grecia, China: inventos, vida diaria, comida, oficios | Mucha leyenda circula como dato (pirámides, "hombres primitivos"): si es mito, se dice que es mito. Sin teorías conspirativas |
| Tradiciones | Origen de costumbres de Colombia y del mundo: comida, fiestas, juegos, frases | **Solo el lado cultural e histórico.** Nada que juzgue o explique creencias religiosas (regla de temas prohibidos); si una tradición es religiosa, se cuenta qué se hace y desde cuándo, sin opinar |
| Cualquier cosa | Ciencia cotidiana, cuerpo de los objetos, idioma, inventos, comida, cultura de internet | Mismas reglas de veracidad; nada de salud ni consejos médicos |
| Negocios y consumo | Igual que el carril AFÍN, cuando el día toca afín | Puede llevar el puente a Noveka |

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

## 7. CTA suave (una por video)

Rotación, sin repetir la misma en dos videos seguidos del formato:

1. "Sígueme para más datos como este."
2. "Guárdalo para cuando lo necesites contar." (variante de "guárdalo para compartirlo")
3. "¿Cuál te sorprendió más? Te leo en los comentarios." (pregunta abierta real)
4. **Puente a Noveka** (solo carril AFÍN, de vez en cuando: HIP 1 de cada 3 afines): "Si tienes un negocio, en el enlace de mi bio te contamos cómo usamos esto." Solo cuando el dato tiene relación directa con lo que hace Noveka.

Reglas:
- Máximo un CTA por video. Nada de "comenta 1 si…", "solo el 10 % lo sabe", "etiqueta a 3 amigos", ni decir que comentar o compartir ayuda a que el video llegue a más gente.
- Por qué: Instagram dice que no recomienda contenido que pide de forma explícita compartir, comentar o etiquetar para ganar alcance (por ejemplo, "comenta esta palabra"), pero que la conversación genuina con la audiencia o la captación de clientes por comentarios y DMs no es engagement bait ([Social Media Today, 2 y 5 jun 2024](https://www.socialmediatoday.com/news/instagram-clarifies-advice-single-word-ctas-longer-reels/718151/), fuente secundaria; [ayuda de Instagram](https://help.instagram.com/313829416281232) lista el engagement bait entre lo que no recomienda). TikTok deja fuera del "Para ti" el contenido que intenta manipular para conseguir seguidores, likes o vistas ([Normas de la comunidad, Integridad y autenticidad](https://www.tiktok.com/community-guidelines/en/integrity-authenticity/)). Consultado 2026-12-18. Las fuentes no dicen nada explícito de "sígueme" o "guárdalo": por eso van suaves, una por video y nunca ligadas a "para que llegue a más gente" (INF).
- **Excepción a la regla de la analítica "todo brief lleva palabra de CTA":** esa regla (rama `mejoras/analitica-2026-12-17`) busca conversación por DM; este formato busca seguidores. Los datos curiosos **no llevan "Comenta PALABRA"** (sería engagement bait en un video que no ofrece nada a cambio). La conversación se mide por DM directo y visitas con UTM. Esto choca con esa regla y queda **pendiente de aprobación de Juan José**.

## 8. Identidad visual (resumen; el detalle es del paso 4)

- Más luminoso y juguetón que los anuncios, **dentro de la paleta Noveka** (azules #1D4ED8, #3B82F6, #60A5FA sobre #05070B / #0B0F17, textos #F8FAFC y #94A3B8). Un acento extra por serie (HIP, se define en el paso 4) solo como color de la serie, sin cambiar la marca.
- Logo y nombre **discretos** (esquina, pequeño, sin animación de anuncio).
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
    "carril": "afin",
    "tipo_gancho": "pregunta_concreta",
    "cta_tipo": "seguir | guardar | pregunta | puente",
    "duracion_objetivo_s": 22,
    "hipotesis": "…",
    "metrica_que_decide": "seguidores por 1.000 vistas",
    "utm": "https://noveka-ai.vercel.app/?utm_source=…&utm_medium=bio&utm_campaign=dc-<carril>-<serie><capitulo>",
    "verificacion": [ { "…ficha de la sección 2…" } ]
  }
}
```

Por qué bajo una llave propia: la función `analytics_ingest` mezcla en `metricas` las llaves `views`, `likes`, `comments`, `shares`, `saves`, `captured_at` y **`fuente`** en cada sincronización (migración `20261217130000`). Si guardáramos las fuentes en `metricas.fuente`, la ingesta las borraría. Dentro de `datos_curiosos` no hay choque.

- `format_type` del brief: la columna solo acepta los 5 de `VIDEO_FORMAT_TYPES`. Se usa `"UI Código Problema-Solución"` como valor de relleno (igual que las historias) y el formato real va en `por_que.formato_video = "datos_curiosos"` y en `metricas.datos_curiosos.formato`.
- Estado del brief: siempre `borrador`. Nunca `listo` ni `programado` (el publicador publica los `listo`).

## 10. Perfil: propuesta (espera OK de Juan José)

Objetivo: que un seguidor nuevo entienda en 3 s qué es Noveka y a dónde ir. **No pude ver las bios actuales** (no tengo acceso a las cuentas); la propuesta sale de lo que hace Noveka y del sitio.

**Instagram** (nombre ≤ 30 caracteres, bio ≤ 150):
- Nombre: `Noveka · IA para negocios`
- Bio:
  > Datos curiosos de negocios, clientes y tecnología.
  > Hacemos webs y asistentes de WhatsApp con IA para negocios en Colombia.
  > Cali · Mira la web 👇
- Enlace: `https://noveka-ai.vercel.app/?utm_source=instagram&utm_medium=bio&utm_campaign=perfil`

**TikTok** (bio corta; el límite exacto se confirma en la app):
- Nombre: `Noveka · IA para negocios`
- Bio:
  > Datos curiosos de negocios y tecnología. Webs y WhatsApp con IA · Cali
- Enlace: según guías de terceros, TikTok solo muestra el campo de enlace con 1.000 seguidores o cuenta de empresa (las fuentes no coinciden; [Buffer](https://buffer.com/resources/how-to-put-a-link-in-tiktok-bio), [Stan](https://stan.store/blog/tiktok-link-bio-requirements-2026-guide/), consultado 2026-12-18). Con 7 seguidores y cuenta personal, si el campo no aparece: pasar a cuenta de empresa (gratis) o dejar "Escríbenos por DM" en la bio. Si aparece: `…?utm_source=tiktok&utm_medium=bio&utm_campaign=perfil`.

Video fijado (HIP): fijar en las dos redes el primer "Mito o verdad" y un anuncio que explique qué hace Noveka, para que quien llega por un dato vea las dos caras de la cuenta.
