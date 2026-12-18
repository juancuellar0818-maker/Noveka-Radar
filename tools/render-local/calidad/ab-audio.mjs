// Versiones A/B del audio de los videos revisados: A = el MP4 tal como salió; B = mismo video
// (sin recodificar) con el audio rehecho por la mezcla v2 + mapa automático de efectos.
// Sale en tools/render-local/out/calidad/ab/<id>-A.mp4 y <id>-B.mp4, y mide B con medir-audio.py
// (docs/calidad/audio/<id>-despues.json + MEDICIONES-despues.md).
// La música es la misma de A (las 3 pistas propias): la música nueva entra cuando estén las descargas.
// Uso: node calidad/ab-audio.mjs [id ...]
import fs from "node:fs";
import path from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mezclarV2 } from "../lib/mezcla-v2.mjs";
import { mapaSfx } from "../lib/mapa-sfx.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RL = path.resolve(AQUI, "..");
const OUT = path.join(RL, "out/calidad/ab");
const DOCS = path.resolve(RL, "../../docs/calidad/audio");
fs.mkdirSync(OUT, { recursive: true });
const leer = (f) => JSON.parse(fs.readFileSync(path.join(RL, f), "utf8"));
const musDe = (dir) => JSON.stringify(leer(`${dir}/metricas.json`)).match(/"musica":\s*"(\w+)"/)[1];
const PROPIA = (n) => path.resolve(RL, "../../assets/audio/musica/propia", `${n}.wav`);
const BPM = { pulso: 100, tension: 90, ambiente: null };

function historiaPlanos(id, num) {
  const r = leer(`out/historia25d/${id}/reporte-render.json`);
  let beats = [];
  try { beats = JSON.parse(execFileSync("git", ["show", `explorar/historias-2.5d:tools/render-local/storyboards/historia25d/lote15/${num}-${id}.json`], { encoding: "utf8", maxBuffer: 2 ** 26 })).beats; } catch {}
  const ts = [0, ...r.transiciones.map((t) => t.t)];
  return ts.map((t, i) => ({ ini: t, fin: ts[i + 1] ?? r.duracion_s, transicion: i ? r.transiciones[i - 1].tipo : null, que: beats[i]?.que ?? "" }));
}

const VIDEOS = {
  "gatos-vision": () => { const d = "out/dato/gatos-vision", p = leer(`${d}/plan.json`); return { formato: "dato", video: `${d}/gatos-vision.mp4`, planos: p.planos, dur: p.total, musica: PROPIA(musDe(d)), nm: musDe(d), semilla: p.semilla }; },
  "hojas-verdes": () => { const d = "out/dato/hojas-verdes", p = leer(`${d}/plan.json`); return { formato: "dato", video: `${d}/hojas-verdes.mp4`, planos: p.planos, dur: p.total, musica: PROPIA(musDe(d)), nm: musDe(d), semilla: p.semilla }; },
  "05-salsa": () => { const d = "out/anuncio/lote-c/05-salsa", p = leer(`${d}/plan.json`); return { formato: "anuncio", video: `${d}/05-salsa.mp4`, voz: "public/voz-05-salsa.mp3", planos: p.planos, dur: p.total, musica: PROPIA(musDe(d)), nm: musDe(d), semilla: p.semilla }; },
  "01-trasteo": () => { const d = "out/anuncio/e1-01-trasteo", p = leer(`${d}/plan.json`); return { formato: "anuncio", video: `${d}/01-trasteo.mp4`, voz: "public/voz-01-trasteo.mp3", planos: p.planos, dur: p.total, musica: PROPIA(musDe(d)), nm: musDe(d), semilla: p.semilla }; },
  "pro3d-celulares": () => { const d = "out/pro3d/pro3d-celulares", p = leer(`${d}/props.json`); const vis = (q) => (/chat|whatsapp|mensaje/i.test(q.frase ?? q.texto ?? "") ? "chat" : null);
    return { formato: "anuncio", video: `${d}/pro3d-celulares.mp4`, voz: `public/${p.audio.voz}`, planos: p.plan.planos.map((q, i) => ({ ...q, visual: vis(q), transicion: q.transicion ?? (i ? "corte-movimiento" : null) })), dur: p.plan.total, musica: PROPIA(musDe(d)), nm: musDe(d), semilla: 41 }; },
  "arepas-amparo": () => { const pl = historiaPlanos("arepas-amparo", 14); return { formato: "historia", video: "out/historia25d/arepas-amparo/arepas-amparo.mp4", voz: "public-historia25d/voces/arepas-amparo.mp3", planos: pl, dur: leer("out/historia25d/arepas-amparo/reporte-render.json").duracion_s, musica: PROPIA("ambiente"), nm: "ambiente", semilla: 14 }; },
  "tamales-rubiela": () => { const pl = historiaPlanos("tamales-rubiela", "02"); return { formato: "historia", video: "out/historia25d/tamales-rubiela/tamales-rubiela.mp4", voz: "public-historia25d/voces/tamales-rubiela.mp3", planos: pl, dur: leer("out/historia25d/tamales-rubiela/reporte-render.json").duracion_s, musica: PROPIA("ambiente"), nm: "ambiente", semilla: 2 }; },
};

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VIDEOS);
const resumen = [];
for (const id of ids) {
  const v = VIDEOS[id]();
  const A = path.join(OUT, `${id}-A.mp4`), B = path.join(OUT, `${id}-B.mp4`), stems = path.join(OUT, `${id}-stems`);
  fs.copyFileSync(path.join(RL, v.video), A);
  const sfx = mapaSfx({ planos: v.planos, formato: v.formato, duracion: v.dur, semilla: v.semilla });
  const t0 = Date.now();
  const m = mezclarV2({ video: A, salida: B, duracion: v.dur, voz: v.voz && path.join(RL, v.voz), musica: v.musica, sfx, semilla: v.semilla, stems, id: `${id}-B`, formato: v.formato });
  const seg = (Date.now() - t0) / 1000;
  fs.writeFileSync(path.join(OUT, `${id}-sfx.json`), JSON.stringify(sfx.map(({ t, id: sid, tipo, vol }) => ({ t, id: sid, tipo, vol })), null, 2));
  // Medición de B con los stems de la mezcla
  const cfg = { id, video: B, stem_voz: v.voz ? path.join(stems, "voz.wav") : null, stem_musica: path.join(stems, "musica.wav"), musica: v.musica, bpm: BPM[v.nm],
    cortes: v.planos.slice(1).map((q) => q.ini), sfx: sfx.map((e) => e.t), sfx_sync: sfx.filter((e) => e.tipo === "transicion").map((e) => e.t) };
  const cf = path.join(OUT, `${id}.cfg.json`), salidaJ = path.join(DOCS, `${id}-despues.json`);
  fs.writeFileSync(cf, JSON.stringify(cfg));
  const r = spawnSync("python", ["-I", path.join(AQUI, "medir-audio.py"), cf, salidaJ], { encoding: "utf8" });
  if (r.status !== 0) console.error(r.stderr.slice(-800));
  fs.rmSync(cf); fs.rmSync(stems, { recursive: true, force: true });
  const med = { ...JSON.parse(fs.readFileSync(salidaJ, "utf8")), formato: v.formato, musica: v.nm, segundos_mezcla: +seg.toFixed(1) };
  fs.writeFileSync(salidaJ, JSON.stringify(med, null, 2));
  resumen.push(med);
  console.log(`${id}: ${m.lufs} LUFS, ${m.pico_dbtp} dBTP, ${sfx.length} efectos, mezcla en ${seg.toFixed(1)} s`);
}

const f = (v, d = 1) => (v === null || v === undefined ? "—" : typeof v === "number" ? v.toFixed(d).replace(".", ",") : v);
const md = ["# Mediciones de audio (después: mezcla v2)", "",
  "| Video | Formato | Música | LUFS | LRA | Pico real dBTP | Clip | Voz sobre música (LU) | Ducking (dB) | Peor banda voz/música | Efectos/s | Capas máx | Cortes en pulso | Mono: pérdida dB | Tiempo de mezcla |",
  "|---|---|---|--:|--:|--:|--:|--:|--:|---|--:|--:|--:|--:|--:|",
  ...resumen.map((m) => { const b = m.bandas_voz_sobre_musica_db && Object.keys(m.bandas_voz_sobre_musica_db).length ? Object.entries(m.bandas_voz_sobre_musica_db).sort((a, b) => a[1] - b[1])[0] : null;
    return `| ${m.id} | ${m.formato} | ${m.musica} | ${f(m.lufs)} | ${f(m.lra)} | ${f(m.pico_dbtp)} | ${m.clipping_muestras} | ${f(m.voz_sobre_musica_lu)} | ${f(m.ducking_db)} | ${b ? `${b[0]}: ${f(b[1])} dB` : "—"} | ${f(m.sfx_por_segundo, 2)} | ${m.sfx_capas_max ?? "—"} | ${m.cortes_en_pulso ? m.cortes_en_pulso.pct_a_70ms + " %" : "sin pulso"} | ${f(m.mono?.perdida_al_sumar_db, 2)} | ${f(m.segundos_mezcla)} s |`; })];
if (ids.length === Object.keys(VIDEOS).length) fs.writeFileSync(path.join(DOCS, "MEDICIONES-despues.md"), md.join("\n") + "\n");
console.log(md.join("\n"));
