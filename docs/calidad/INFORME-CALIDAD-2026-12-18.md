# Calidad visual y de audio: pasos 1 a 4 y 5.1 (18 dic 2026)

Rama `mejoras/calidad-visual-audio`, creada desde `mejoras/datos-curiosos` para que las recetas también apliquen a datos curiosos (esa rama sigue sin fusionar a main). Nada se fusionó a main, no se tocó n8n ni columnas de `video_briefs`/`video_jobs`, no hubo migraciones ni APIs de pago.

## Qué videos se revisaron

7 videos, los más recientes de cada formato (revisar los ~70 renders uno por uno con Opus no aporta más que una muestra representativa):

| Video | Formato | Fecha |
|---|---|---|
| gatos-vision, hojas-verdes | Dato curioso (los dos adjuntos) | 18 dic |
| 05-salsa | Anuncio motion (lote C) | 10 dic |
| 01-trasteo | Anuncio motion (E1) | 17 dic |
| pro3d-celulares | Anuncio Pro 3D | 10 dic |
| arepas-amparo, tamales-rubiela | Historia 2.5D (lote de 15) | 12 dic |

Métricas: `docs/analitica/` solo tiene la línea base por grupo (TikTok: retención 3 s 44–48 %, tiempo visto 7–8 s; ningún dato curioso publicado todavía). No hay métricas por video para estos 7, así que la revisión no se cruzó con resultados.

## Paso 1: revisión visual con Opus

Material: contact sheet (un cuadro cada 0,5 s) y 6 cuadros clave a 1080×1920 por video (`tools/render-local/calidad/extraer-revision.mjs`). Un revisor Opus por video, con la rúbrica `docs/calidad/RUBRICA-REVISION.md`. Detalle con evidencia por cuadro en `docs/calidad/revision/<id>.md`.

| Video | Profundidad | Luz y color | Movimiento | Tipografía | Composición | Coherencia | Detalle | Marca | Gancho y cierre | **Promedio** |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| gatos-vision | 2 | 3 | 3 | 3 | 3 | 4 | 2 | 3 | 4 | **3,0** |
| hojas-verdes | 2 | 3 | 3 | 3 | 3 | 4 | 2 | 3 | 3 | **2,9** |
| arepas-amparo | 4 | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 2 | **2,9** |
| tamales-rubiela | 3 | 3 | 3 | 4 | 3 | 2 | 2 | 3 | 2 | **2,8** |
| 05-salsa | 3 | 3 | 2 | 3 | 2 | 3 | 3 | 3 | 3 | **2,8** |
| 01-trasteo | 3 | 3 | 2 | 3 | 2 | 3 | 2 | 3 | 2 | **2,6** |
| pro3d-celulares | 2 | 2 | 3 | 3 | 3 | 2 | 2 | 2 | 3 | **2,4** |

**Lo que más se repite:** cuadro 0 débil (sujeto chico o texto que aún no aparece), huecos con la pantalla casi vacía, objetos protagonistas que no se reconocen (maracas, tamales como cajas), pantallas de celular ilegibles, cierres quietos sin remate y todo en vector plano sin textura.

**Errores de producción encontrados (y corregidos en la skill):**
- gatos-vision: la etiqueta "córnea" apunta al iris y "cristalino" a un punto vacío; con "sin nada de luz" la retina sigue brillando. Es un error de veracidad visual.
- 01-trasteo: `plan.json` dice `nicho: "arriendos"` en un video de trasteos.
- 05-salsa: `metricas.json` lo marca no listo (Blender falló en los planos 3D y siguió con three.js).
- Historias: el audio salía sin mezcla final (ver paso 3).

### Las 5 mejoras de cada video (orden impacto/esfuerzo)

| Video | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| gatos-vision | Corregir etiquetas y apagar retina en "sin luz" (0 %) | Quitar cuadros vacíos/borrosos en 6,0, 11,0 y 14,5 s (1 %) | Gancho: gato grande, título desde el cuadro 0, resaltar solo la palabra ancla (2 %) | Fotones con estela y rebote en el tapetum (4 %) | Grano, viñeta, paralaje y sombra de contacto (8 %) |
| hojas-verdes | Gancho con sol, barrido de luz y título blanco desde 0 s (0,5 %) | Absorción visible: membrana y destello por fotón (1 %) | Cierre: rayos verdes hacia la cámara y tarjeta CTA quieta (1 %) | Subtítulos por idea y resaltado solo en la ancla (0 %) | Capas con desenfoque y paralaje en el viaje microscópico (3 %) |
| 05-salsa | Rehacer las maracas: legibles, sacudida y giro (8 %) | Llenar el vacío de 8–12 s con frase grande y tarjetas (3 %) | Reloj legible y letrero "Cerrado por vacaciones" (2 %) | Barras de igual altura y sin cortar la pieza 1 (2 %) | Chat a 1,3× con "escribiendo…" (2 %) |
| 01-trasteo | Gancho con burbuja "¿Cuánto vale un trasteo?" y push-in (2 %) | "tu precio" como fila vacía con cursor (1 %) | Limpiar artefactos de 4,0 y 18,0 s y textos chicos (0 %) | Diagrama de pasos centrado, que crece con la voz (2 %) | Llaves con metal real o caja de trasteo como 3D (6 %) |
| pro3d-celulares | Contenido real en la pantalla del celular (5 %) | Un solo protagonista 3D: el celular, que cambia a azul (-3 %) | Giro como un plano 3D continuo con los mensajes (2 %) | Luz de borde, sombra de contacto y fondo con grano (12 %) | Limpiar transiciones y bordes (0 %) |
| arepas-amparo | Vapor caliente → frío → caliente sobre las arepas (3 %) | Gancho desde el cuadro 0 con duda en la cara (1 %) | Celular legible y chulo "Listo" (2 %) | Reencuadrar b3 y b6 (1 %) | Cierre con gesto y tarjeta "Link en la bio" (2 %) |
| tamales-rubiela | Gancho con la olla hirviendo y Rubiela cansada (4 %) | Notificación legible en lugar del led (2 %) | Mostrar a las familias recogiendo (3 %) | Tamal 3D en hoja de plátano (4 %) | Cierre con tarjeta "Link en la bio" (3 %) |

Los porcentajes son costo de render **estimado** con las referencias medidas de la rúbrica; se miden antes de aplicarlos a un lote.

**Se queda simple a propósito:** fichas y tarjetas de datos (legibles y quietas funcionan), el remate de los datos curiosos con texto quieto, y en historias el set 3D (ya tiene profundidad: no sumar capas, corregir encuadre y gancho).

## Paso 2: dónde va 3D y dónde 2D mejorado

Tabla plano por plano en cada `docs/calidad/revision/<id>.md` (plano, decisión, técnica, costo, prioridad). Resumen:

| Video | 3D | 2D mejorado | Dejar igual | Dónde se justifica el 3D |
|---|--:|--:|--:|---|
| gatos-vision | 1 (opcional) | 5 | 1 | Plano 3: globo ocular que gira y se abre en corte |
| hojas-verdes | 1 | 5 | 1 | Plano 4: cloroplasto que se abre en corte (+8 %) |
| 05-salsa | 2 | 5 | 1 | Maracas en gancho y cierre (el tema real) |
| 01-trasteo | 2 | 4 | 1 | Objeto del gancho y del cierre (mejor una caja de trasteo que llaves) |
| pro3d-celulares | 6 | 5 | 0 | Solo el celular; audífonos y cargador pasan a 2D (decorativos) |
| arepas-amparo | 2 | 7 | 1 | La arepa con vapor (b4) y el zoom de escala (b9) |
| tamales-rubiela | 2 | 6 | 2 | Tamal en hoja de plátano (b1, b9) |

**Tope de render propuesto** (RTX 4060): dato curioso +15 % (+25 % si hay un plano 3D justificado), anuncio +15 %, Anuncio Pro 3D +20 %, historia +10 %. La mezcla de audio v2 suma 4–8 s por video (medido).

## Paso 3: audio medido

Herramienta: `tools/render-local/calidad/medir-audio.py` (ffmpeg del proyecto + numpy/librosa, gratis). Voz/música se mide con los stems reconstruidos con el mismo filtro de la mezcla.

**Antes** (`docs/calidad/audio/MEDICIONES-antes.md`):

| Video | LUFS | Pico real | Voz sobre música | Ducking | Efectos/s | Mono: pérdida |
|---|--:|--:|--:|--:|--:|--:|
| gatos-vision | -14,2 | -2,6 | sin voz | — | 0,28 | 1,3 dB |
| hojas-verdes | -14,2 | -3,9 | sin voz | — | 0,23 | **2,5 dB** |
| 05-salsa | -14,6 | -1,2 | 18,6 LU | 9,7 dB | 0,22 | 0 |
| 01-trasteo | -14,5 | -1,3 | **13,9 LU** | 10,4 dB | 0,18 | 0 |
| pro3d-celulares | -14,2 | -1,3 | **6,7 LU** | 10,8 dB | 0,41 | 0,3 dB |
| arepas-amparo | **-23,2** | -6,0 | **5,4 LU** | **ninguno** | **0** | 0,5 dB |
| tamales-rubiela | **-23,7** | -5,7 | **5,1 LU** | **ninguno** | **0** | 0,6 dB |

Ningún video tiene clipping ni silencios largos. Lo grave: las historias salen 9 dB más bajas que el resto, sin ducking ni efectos y con la música tapando la voz en 125–250 Hz (1 dB de diferencia). En el Anuncio Pro 3D la música va solo 7 LU bajo la voz. Los cortes casi nunca caen en el pulso (0–33 %), lo esperable cuando mandan los tiempos de la voz; en datos curiosos (sin voz) sí se puede alinear.

**Después, con la mezcla v2** (misma música, solo cambia la mezcla y los efectos; `docs/calidad/audio/MEDICIONES-despues.md`):

| Video | LUFS | Pico real | Voz sobre música | Ducking | Efectos/s | Capas máx | Mono: pérdida |
|---|--:|--:|--:|--:|--:|--:|--:|
| gatos-vision | -13,8 | -1,6 | sin voz | — | 0,34 | 2 | 0,5 dB |
| hojas-verdes | -13,8 | -2,8 | sin voz | — | 0,27 | 2 | 1,1 dB |
| 05-salsa | -14,1 | -1,4 | 19,4 LU | 7,7 dB | 0,33 | 2 | 0 |
| 01-trasteo | -14,1 | -1,3 | 18,5 LU | 8,7 dB | 0,37 | 2 | 0 |
| pro3d-celulares | -14,0 | -1,3 | 19,4 LU | 10,7 dB | 0,34 | 2 | 0 |
| arepas-amparo | -14,1 | -1,4 | 18,7 LU | 5,4 dB | 0,17 | 1 | 0 |
| tamales-rubiela | -14,3 | -1,4 | 18,7 LU | 8,6 dB | 0,13 | 1 | 0 |

Todo dentro de la meta salvo dos bordes: el ducking de pro3d (10,7 dB, apenas sobre 10) y de arepas (5,4 dB, apenas bajo 6).

**Versiones A/B para escuchar:** `tools/render-local/out/calidad/ab/<id>-A.mp4` (actual) y `<id>-B.mp4` (mezcla v2), los 7 videos. El mapa de efectos usado en cada B está en `<id>-sfx.json`. Las que más cambian: las dos historias y pro3d-celulares.

## Paso 4: biblioteca

- `assets/audio/` con `manifest.json`, `uso.json` y `README.md`.
- 44 efectos propios generados localmente (`calidad/generar-sfx.mjs`), ya en la carpeta; 3 pistas propias.
- Lista de descargas con licencia leída en la página de cada fuente y URL verificada hoy: 30 pistas (20 Incompetech CC BY 4.0, 10 Mixkit) y 16 efectos de Mixkit. `docs/recursos-audio/lista-descargas.md`.
- Referencias de tendencia, marcadas SOLO REFERENCIA: `docs/recursos-audio/solo-referencia-tendencias.md`, con el flujo de borrador de TikTok vía Zernio para agregar un sonido en la app.
- Validador `calidad/validar-audio.mjs`: rechaza audio fuera del manifest o sin uso comercial, impide repetir la pista del video anterior y registra el uso. Probado: rechaza un archivo externo y acepta uno del manifest.

## Pendientes

- **Juan José:** descargar los 46 archivos de la lista y correr la ingesta.
- Paso 5.2: rehacer 2 videos (propuesta: gatos-vision y 01-trasteo o una historia) con las mejoras de mayor impacto y la música nueva; después tabla antes/después, contact sheets lado a lado y A/B final.
- Conectar `mezclarV2` dentro de `dato.mjs`, `anuncio.mjs`, `pro.mjs` y el armador de historias (hoy se usa aparte, con `calidad/ab-audio.mjs`). Se hace en 5.2 para no mezclarlo con los cambios sin guardar de datos curiosos que hay en la carpeta.
- Agregar al QA automático (`qa-video.mjs`) los chequeos de huecos vacíos y cuadro 0.
