# Receta de audio (desde 2026-12-18)

Fuente de esta receta: mediciones de 7 videos (`docs/calidad/audio/MEDICIONES-antes.md` y `-despues.md`) y la decisión de Juan José del 18 dic. Aplica a **todos los formatos** (anuncio, historia, dato curioso). Herramientas en `tools/render-local/`: `lib/mezcla-v2.mjs`, `lib/mapa-sfx.mjs`, `calidad/validar-audio.mjs`, `calidad/medir-audio.py`.

## Lo que salió mal antes (no repetir)

- **Historias 2.5D a -23 LUFS**: se renderizaban con la música dentro de Remotion y nunca pasaban por la mezcla final. Salían 9 dB más bajas que el resto de la cuenta, sin ducking y con la música solo 5 LU debajo de la voz (en 125–250 Hz la música tapaba la voz: 1 dB de diferencia). **Todo video pasa por la mezcla final**, sin excepción.
- **Anuncio Pro 3D con la música 7 LU debajo de la voz** (volumen 0,32 por defecto). La relación objetivo es 18–22 LU.
- **Música sintetizada muy ancha**: en datos curiosos se perdían 1,3–2,6 dB al sumar a mono (celulares con un solo parlante). Se estrecha la música (`extrastereo=m=0.6`).
- **Solo 3 pistas para toda la cuenta** (pulso, ambiente, tensión) y la misma (`ambiente`) en las 15 historias. Ahora hay biblioteca con rotación.
- **Efectos escasos y siempre iguales**: 0,2–0,4 por segundo, un solo archivo por tipo, sin variación.

## Música

- Instrumental, **sin voz cantada**, con bucle limpio. Solo de `assets/audio/manifest.json` con `uso_comercial_redes: true` y `estado: "listo"`.
- Ánimo según formato: anuncio → `energetico` o `tecnologico`; historia → `calido` o `emotivo`; dato curioso → `curioso` o `divertido`. Tempo: cortes rápidos (≤ 2 s por plano) → 100–125 BPM; historias → 60–90 BPM o sin pulso.
- Elegir con `siguienteMusica({ animo, formato })`: nunca la misma pista en dos videos seguidos; gana la menos usada.
- Nivel: **18 a 22 LU por debajo de la voz** mientras habla (la mezcla v2 apunta a 20). Ducking de **6 a 10 dB** con la voz como guía (sidechain ratio 4, ataque 40 ms, suelta 350 ms).
- EQ: -4 dB centrado en 2,5 kHz (deja 1–4 kHz para la voz), -3 dB en 180 Hz (ahí era donde tapaba), pasa-altos 45 Hz.
- Fundido de entrada 0,6 s y de salida 1,5 s. **Remate en el cierre** (efecto `remate` del mapa).
- Sin voz (datos curiosos): la música lleva el peso (-17 LUFS antes del máster) y **los cortes van sobre el pulso** cuando el plan no depende de una voz (cuantizar `ini` de cada plano al beat más cercano, ±70 ms).
- Si la pista es de Incompetech (CC BY 4.0), el crédito exacto que devuelve `registrarUso()` va **en el texto del post** (descripción). Sin crédito no se publica.

## Efectos (mapa automático: `mapaSfx({ planos, formato, duracion, semilla })`)

| Momento del storyboard | Efecto | Nivel base |
|---|---|---|
| transición (whip, zoom, cinta, empuje…) | whoosh/barrido, variante distinta cada vez, arranca 120 ms antes del corte | -15 a -18 dB |
| aparición de texto grande (frase, tarjetas, ficha) | pop (anuncio) o tick suave (dato) | -20 dB |
| cifras (número grande, barras) | contador que sube | -19 dB |
| revelación | riser 1 s antes + impacto en el corte | -18 / -14 dB |
| interfaz (chat, celular, notificación) | notificación o click | -15 dB |
| cierre | remate | -13 dB |

- Máximo **3 capas a la vez**; separación mínima 0,35 s (0,8 s en historias); densidad máxima 0,7/s en anuncios, 0,6/s en datos, 0,3/s en historias (respiran).
- Cada efecto varía tono ±4 % y volumen ±2 dB con la semilla del video: nunca suenan iguales.
- En historias todos van "lejos" (eco corto y sin agudos): dan espacio, no llaman la atención.
- Solo archivos del manifest (propios o descargados con licencia). Los 44 propios están en `assets/audio/sfx/propios/`.

## Voz

Cadena fija (`CADENA_VOZ`): pasa-altos 80 Hz → de-esser suave (i=0,35) → compresión 2,5:1 a -20 dB, ataque 8 ms → -2 dB en 250 Hz → +2 dB en 3,2 kHz. Es ligera a propósito: más compresión o más agudos hacen que la voz de ElevenLabs suene robótica.

## Mezcla final

- `mezclarV2({ video, salida, duracion, voz, musica, sfx, semilla, id, formato, registrar: true })`. Arma todo fuera de Remotion; el video no se recodifica. En la composición de Remotion ya **no** van música ni efectos.
- Máster: loudnorm en dos pasadas (lineal) a **-14 LUFS integrados**, pico real **≤ -1 dBTP** (apunta a -1,5).
- Antes de mezclar valida licencias con `validarAudio()`: si la música o un efecto no está en el manifest con uso comercial, o la música repite la del video anterior, **lanza error y el video no pasa a listo**. Con `registrar: true` anota el uso en `assets/audio/uso.json` (rotación y créditos).
- Revisión obligatoria con `python -I calidad/medir-audio.py`: LUFS -14 ± 0,5, pico ≤ -1 dBTP, 0 muestras con clipping, voz/música 18–22 LU, ducking 6–10 dB, pérdida a mono ≤ 1,5 dB, capas ≤ 3.

## Sonidos en tendencia

Nunca se incrustan en el MP4. Si Juan José quiere un sonido en tendencia: exportar la versión **sin música** (voz + efectos), mandarla a TikTok como borrador con Zernio (`tiktokSettings.draft: true`) y agregar el sonido en la app antes de publicar. Detalle en `docs/recursos-audio/solo-referencia-tendencias.md`.
