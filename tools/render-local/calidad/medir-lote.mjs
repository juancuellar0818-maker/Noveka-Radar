// Arma la config de medición de audio de cada video (voz, música, volumen, cortes, efectos) a partir
// de sus archivos de render y corre calidad/medir-audio.py. Escribe docs/calidad/audio/<id>.json
// y una tabla resumen en docs/calidad/audio/MEDICIONES.md.
// Uso: node calidad/medir-lote.mjs [--sufijo antes]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RL = path.resolve(AQUI, "..");
const DOCS = path.resolve(RL, "../../docs/calidad/audio");
fs.mkdirSync(DOCS, { recursive: true });
const sufijo = process.argv.includes("--sufijo") ? process.argv[process.argv.indexOf("--sufijo") + 1] : "antes";
const BPM = { pulso: 100, tension: 90, ambiente: null };
const MUS = (m, dir = "public") => path.join(RL, dir, "musica", `${m}.wav`);
const leer = (f) => JSON.parse(fs.readFileSync(path.join(RL, f), "utf8"));

const SFX_ANUNCIO = { "whip-pan": 1, "whip-tilt": 1, "zoom-a-traves": 1, cinta: 1, "barrido-luz": 1, "corte-seco": 1, "match-forma": 1 };
const SFX_DATO = { "whip-pan": 1, "whip-tilt": 1, "zoom-a-traves": 1, cinta: 1, "barrido-luz": 1, "corte-seco": 1, empuje: 1, "empuje-vertical": 1, "mascara-circulo": 1 };

function anuncio(id, dir, voz) {
  const p = leer(`${dir}/plan.json`), m = leer(`${dir}/metricas.json`);
  const mus = JSON.stringify(m).match(/"musica":\s*"(\w+)"/)[1];
  return { id, formato: "anuncio", video: path.join(RL, dir, `${path.basename(dir).replace(/^e1-/, "")}.mp4`), voz: path.join(RL, "public", voz), musica: MUS(mus), nombre_musica: mus, vol_musica: 0.12, sidechain: true, bpm: BPM[mus],
    cortes: p.planos.slice(1).map((q) => q.ini), sfx: p.planos.slice(1).filter((q) => SFX_ANUNCIO[q.transicion]).map((q) => q.ini - 3 / p.fps) };
}
function dato(id) {
  const dir = `out/dato/${id}`, p = leer(`${dir}/plan.json`), m = leer(`${dir}/metricas.json`);
  const mus = JSON.stringify(m).match(/"musica":\s*"(\w+)"/)[1];
  const sfx = [0, ...p.planos.slice(1).filter((q) => SFX_DATO[q.transicion]).map((q) => q.ini - 0.1),
    ...p.planos.filter((q) => q.visual === "numero-grande").map((q) => q.ini + (q.i === 0 ? q.dur * 0.25 : q.dur * 0.5)),
    ...p.planos.filter((q) => q.visual === "veredicto").map((q) => q.ini + 0.2),
    ...p.planos.filter((q) => q.sello).map((q) => q.ini + (q.sello_t ?? 0.2))];
  const rev = p.planos.find((q) => q.rol === "revelacion");
  if (rev && rev.ini > 1.2) sfx.push(rev.ini - 1);
  return { id, formato: "dato", video: path.join(RL, dir, `${id}.mp4`), musica: MUS(mus), nombre_musica: mus, vol_musica: 0.55, sidechain: false, bpm: BPM[mus], cortes: p.planos.slice(1).map((q) => q.ini), sfx };
}
function pro3d(id) {
  const dir = `out/pro3d/${id}`, p = leer(`${dir}/props.json`), m = leer(`${dir}/metricas.json`);
  const mus = JSON.stringify(m).match(/"musica":\s*"(\w+)"/)[1];
  return { id, formato: "anuncio-pro-3d", video: path.join(RL, dir, `${id}.mp4`), voz: path.join(RL, "public", p.audio.voz), musica: MUS(mus), nombre_musica: mus, vol_musica: 0.32, sidechain: true, bpm: BPM[mus],
    cortes: p.plan.planos.slice(1).map((q) => q.ini), sfx: p.audio.sfx.map((s) => s.f / p.plan.fps) };
}
function historia(id) {
  const dir = `out/historia25d/${id}`, r = leer(`${dir}/reporte-render.json`);
  return { id, formato: "historia", video: path.join(RL, dir, `${id}.mp4`), voz: path.join(RL, "public-historia25d", "voces", `${id}.mp3`), musica: MUS("ambiente", "public-historia25d"), nombre_musica: "ambiente", vol_musica: 0.12, sidechain: false, bpm: null,
    cortes: (r.transiciones ?? []).map((t) => t.t), sfx: [] };
}

const lista = [
  dato("gatos-vision"), dato("hojas-verdes"),
  anuncio("05-salsa", "out/anuncio/lote-c/05-salsa", "voz-05-salsa.mp3"),
  anuncio("01-trasteo", "out/anuncio/e1-01-trasteo", "voz-01-trasteo.mp3"),
  pro3d("pro3d-celulares"),
  historia("arepas-amparo"), historia("tamales-rubiela"),
];
const filas = [];
for (const c of lista) {
  const cfg = path.join(DOCS, `${c.id}.cfg.json`), out = path.join(DOCS, `${c.id}-${sufijo}.json`);
  fs.writeFileSync(cfg, JSON.stringify(c, null, 2));
  const r = spawnSync("python", ["-I", path.join(AQUI, "medir-audio.py"), cfg, out], { encoding: "utf8" });
  if (r.status !== 0) { console.error(c.id, r.stderr.slice(-800)); continue; }
  fs.rmSync(cfg);
  const m = { ...JSON.parse(fs.readFileSync(out, "utf8")), formato: c.formato, musica: c.nombre_musica };
  fs.writeFileSync(out, JSON.stringify(m, null, 2));
  filas.push(m);
  console.log(c.id, "ok");
}
const f = (v, d = 1) => (v === null || v === undefined ? "—" : typeof v === "number" ? v.toFixed(d).replace(".", ",") : v);
const md = [
  `# Mediciones de audio (${sufijo})`, "",
  "| Video | Formato | Música | LUFS | LRA | Pico real dBTP | Clip | Voz sobre música (LU) | Ducking (dB) | Peor banda voz/música | Efectos/s | Capas máx | Cortes en pulso | Mono: pérdida dB |",
  "|---|---|---|--:|--:|--:|--:|--:|--:|---|--:|--:|--:|--:|",
  ...filas.map((m) => {
    const b = m.bandas_voz_sobre_musica_db ? Object.entries(m.bandas_voz_sobre_musica_db).sort((a, b) => a[1] - b[1])[0] : null;
    return `| ${m.id} | ${m.formato} | ${m.musica} | ${f(m.lufs)} | ${f(m.lra)} | ${f(m.pico_dbtp)} | ${m.clipping_muestras} | ${f(m.voz_sobre_musica_lu)} | ${f(m.ducking_db)} | ${b ? `${b[0]}: ${f(b[1])} dB` : "—"} | ${f(m.sfx_por_segundo, 2)} | ${m.sfx_capas_max ?? "—"} | ${m.cortes_en_pulso ? m.cortes_en_pulso.pct_a_70ms + " %" : "sin pulso"} | ${f(m.mono?.perdida_al_sumar_db, 2)} |`;
  }),
];
fs.writeFileSync(path.join(DOCS, `MEDICIONES-${sufijo}.md`), md.join("\n") + "\n");
console.log(md.join("\n"));
