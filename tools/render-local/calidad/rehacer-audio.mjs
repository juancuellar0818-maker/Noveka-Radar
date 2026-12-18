// Paso 5.2: audio de los videos rehechos. Mezcla v2 + mapa de efectos + música NUEVA de la biblioteca
// (rotación: no repite la del video anterior; registra el uso). Reutiliza la voz ya generada (0 créditos).
// Uso: node calidad/rehacer-audio.mjs gatos-vision | 01-trasteo
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mezclarV2 } from "../lib/mezcla-v2.mjs";
import { mapaSfx } from "../lib/mapa-sfx.mjs";
import { siguienteMusica, AUDIO } from "./validar-audio.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RL = path.resolve(AQUI, "..");
const DOCS = path.resolve(RL, "../../docs/calidad/audio");
const leer = (f) => JSON.parse(fs.readFileSync(path.join(RL, f), "utf8"));
const CONF = {
  "gatos-vision": () => { const d = "out/calidad/rehecho/gatos-vision", p = leer(`${d}/plan.json`); return { formato: "dato", animo: "curioso", base: `${d}/gatos-vision.mp4`, planos: p.planos, dur: p.total, semilla: p.semilla }; },
  "01-trasteo": () => { const d = "out/anuncio/e1-01-trasteo", p = leer(`${d}/plan.json`); return { formato: "anuncio", animo: "energetico", base: `${d}/01-trasteo.mp4`, voz: "public/voz-01-trasteo.mp3", planos: p.planos, dur: p.total, semilla: p.semilla }; },
};
const id = process.argv[2], v = CONF[id]();
const mus = (process.argv[3] && JSON.parse(fs.readFileSync(path.join(AUDIO, "manifest.json"), "utf8")).musica.find((m) => m.id === process.argv[3])) || siguienteMusica({ animo: v.animo, formato: v.formato });
if (!mus) throw new Error(`Sin música lista para ${v.animo}/${v.formato}`);
const outDir = path.join(RL, "out/calidad/rehecho", id); fs.mkdirSync(outDir, { recursive: true });
const salida = path.join(outDir, `${id}-v2.mp4`), stems = path.join(outDir, "stems");
const sfx = mapaSfx({ planos: v.planos, formato: v.formato, duracion: v.dur, semilla: v.semilla });
const t0 = Date.now();
const m = mezclarV2({ video: path.join(RL, v.base), salida, duracion: v.dur, voz: v.voz && path.join(RL, v.voz), musica: path.join(AUDIO, mus.archivo), sfx, semilla: v.semilla, stems, id: `${id}-v2`, formato: v.formato, registrar: true });
const seg = (Date.now() - t0) / 1000;
const cfg = { id, video: salida, stem_voz: v.voz ? path.join(stems, "voz.wav") : null, stem_musica: path.join(stems, "musica.wav"), musica: path.join(AUDIO, mus.archivo), bpm: mus.bpm ?? null,
  cortes: v.planos.slice(1).map((q) => q.ini), sfx: sfx.map((e) => e.t), sfx_sync: sfx.filter((e) => e.tipo === "transicion").map((e) => e.t) };
const cf = path.join(outDir, "cfg.json"), sj = path.join(DOCS, `${id}-rehecho.json`);
fs.writeFileSync(cf, JSON.stringify(cfg));
const r = spawnSync("python", ["-I", path.join(AQUI, "medir-audio.py"), cf, sj], { encoding: "utf8" });
if (r.status !== 0) console.error(r.stderr.slice(-800));
fs.rmSync(cf); fs.rmSync(stems, { recursive: true, force: true });
const med = { ...JSON.parse(fs.readFileSync(sj, "utf8")), musica: mus.id, atribucion: m.atribucion ?? mus.atribucion, segundos_mezcla: +seg.toFixed(1) };
fs.writeFileSync(sj, JSON.stringify(med, null, 2));
console.log(JSON.stringify({ id, musica: mus.id, lufs: m.lufs, pico: m.pico_dbtp, efectos: sfx.length, voz_sobre_musica_lu: med.voz_sobre_musica_lu, ducking_db: med.ducking_db, mono: med.mono?.perdida_al_sumar_db, mezcla_s: seg.toFixed(1), atribucion: med.atribucion }, null, 1));
