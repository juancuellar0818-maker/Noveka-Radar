# Guion del formato 4: datos curiosos (paso 3)

Complementa `docs/referencias/FORMATO-DATOS-CURIOSOS.md` (veracidad, series, CTA), que manda si algo choca. Aquí está **cómo se escribe** el guion: plantillas por serie, reglas del gancho, coherencia, texto de pantalla, subtítulos, remates y el chequeo automático.

## 1. Proceso

1. **Lee la ficha de fuentes del brief** (`metricas.datos_curiosos.verificacion`). Si no está o le falta una fuente, **verifica tú** con búsqueda web (2 fuentes independientes, con cita textual corta donde aparece cada número) antes de escribir. Nunca de memoria.
2. **Escribe una frase del dato** que no diga más de lo que dicen las citas. Si las fuentes dicen "cerca de", el guion dice "cerca de".
3. **Elige la plantilla de la serie** (sección 2) y la duración del brief (15–30 s; 20–25 por defecto).
4. **Escribe el gancho** con las reglas de la sección 3 y los 3 `ab_test_hooks` (tipos distintos entre sí, mismas reglas).
5. **Escribe las escenas** con los roles exactos `hook`, `contexto`, `escalada`, `revelacion`, `remate` (y `cta` solo si va aparte). Cada línea de voz amarrada a una imagen (sección 4).
6. **Elige el remate** de `caja-remates.md` que no esté en los últimos 10 de `remates-usados.json`, y el CTA según el brief (rotación del formato, sección 7).
7. **Corre los dos revisores** y corrige hasta que los dos aprueben:
   ```bash
   node .claude/skills/guion-noveka/scripts/revisar-dato.mjs guion.json
   node .claude/skills/guion-noveka/scripts/revisar-guion.mjs guion.json --tipo anuncio
   ```
   `revisar-dato.mjs` es el chequeo de veracidad y coherencia de este formato (rechaza). De `revisar-guion.mjs` solo cuentan aquí el tono de folleto y la marca en el gancho: su regla de "conflicto en la primera frase" y la de porcentajes como promesa **no aplican** a datos curiosos (el gancho es una duda, y un porcentaje con fuente es un dato). Si solo falla por esas dos, anótalo en `revision.notas`.
8. **Entrega** el JSON con `revision` completo (sección 6). Tras la aprobación de Juan José, agrega el remate a `remates-usados.json`.

## 2. Plantillas por serie (tiempos para 22 s; escala proporcional de 15 a 30 s)

El validador exige que la escena 1 dure al menos 3 s; la duda igual tiene que quedar abierta **antes de los 2 s** (por eso el gancho hablado va de 4 a 8 palabras). Palabras: 55–80 para 20–30 s (≈ 2,5 por segundo; máximo 2,6 por escena). Para 15–19 s, 45–50 palabras.

### Dato del día (subtema en pantalla: animales, civilizaciones, tradiciones, cualquier cosa, negocios)

| Beat (rol) | Tiempo | Qué dice | Qué se ve | Palabras |
| :-- | :-- | :-- | :-- | :-- |
| hook | 0–3 s | Pregunta concreta sobre algo que se ve | El objeto o animal en movimiento + la pregunta escrita | 5–8 |
| contexto | 3–7 s | Lo que la gente cree o lo mínimo para entender | Un detalle del objeto, rótulo de subtema | 9–11 |
| escalada | 7–11,5 s | Una pista o "y lo raro viene ahora" | Acercamiento, algo que no cuadra | 10–12 |
| revelacion | 11,5–18 s | El dato con su porqué (su información) | Número grande o esquema que se dibuja + "Fuente: …" | 15–18 |
| remate | 18–22 s | Remate de la caja + CTA | Vuelve la imagen del gancho | 9–11 |

### Número del día

| Beat | Tiempo | Qué dice | Qué se ve |
| :-- | :-- | :-- | :-- |
| hook | 0–3 s | El número suelto + la pregunta ("¿Mil quinientos qué?") | El número gigante contando desde 0 |
| contexto | 3–7 s | Qué mide | La unidad aparece bajo el número |
| escalada | 7–11,5 s | Con qué compararlo | Barra o pila que crece |
| revelacion | 11,5–18 s | La comparación que sorprende y la fuente | Comparación lado a lado + "Fuente: …" (con año si cambia con la fecha) |
| remate | 18–22 s | Remate (R02, R12, R19 funcionan bien) + CTA | El número del gancho otra vez |

### Mito o verdad

| Beat | Tiempo | Qué dice | Qué se ve |
| :-- | :-- | :-- | :-- |
| hook | 0–3 s | La frase popular entre comillas + "¿mito o verdad?" | La frase escrita con dos botones: MITO / VERDAD |
| contexto | 3–7 s | Quién la dice y por qué suena creíble | La escena cotidiana donde se dice |
| escalada | 7–11,5 s | La pista ("piénsalo un segundo…") o la apuesta del espectador | Los botones titilan; cuenta regresiva corta |
| revelacion | 11,5–18 s | El veredicto con la palabra **mito** o **verdad** y qué dice la evidencia | Sello MITO o VERDAD + el porqué en un esquema + "Fuente: …" |
| remate | 18–22 s | R08 o R09 + CTA | La frase del gancho con el sello encima |

La frase del mito, mientras se juzga, va **entre comillas** en la voz y en pantalla (así el revisor no la cuenta como afirmación propia).

### Por qué pasa

| Beat | Tiempo | Qué dice | Qué se ve |
| :-- | :-- | :-- | :-- |
| hook | 0–3 s | "¿Por qué [cosa cotidiana]?" | La cosa cotidiana pasando |
| contexto | 3–7 s | La explicación que todos dan (si existe) | Variante tachada o con signo de duda |
| escalada | 7–11,5 s | "La razón real es más curiosa" + pista | Zoom al detalle que importa |
| revelacion | 11,5–18 s | La causa real | Esquema de causa → efecto que se dibuja + "Fuente: …" |
| remate | 18–22 s | R01, R05 o R14 + CTA | La cosa cotidiana del inicio, ahora entendida |

### Comparación visual

| Beat | Tiempo | Qué dice | Qué se ve |
| :-- | :-- | :-- | :-- |
| hook | 0–3 s | "¿Qué es más [grande/viejo/rápido]: A o B?" | A y B lado a lado, mismo tamaño en pantalla |
| contexto | 3–7 s | Lo que parece a simple vista | La intuición marcada con un check dudoso |
| escalada | 7–11,5 s | La apuesta ("la mayoría elige A") solo si hay fuente; si no, "¿tú cuál eliges?" | Cuenta 3, 2, 1 |
| revelacion | 11,5–18 s | La medida real y la diferencia | Las dos figuras a escala real + "Fuente: …" |
| remate | 18–22 s | R07 o R02 + CTA | Vuelve el lado a lado del inicio |

### 3 datos de… (en pausa)

No se usa en el piloto (rompe "una idea por video" y pide 6 fuentes). Si Juan José la activa, cada dato lleva su ficha completa.

## 3. Reglas del gancho

- **Abre una duda concreta** que el video responde: una pregunta con un objeto, un animal, un número o una frase que se ve. La pregunta va escrita en `hook_3s.on_screen_text` con signo de interrogación.
- **Nunca promete algo que el video no cumple.** Si el gancho pregunta "¿por qué?", la revelación responde ese porqué, no otro.
- **Sin clickbait engañoso:** nada de "no vas a creer", "nadie te dice", "lo que no quieren que sepas", "increíble", "impactante", "mira hasta el final", "solo el X % lo sabe". Nada de "¿Sabías que…?".
- **Sin absolutos** que la fuente no diga ("siempre", "todos", "nadie", "el único", "el más … del mundo").
- **Noveka no aparece** en el gancho.
- 4 a 8 palabras habladas (máximo 10). El revisor lo comprueba.

Tipos de gancho del formato (anota `revision.tipo_gancho`; no repetir el mismo en dos videos seguidos): `pregunta_concreta`, `afirmacion_a_juzgar` (mito), `numero_suelto`, `comparacion`, `objeto`.

## 4. Coherencia: lo que se dice es lo que se ve

Para cada escena, en `revision.coherencia`:

```json
{ "escena": 3, "ancla": "noventa y nueve", "se_ve": "La etiqueta de precio con el 99 en grande", "porque": "La frase habla del precio que termina en 99 y la etiqueta lo muestra" }
```

- `ancla`: 1 a 3 palabras **literales** de la voz de esa escena. El Diseñador sincroniza la imagen con esas palabras.
- `se_ve`: la imagen concreta. `porque`: por qué esa imagen ilustra la frase (20 caracteres o más).
- Si no puedes decir qué se ve, la frase se reescribe. Prueba: "¿la imagen ilustra la frase?" (igual que en Anuncio Pro).

## 5. Texto de pantalla y subtítulos

- **`on_screen_headline` corto:** una palabra clave o un número (ideal 1–4 palabras; el revisor rechaza más de 6). Es el titular grande; no repite la frase completa.
- `highlight_keyword` está dentro del titular (lo exige el validador).
- **Subtítulos palabra por palabra:** salen del `voiceover` limpio de cada escena (sin `...` ni direcciones), con números escritos como se dicen en la voz y en cifras en el titular. El Diseñador los anima palabra por palabra sobre los tiempos de la voz (`voz.json`); en el piloto sin voz, sobre tiempos estimados a 2,5 palabras por segundo.
- El rótulo **"Fuente: …"** (corto: editor y año si aplica) va en la escena de la revelación, dentro de `visual_direction`.
- La descripción del post (`post_copy`) termina con "Fuentes: …" y los editores; las URL completas van en la ficha.

## 6. Campos de `revision` para este formato

```json
{
  "formato": "datos_curiosos",
  "serie": "mito_o_verdad",
  "subtema": "animales",
  "tipo_gancho": "afirmacion_a_juzgar",
  "cta_tipo": "seguir | guardar | compartir | comentar",
  "remate_id": "R08",
  "bucle": "La frase del mito vuelve con el sello MITO encima, igual que en el cuadro 0",
  "verificacion": [ "ficha de FORMATO-DATOS-CURIOSOS.md sección 2, con cita textual en cada fuente" ],
  "numeros_contexto": [ { "numero": 3, "porque": "cuenta regresiva 3, 2, 1 de la escalada, no es dato" } ],
  "coherencia": [ { "escena": 1, "ancla": "…", "se_ve": "…", "porque": "…" } ],
  "tradicion_cultural": false,
  "caracteres_voz": 0,
  "notas": ""
}
```

- `numeros_contexto`: máximo 2, solo números que no son el dato (una cuenta regresiva). Cualquier otro número tiene que estar en una cita.
- `tradicion_cultural: true` solo en el subtema tradiciones, cuando la tradición tiene origen religioso y el guion cuenta solo qué se hace y desde cuándo.
- `caracteres_voz`: el piloto va sin voz de ElevenLabs (0). En producción se informa el conteo antes de generar.

## 7. Voz y CTA

- Voz divertida, ágil y cercana; mismas reglas del perfil de voz y de las correcciones. Frases de 6 a 14 palabras, números en letras en la voz.
- Un solo CTA de crecimiento, de la rotación del formato (seguir, guardar, compartir, comentar). Nunca puente a Noveka, "enlace de mi bio" ni la web. Sin palabra en mayúsculas, sin "etiqueta", sin "compártelo para que llegue a más gente".
- Ojo con verbos que el revisor lee como CTA: "guarda", "sigue", "comparte" o "comenta" en cualquier frase cuentan como un segundo CTA (pasó con "cada grano guarda agua", 19 dic). Usa "lleva", "continúa", etc.
- Con la voz real los tiempos cambian: la revelación debe caer después de la mitad del audio, no solo en los tiempos estimados. Si el gancho y el contexto son cortos, la revelación llega antes (pasó con vomitorio y crispetas, 19 dic): alarga el contexto o la escalada.
- `caption_and_hashtags.cta_keyword`: vacío (`""`). La regla de la analítica "todo video lleva palabra" no aplica a este formato (decisión de Juan José del 18 dic).

## Ficha visual obligatoria (desde 2026-12-18, manda sobre lo anterior)

Juan José rechazó un piloto hecho con iconos, barras y sellos ("no aparece un gato, ni un ojo"). Regla central: **el tema es el protagonista visual**. Lo que se ve es el tema real, ilustrado y animado, con su mecanismo explicado. Antes de escribir una sola frase, el Guionista arma la ficha visual en `revision.ficha_visual`:

- `estructuras[]`: cada parte real que se dibuja (`id`, `nombre` en español correcto, `sinonimos`, `que_es`, `como_funciona`, `dibujo` con forma, color, proporción y escala), cada una con **2 fuentes de dominios distintos** (url, cita textual y fecha de consulta).
- `mecanismo[]`: los pasos de lo que pasa (qué le pasa a la luz, al agua o a la energía en cada punto), cada uno con 2 fuentes.
- `movimiento`: qué se mueve y qué cambia a lo largo del video.
- `colores` y `escala`: colores correctos (por ejemplo, la luz por longitud de onda) y qué no está a escala.
- `cifras[]`: solo si el dato mismo es una cifra, con sus fuentes. Cualquier número en pantalla o en la voz debe estar aquí.
- `mostrable`: si el tema no tiene una imagen real y clara que lo explique, se pone `false` y se cambia el tema o el enfoque.

Luego el guion se escribe desde la ficha: **una frase por beat visual**, y cada frase nombra algo que se ve moverse o transformarse en ese momento. En `revision.coherencia[]` cada escena lleva además `contenido` (`tema`, `grafica` o `texto`) y `estructuras` (ids de la ficha).

`revisar-dato.mjs` rechaza el guion en estos casos:
- falta la ficha;
- una estructura o un paso tiene menos de 2 fuentes independientes;
- el tema real se ve menos del 70 % del tiempo;
- las gráficas o iconos pasan del 15 %;
- hay una escena de solo texto, salvo un gancho de menos de 1,5 s;
- una escena muestra algo que no está en la ficha;
- la voz no nombra lo que se ve;
- el cierre no muestra el tema;
- hay una metáfora sin justificar.

Las metáforas solo se usan si es imposible mostrar lo real, y van justificadas.

Ejemplos reales: `tools/render-local/storyboards/datos/gatos-vision.json` y `hojas-verdes.json` (ficha y storyboard en el mismo archivo).
