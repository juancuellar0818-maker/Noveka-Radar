# Decisiones de calidad visual y audio (18 dic 2026)

Cada cambio con su motivo. Rama `mejoras/calidad-visual-audio`.

| # | Cambio | Dónde | Motivo (evidencia) |
|--:|---|---|---|
| 1 | Toda mezcla de audio pasa por `mezclarV2` (stems fuera de Remotion) | `tools/render-local/lib/mezcla-v2.mjs`, skill Diseñador | Las historias salían a -23 LUFS sin ducking ni efectos porque la música iba dentro de Remotion y no pasaban por la mezcla (`MEDICIONES-antes.md`). |
| 2 | Música 18–22 LU bajo la voz con nivel calculado, no un volumen fijo | `mezcla-v2.mjs` | Con volumen fijo (0,12 / 0,32) la relación variaba de 5 a 19 LU según la pista y la voz. |
| 3 | Ducking con sidechain ratio 4 (6–10 dB) | `mezcla-v2.mjs` | Con ratio 6 medimos 12–14 dB: la música desaparecía y volvía de golpe. |
| 4 | EQ de la música: -4 dB en 1–4 kHz y -3 dB en 180 Hz | `mezcla-v2.mjs` | La banda donde la música más se acercaba a la voz era 125–250 Hz (1 dB en historias); 1–4 kHz es donde se entiende la voz. |
| 5 | Música más estrecha (`extrastereo=m=0.6`) | `mezcla-v2.mjs` | Datos curiosos perdían 1,3–2,6 dB al sumar a mono; ahora 0,5–1,1 dB. |
| 6 | Cadena de voz ligera (pasa-altos, de-esser, 2,5:1, +2 dB a 3,2 kHz) | `mezcla-v2.mjs` | Pulir sin que la voz de ElevenLabs suene robótica; más compresión la aplana. |
| 7 | Máster con loudnorm en dos pasadas (lineal) | `mezcla-v2.mjs` | Una pasada dinámica cambia la relación voz/música; la lineal la conserva y clava -14 LUFS. |
| 8 | Mapa automático de efectos con variantes, máx. 3 capas y tope de densidad | `lib/mapa-sfx.mjs` | Antes: 0,2–0,4 efectos/s y el mismo archivo por tipo; historias sin efectos. Tope 0,3/s en historias para no fatigar. |
| 9 | 44 efectos propios por fórmula | `calidad/generar-sfx.mjs`, `assets/audio/sfx/propios/` | Cero licencias de terceros para lo básico; reproducibles con semilla fija. |
| 10 | Biblioteca con manifest + validador que bloquea | `assets/audio/`, `calidad/validar-audio.mjs` | Regla de Juan José: sin licencia clara no entra, y si un video usa audio fuera del manifest no pasa a listo. |
| 11 | Rotación: la música no se repite en dos videos seguidos | `validar-audio.mjs` (`siguienteMusica`, `uso.json`) | Las 15 historias usaban la misma pista `ambiente`. |
| 12 | Descargas de terceros fuera del repo | `.gitignore` | Mixkit no permite redistribuir los archivos sueltos; el manifest sí va. |
| 13 | Fuentes: Incompetech (CC BY 4.0) y Mixkit; fuera Pixabay, Uppbeat, Sonniss, YouTube Audio Library y Freesound NC | `docs/recursos-audio/lista-descargas.md` | Pixabay/Uppbeat/Sonniss bloquean el acceso automático y no se pudo leer la licencia en la página de cada recurso; YouTube Audio Library no garantiza TikTok/Instagram. |
| 14 | Sonidos en tendencia solo como referencia; flujo de borrador de TikTok | `solo-referencia-tendencias.md`, `mezclarV2({musica:null})` | Tienen copyright; Zernio permite borrador a la bandeja de TikTok y el sonido se agrega en la app. No se cambia el publicador. |
| 15 | 9 chequeos visuales obligatorios antes de entregar | skill Diseñador, `references/calidad-visual.md` | Errores repetidos en la revisión Opus: cuadro 0, huecos, etiquetas falsas, objeto irreconocible, pantallas ilegibles, cierre quieto, resaltado vacío, artefactos, nicho equivocado. |
| 16 | Regla del 3D: solo si aporta y máx. 1 protagonista que sea el tema | `references/calidad-visual.md` | En pro3d-celulares el 3D era decorativo (2,4/5); en datos curiosos solo 1 plano por video lo justifica. |
| 17 | Topes de render por formato | `references/calidad-visual.md` | Pulir sin complicar: +10 % a +20 % según formato, medido en la RTX 4060. |
| 18 | Veracidad visual en datos curiosos | skill Diseñador (F16) | gatos-vision: "córnea" apuntaba al iris y la retina brillaba "sin nada de luz". |
| 19 | En datos curiosos los cortes se cuantizan al pulso | `references/audio.md` | Sin voz no hay razón para cortar fuera del beat; hoy solo 33 % caía en el pulso. |
| 20 | Guionista: los `sound_fx_cue` los cumple el mapa de efectos | skill Guionista | Antes se resolvían solo con movimiento porque el render no tenía efectos. |
| 21 | Marketing: el brief sugiere uno de los 6 ánimos musicales | skill Marketing | Para que el Diseñador elija la pista de la biblioteca con `siguienteMusica({animo})`. Va en el texto/JSON del brief, sin columnas nuevas. |
