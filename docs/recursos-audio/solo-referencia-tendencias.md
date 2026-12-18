# SOLO REFERENCIA: sonidos en tendencia (con copyright)

> **SOLO REFERENCIA: con copyright, no descargar ni incrustar en el video renderizado.**
> Sirven para entender qué ánimo, tempo y estructura están funcionando y escoger música libre parecida en la biblioteca. Ninguno entra a `assets/audio/` ni al manifest; el validador rechaza cualquier archivo que no esté ahí.

Consultado el 2026-12-18. Las listas de tendencias cambian cada semana y las fuentes no siempre fechan sus rankings: tómalo como señal, no como dato. El Creative Center de TikTok no se pudo consultar de forma automática; revísalo tú en la app (Creative Center → Canciones → Colombia) antes de usar un sonido.

| # | Sonido | Artista | Dónde aparece | Qué tomar (ánimo / tempo / estructura) | Equivalente libre en la biblioteca |
|--:|---|---|---|---|---|
| 1 | 2 Hielos | King Savagge, Jere Klein | Kworb, TikTok Colombia (sin fecha en la página) | Urbano/reguetón, golpe marcado, gancho en los primeros 2 s | Mixkit "Reggaetton", "Mi Gente" |
| 2 | Ella Baila Sola | Eslabon Armado, Peso Pluma | Kworb, TikTok Colombia | Corrido tumbado, medio tempo, guitarra protagonista | Mixkit "Spanish Heart" |
| 3 | un x100to | Grupo Frontera, Bad Bunny | Kworb, TikTok Colombia | Norteño romántico, lento, emotivo | Mixkit "Tears of Joy" |
| 4 | Así de Rico | — | TikTok Discover Colombia (30 nov 2026), baile mundialista | Baile con coreografía, alegre, energía alta | Mixkit "Esperanza" |
| 5 | El Mejor (Remix) | Yeison Jiménez, Chayín Rubio | Tokchart, Colombia entre los países top | Popular/despecho, emotivo | Incompetech "Del Rio Bravo" (acordeón y marimba) |
| 6 | De Frente y Sin Miedo | Cumbia Colombiana | Soundcharts, global, semana del 16 dic 2026 | Cumbia, pulso constante ~95–100 BPM | Incompetech "Paradise Found" |
| 7 | Tendencia "Gemelas del Mundial" (selección Colombia) | — | TikTok Discover Colombia | Humor y fútbol; audio de video, no canción | Efectos de reacción (risas, aplausos) |
| 8 | Yellow ("hello December") | Coldplay | Roundups de Reels de diciembre | Nostalgia luminosa, lenta, cálida | Incompetech "Dream Culture" |
| 9 | Deck the Halls (Jazz) | Global Genius | Reels, inicio de diciembre | Jazz festivo, swing ligero | Incompetech "Late Night Radio" |
| 10 | Dracula (JENNIE Remix) | Tame Impala x JENNIE | Reels, diciembre | Pop electrónico retro, medio tempo | Incompetech "Newer Wave" |
| 11 | Drop It Like It's Hot x Stayin' Alive (Altégo mix) | altego_music | Reels, diciembre | Mashup retro bailable | Incompetech "Loopster" |
| 12 | Good Girls Go Bad | Cobra Starship | Reels, nostalgia 2000s | Pop energético nostálgico | Incompetech "Fantasia Fantasia" |
| 13 | My Coffee Sounded Weird This Morning | — | New Engen, gag de audio de diciembre | Audio cómico hablado (meme) | No aplica: usar humor visual + "divertido" |

Lo que se repite: (1) urbano/reguetón y cumbia en Colombia, 90–105 BPM con golpe marcado desde el segundo 0; (2) en Reels, nostalgia retro y mashups bailables; (3) audios cómicos hablados que no son canciones. Por eso la biblioteca trae energético latino (Mixkit), cálido/emotivo con guitarra y divertido con ukelele/marimba.

Fuentes: [Kworb TikTok Colombia](https://kworb.net/charts/tiktok/co.html), [TikTok Discover: trend de canciones de Colombia](https://www.tiktok.com/discover/trend-de-canciones-de-colombia), [Tokchart por país](https://tokchart.com/dashboard/trending-by-country?page=85), [Soundcharts TikTok mundial](https://soundcharts.com/en/charts/tiktok/worldwide), [SocialPilot Reels](https://www.socialpilot.co/blog/instagram-reels-trends), [Metricool Reels 2 dic 2026](https://metricool.com/trending-instagram-songs/), [New Engen](https://newengen.com/insights/instagram-trends/).

## Cómo usar un sonido en tendencia sin incrustarlo

Leído en la documentación de Zernio el 2026-12-18 ([TikTok](https://docs.zernio.com/platforms/tiktok), [Instagram](https://docs.zernio.com/platforms/instagram)) y en la de TikTok ([agregar música](https://developers.tiktok.com/doc/content-posting-api-add-music)). **El publicador actual no se cambió.**

**TikTok (sí hay flujo):**
1. Exportar la versión **sin música** del video: `mezclarV2({ ..., musica: null })` deja voz + efectos a -14 LUFS.
2. Enviarla con Zernio como borrador: `tiktokSettings.draft: true` en `POST /v1/posts` (en `/v2/posts` va en `platformOptions` de la entrada de TikTok). El video llega a la bandeja de TikTok del creador; nada es público todavía.
3. En la app de TikTok: abrir la notificación, tocar **Sonidos**, escoger el sonido en tendencia, bajarle el volumen para que no tape la voz, poner texto y publicar.
- Requisitos: TikTok 31.8 o superior; video 1080×1920 con faststart. Límite: **5 borradores pendientes por cuenta en 24 h**.
- La API solo deja poner música de la Biblioteca de Música Comercial en publicación directa (no en borrador) y requiere aprobación de la app; no se activa.
- Cuenta de empresa: en la app solo aparece la Biblioteca de Música Comercial. Los sonidos "no autorizados para uso comercial" no se usan.

**Instagram (no hay borrador):** Zernio no documenta borradores para Reels. Existe `audioConfiguration` con un `audioId` del catálogo de Instagram, pero exige conexión con Facebook Login y cambiar el publicador; no se toca. Alternativa manual: publicar ese Reel desde la app con la versión sin música y agregar el audio ahí.
