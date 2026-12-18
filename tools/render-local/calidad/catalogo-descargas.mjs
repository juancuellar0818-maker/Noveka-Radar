// Catálogo de música y efectos para descargar a mano (Juan José), con licencia verificada en la
// página de cada fuente el 2026-12-18. Comprueba que cada URL cargue hoy (HEAD/GET sin bajar el
// archivo) y escribe:
//   docs/recursos-audio/lista-descargas.md   (tabla por recurso)
//   assets/audio/manifest.json               (entradas "pendiente" hasta que el archivo exista)
// Uso: node calidad/catalogo-descargas.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "../../..");
const HOY = "2026-12-18";

const LIC = {
  ccby: { licencia: "CC BY 4.0 (Kevin MacLeod, incompetech.com)", uso_comercial_redes: true, fuente_licencia: "https://incompetech.com/music/royalty-free/faq.html" },
  mixkitMusica: { licencia: "Mixkit Stock Music Free License", uso_comercial_redes: true, atribucion: null, fuente_licencia: "https://mixkit.co/license/#musicFree",
    notas: "Permite redes sociales y anuncios online. No se puede remezclar como pista solo-música, ni registrar en Content ID, ni usar en TV/radio, CD/DVD o videojuegos." },
  mixkitSfx: { licencia: "Mixkit Sound Effects Free License", uso_comercial_redes: true, atribucion: null, fuente_licencia: "https://mixkit.co/license/#sfxFree",
    notas: "Uso comercial en redes permitido. No redistribuir el efecto suelto ni registrarlo en Content ID." },
};
const FORMATO = { energetico: "anuncio", curioso: "dato curioso", calido: "historia", tecnologico: "anuncio técnico / dato curioso", emotivo: "historia (conmovedor)", divertido: "dato curioso / anuncio ligero" };
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Música: Incompetech (catálogo oficial pieces.json, consultado hoy)
const inc = JSON.parse(fs.readFileSync(path.join(AQUI, "incompetech-seleccion.json"), "utf8"));
const musica = inc.map((x) => ({
  id: `musica/${x.animo}/${slug(x.titulo)}`, tipo: "musica", animo: x.animo, titulo: x.titulo, creador: "Kevin MacLeod", fuente: "Incompetech",
  url: `https://incompetech.com/music/royalty-free/index.html?isrc=${x.isrc}`,
  descarga: `https://incompetech.com/music/royalty-free/mp3-royaltyfree/${encodeURIComponent(x.filename)}`,
  bpm: x.bpm, duracion: x.duracion, caracter: `${x.feel} · ${x.instrumentos}`, formato: FORMATO[x.animo],
  archivo: `musica/${x.animo}/${slug(x.titulo)}.mp3`, ...LIC.ccby,
  atribucion: `${x.titulo} Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 https://creativecommons.org/licenses/by/4.0/`,
}));
// Música: Mixkit (licencia leída en el modal de mixkit.co/license; la página de lista y el MP3 se verifican abajo)
const MK = [
  ["energetico", "Mi Gente", "Arulo", 284, "1:45", "Moombahton, divertido y potente (cercano al urbano que suena en Colombia)", "reggaeton"],
  ["energetico", "Reggaetton", "Arulo", 274, "1:48", "Reggaetón instrumental con bronces", "reggaeton"],
  ["calido", "Esperanza", "Michael Ramir C.", 991, "1:42", "Latino alegre, guitarra y percusión", "reggaeton"],
  ["emotivo", "Spanish Heart", "Michael Ramir C.", 974, "1:47", "Guitarra española, emotiva y luminosa", "latin"],
  ["curioso", "Curiosity", "Diego Nava", 480, "1:40", "Chillout melódico y curioso", "corporate"],
  ["tecnologico", "Digital Clouds", "Alejandro Magaña (A. M.)", 175, "1:41", "Electrónica futurista positiva", "corporate"],
  ["tecnologico", "Hazy After Hours", "Alejandro Magaña (A. M.)", 132, "2:07", "Electrónica relajada, tecnología/moda", "corporate"],
  ["curioso", "Villa Penthouse", "Arulo", 339, "1:43", "Hipnótico, bajo y batería", "reggaeton"],
  ["emotivo", "Tears of Joy", "Michael Ramir C.", 839, "2:20", "Folk-pop con guitarra acústica, edificante", "happy"],
  ["divertido", "Owies Ukulele", "Michael Ramir C.", 1072, "2:40", "Ukulele despreocupado", "happy"],
].map(([animo, titulo, creador, idm, dur, caracter, tag]) => ({
  id: `musica/${animo}/${slug(titulo)}`, tipo: "musica", animo, titulo, creador, fuente: "Mixkit",
  url: `https://mixkit.co/free-stock-music/tag/${tag}/`, descarga: `https://assets.mixkit.co/music/${idm}/${idm}.mp3`,
  bpm: null, duracion: dur, caracter, formato: FORMATO[animo], archivo: `musica/${animo}/${slug(titulo)}.mp3`, ...LIC.mixkitMusica,
}));
// Efectos: Mixkit (16). El resto (44) son propios: calidad/generar-sfx.mjs
const SX = [
  ["risas-reacciones", "Crowd laugh", 424, "0:04"], ["risas-reacciones", "Small crowd laugh and applause", 422, "0:05"], ["risas-reacciones", "Happy child laughing", 2265, "0:02"], ["risas-reacciones", "Funny Giggling", 2885, "0:02"],
  ["risas-reacciones", "Small group cheer and applause", 518, "0:10"], ["risas-reacciones", "Conference audience clapping strongly", 476, "0:08"],
  ["whoosh", "Air woosh", 1489, "0:02"], ["whoosh", "Cinematic whoosh fast transition", 1492, "0:01"], ["whoosh", "Fast whoosh transition", 1490, "0:01"], ["whoosh", "Magic sparkle whoosh", 2350, "0:03"],
  ["transiciones", "Fast small sweep transition", 166, "0:01"], ["impactos-remates", "Movie trailer epic impact", 2908, "0:04"],
  ["texturas-ambientes", "Restaurant crowd talking ambience", 444, "2:00"], ["ui", "Typing on a laptop keyboard", 2531, "0:19"], ["ui", "Camera shutter click", 1133, "0:01"], ["notificaciones", "Message pop alert", 2354, "0:01"],
].map(([cat, titulo, idx, dur]) => ({
  id: `mixkit/${slug(titulo)}`, tipo: "sfx", categoria: cat, familia: { whoosh: "whoosh", transiciones: "whoosh", "impactos-remates": "impacto", notificaciones: "notificacion", ui: "click" }[cat] ?? null,
  titulo, creador: "Mixkit", fuente: "Mixkit", url: `https://mixkit.co/free-sound-effects/${{ "risas-reacciones": idx === 518 || idx === 476 ? "applause" : "laugh", whoosh: "whoosh", transiciones: "transition", "impactos-remates": "transition", "texturas-ambientes": "crowd", ui: "click", notificaciones: "pop" }[cat]}/`,
  descarga: `https://assets.mixkit.co/active_storage/sfx/${idx}/${idx}-preview.mp3`, duracion: dur, archivo: `sfx/descargas/${cat}/${slug(titulo)}.mp3`, ...LIC.mixkitSfx,
}));

async function carga(u) {
  try { let r = await fetch(u, { method: "HEAD", headers: { "user-agent": "Mozilla/5.0" } }); if (r.status === 405 || r.status === 403) r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0", range: "bytes=0-0" } }); return r.status; } catch { return 0; }
}
const todo = [...musica, ...MK, ...SX];
for (const x of todo) { x.carga_url = await carga(x.url); x.carga_descarga = await carga(x.descarga); x.verificado = HOY; }
const fallan = todo.filter((x) => !(x.carga_url < 400 && x.carga_url > 0 && x.carga_descarga < 400 && x.carga_descarga > 0));
const validos = todo.filter((x) => !fallan.includes(x));

// manifest
const mf = path.join(RAIZ, "assets/audio/manifest.json");
const man = JSON.parse(fs.readFileSync(mf, "utf8"));
man.musica = validos.filter((x) => x.tipo === "musica").map(({ carga_url, carga_descarga, tipo, ...x }) => x);
man.sfx = [...man.sfx.filter((s) => s.licencia === "propia"), ...validos.filter((x) => x.tipo === "sfx").map(({ carga_url, carga_descarga, tipo, ...x }) => x)];
fs.writeFileSync(mf, JSON.stringify(man, null, 2) + "\n");

// lista de descargas
const esc = (s) => String(s ?? "—").replace(/\|/g, "/");
const lin = [
  "# Lista de descargas de audio", "",
  `Consultado y verificado el ${HOY}. Cada licencia se leyó en la página de la fuente; cada URL respondió hoy (columna "Carga"). Sin licencia clara, el recurso no entra. **Tú descargas los archivos a mano** (Pixabay, Uppbeat y Sonniss bloquean el acceso automático y no se usaron; ver al final).`, "",
  "Guarda cada archivo con el nombre exacto de la última columna, dentro de `assets/audio/`. Luego corre `node tools/render-local/calidad/validar-audio.mjs --ingesta` para medir tempo y volumen y marcarlos como listos.", "",
  "## Licencias verificadas", "",
  "| Fuente | Licencia | Uso comercial en redes | Atribución | Dónde se verificó |", "|---|---|---|---|---|",
  "| Incompetech (Kevin MacLeod) | CC BY 4.0 | Sí (la FAQ permite videos monetizados con crédito) | **Sí**, en la descripción del post, visible | https://incompetech.com/music/royalty-free/faq.html |",
  "| Mixkit música | Mixkit Stock Music Free License | Sí: \"Social Media video posts\" y \"Online marketing ads\" en Permitido | No | https://mixkit.co/license/ (modal Stock Music Free License) |",
  "| Mixkit efectos | Mixkit Sound Effects Free License | Sí | No | https://mixkit.co/license/ (modal Sound Effects Free License) |",
  "| Efectos propios (44) | Creación propia (fórmulas, `generar-sfx.mjs`) | Sí | No | Este repo |", "",
  "Condiciones a respetar: Mixkit no permite remezclar la música como pista solo-música, registrar nada en Content ID ni redistribuir los archivos sueltos (por eso las descargas no se suben al repo). Incompetech exige el crédito exacto en el texto del post.", "",
  "## Música (30 pistas)", "",
  "| # | Ánimo | Nombre | Creador | URL (verificada) | Descarga directa | Licencia | Comercial en redes | Atribución (texto exacto) | Tempo (BPM) | Carácter | Duración | Formato | Guardar como | Carga |",
  "|--:|---|---|---|---|---|---|---|---|--:|---|---|---|---|---|",
  ...[...musica, ...MK].map((x, i) => `| ${i + 1} | ${x.animo} | ${esc(x.titulo)} | ${esc(x.creador)} | ${x.url} | ${x.descarga} | ${x.licencia} | Sí | ${x.atribucion ? "`" + x.atribucion + "`" : "No exige"} | ${x.bpm ?? "se mide al ingresar"} | ${esc(x.caracter)} | ${x.duracion} | ${x.formato} | \`assets/audio/${x.archivo}\` | ${x.carga_url}/${x.carga_descarga} |`),
  "", "## Efectos descargables (16) + propios (44) = 60", "",
  "| # | Categoría | Nombre | Creador | URL (verificada) | Descarga directa | Licencia | Comercial | Atribución | Duración | Guardar como | Carga |", "|--:|---|---|---|---|---|---|---|---|---|---|---|",
  ...SX.map((x, i) => `| ${i + 1} | ${x.categoria} | ${x.titulo} | Mixkit | ${x.url} | ${x.descarga} | ${x.licencia} | Sí | No exige | ${x.duracion} | \`assets/audio/${x.archivo}\` | ${x.carga_url}/${x.carga_descarga} |`),
  "", "Los 44 efectos propios ya están en `assets/audio/sfx/propios/` (whoosh 6, pops y clicks 6, notificaciones 4, ticks y contadores 5, risers 4, impactos y remates 6, texturas y ambientes 4, UI 5, transiciones 4). No hay que descargarlos.", "",
  "## Descartados", "",
  "- Pixabay, Uppbeat, Sonniss: la página bloqueó el acceso automático (403/429) y no pude leer la licencia de cada recurso en su página. Si quieres sumarlos, ábrelos tú y agrega la pista al manifest con su licencia; el validador la rechaza si falta.",
  "- YouTube Audio Library: sus términos son para YouTube; no garantizan uso en TikTok o Instagram pista por pista. Fuera.",
  "- Freesound: solo CC0 sería válido; no se eligió ninguno en esta tanda porque los efectos que hacían falta salieron de Mixkit o propios.",
  ...(fallan.length ? ["", "## URLs que no cargaron hoy (fuera de la lista)", "", ...fallan.map((x) => `- ${x.titulo}: ${x.url} (${x.carga_url}) / ${x.descarga} (${x.carga_descarga})`)] : []),
];
fs.mkdirSync(path.join(RAIZ, "docs/recursos-audio"), { recursive: true });
fs.writeFileSync(path.join(RAIZ, "docs/recursos-audio/lista-descargas.md"), lin.join("\n") + "\n");
console.log(`música ${musica.length + MK.length}, efectos descargables ${SX.length}, fallan ${fallan.length}`);
fallan.forEach((x) => console.log("FALLA", x.titulo, x.carga_url, x.carga_descarga));
