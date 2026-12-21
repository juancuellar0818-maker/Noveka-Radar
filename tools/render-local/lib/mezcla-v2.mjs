// Mezcla de audio v2 (receta de calidad, dic 2026). Arma TODO el audio fuera de Remotion a partir
// de stems: voz pulida + efectos del mapa automático + música con ducking y recorte de 1–4 kHz,
// y lo masteriza a -14 LUFS integrados con pico real <= -1 dBTP. El video no se recodifica.
//
//   voz:     pasa-altos 80 Hz, de-esser suave, compresión 2,5:1, -2 dB en 250 Hz, +2 dB en 3,2 kHz
//   música:  queda ~20 LU por debajo de la voz mientras habla (rango 18–22), ducking 6–10 dB con la
//            voz como guía, -4 dB centrado en 2,5 kHz (1–4 kHz) y -3 dB en 180 Hz, fundidos de entrada
//            (0,6 s) y salida (1,5 s). Sin voz (datos curiosos) la música lleva el peso.
//   efectos: máx. 3 capas a la vez, variación aleatoria de tono (±4 %) y volumen (±2 dB) con semilla,
//            reverberación corta en los que van "lejos".
//   máster:  loudnorm en dos pasadas (lineal) a -14 LUFS, TP -1,5 dBTP.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { validarAudio, registrarUso } from "../calidad/validar-audio.mjs";

const require = createRequire(import.meta.url);
export const FFMPEG = require("ffmpeg-static");

function correr(args) {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 2 ** 28, windowsHide: true });
  if (r.status !== 0) throw new Error(r.stderr.slice(-1500));
  return r.stderr;
}
export function lufsDe(archivo) {
  const log = correr(["-i", archivo, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]);
  const s = log.slice(log.lastIndexOf("Summary:"));
  return { lufs: Number(s.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]), pico_dbtp: Number(s.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]) };
}
/** LUFS de un archivo después de pasar por un filtro (sin escribir nada a disco). */
export function lufsFiltrado(archivo, filtro) {
  const log = correr(["-i", archivo, "-af", `${filtro},ebur128`, "-f", "null", "-"]);
  return Number(log.slice(log.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
}
function azar(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const CADENA_VOZ = "highpass=f=80,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=2";
export const EQ_MUSICA = "highpass=f=45,extrastereo=m=0.6,equalizer=f=180:t=q:w=1:g=-3,equalizer=f=2500:t=o:w=1.6:g=-4";

/** Deja como máximo `capas` efectos sonando a la vez (prioridad mayor gana). */
export function limitarCapas(sfx, capas = 3, ventana = 0.5) {
  const orden = [...sfx].sort((a, b) => (b.prioridad ?? 1) - (a.prioridad ?? 1));
  const ok = [];
  for (const e of orden) if (ok.filter((o) => Math.abs(o.t - e.t) < ventana).length < capas) ok.push(e);
  return ok.sort((a, b) => a.t - b.t);
}

/**
 * @param {object} o
 * @param {string} o.video       MP4 de entrada (se copia su video)
 * @param {string} o.salida      MP4 de salida
 * @param {number} o.duracion    segundos
 * @param {string} [o.voz]       archivo de voz
 * @param {number} [o.vozDesde]  segundo en que entra la voz
 * @param {number} [o.musicaDesde] segundo de la pista en que arranca (para cuadrar cortes con el pulso)
 * @param {string} o.musica      archivo de música (se repite si es corta)
 * @param {Array<{t:number,archivo:string,vol?:number,lejos?:boolean,prioridad?:number}>} [o.sfx]
 * @param {Array<[number,number]>} [o.musicaCurva] volumen de la música en dB por segundo
 * @param {number} [o.capas] efectos a la vez (3)
 * @param {number|null} [o.techoDb] limitador final en dB (sin él el AAC puede pasar de -1 dBTP)
 * @param {number} [o.semilla]
 * @param {number} [o.bajoVozLU] cuántos LU queda la música bajo la voz (18–22)
 */
export function mezclarV2({ video, salida, duracion, voz, vozDesde = 0, musicaDesde = 0, musica, sfx = [], semilla = 1, bajoVozLU = 20, musicaSinVozLufs = -17, musicaCurva = null, capas = 3, techoDb = null, stems = null, id = path.basename(salida, ".mp4"), formato = null, registrar = false }) {
  // Licencias primero: si la música o un efecto no está en el manifest con uso comercial, no se mezcla.
  validarAudio({ video: id, musica, sfx: sfx.map((e) => e.archivo) });
  const r = azar(semilla);
  // Sin música (versión para agregar un sonido en tendencia dentro de la app): silencio en su lugar.
  const ins = musica ? ["-i", video, "-stream_loop", "-1", ...(musicaDesde ? ["-ss", musicaDesde.toFixed(3)] : []), "-i", musica] : ["-i", video, "-f", "lavfi", "-t", duracion.toFixed(3), "-i", "anullsrc=r=48000:cl=stereo"];
  const f = [];
  const musLufs = !musica ? 0 : lufsFiltrado(musica, `aresample=48000,aformat=channel_layouts=stereo,${voz ? EQ_MUSICA : EQ_MUSICA.replace(",equalizer=f=2500:t=o:w=1.6:g=-4", "")}`);
  let gMus, vozLufs = null;
  const D = duracion.toFixed(3);
  if (voz) {
    vozLufs = lufsFiltrado(voz, `aresample=48000,aformat=channel_layouts=stereo,${CADENA_VOZ}`); // voz ya pulida
    // Antes del ducking la música va DUCK dB más arriba: así, mientras habla, queda bajoVozLU debajo.
    // DUCK = reducción medida del sidechain con estos ajustes (9–10 dB con voz de ElevenLabs).
    const DUCK = 8;
    gMus = musica ? vozLufs - bajoVozLU + DUCK - musLufs : 0;
    ins.push("-i", voz);
    f.push(`[2:a]aresample=48000,aformat=channel_layouts=stereo,${CADENA_VOZ},adelay=${Math.round(vozDesde * 1000)}:all=1,apad=whole_dur=${D},atrim=0:${D},asplit=2[voz][guia]`);
    f.push(`[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${D},${EQ_MUSICA},volume=${gMus.toFixed(2)}dB[m0]`);
    // ratio 4: 6–10 dB de reducción con voz a nivel normal, vuelve en 350 ms
    f.push(`[m0][guia]sidechaincompress=threshold=0.02:ratio=4:attack=40:release=350:knee=4:makeup=1[m1]`);
  } else {
    gMus = musica ? musicaSinVozLufs - musLufs : 0;
    f.push(`[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${D},${EQ_MUSICA.replace(",equalizer=f=2500:t=o:w=1.6:g=-4", "")},volume=${gMus.toFixed(2)}dB[m1]`);
  }
  // Curva de volumen de la música [[segundo, dB], …] para que respire cuando no hay voz.
  if (musicaCurva) { const e = musicaCurva.slice(1).reduceRight((r, [t, d], i) => { const [t0, d0] = musicaCurva[i]; return `if(lt(t,${t.toFixed(2)}),${d0}+(${d - d0})*(t-${t0.toFixed(2)})/${Math.max(0.01, t - t0).toFixed(2)},${r})`; }, String(musicaCurva.at(-1)[1])); f.push(`[m1]volume='pow(10,(${e})/20)':eval=frame[m1c]`); }
  f.push(`[${musicaCurva ? "m1c" : "m1"}]afade=t=in:st=0:d=0.6,afade=t=out:st=${Math.max(0, duracion - 1.5).toFixed(2)}:d=1.5[mus]`);

  const efectos = limitarCapas(sfx, capas);
  const base = voz ? 3 : 2;
  efectos.forEach((e, k) => {
    ins.push("-i", e.archivo);
    const tono = 1 + (r() - 0.5) * 0.08, gdb = (e.vol ?? -12) + (r() - 0.5) * 4;
    const lejos = e.lejos ? ",aecho=0.8:0.5:40|70:0.25|0.15,lowpass=f=6000" : "";
    f.push(`[${base + k}:a]aformat=channel_layouts=stereo,asetrate=${Math.round(48000 * tono)},aresample=48000${lejos},volume=${gdb.toFixed(1)}dB,adelay=${Math.max(0, Math.round(e.t * 1000))}:all=1[s${k}]`);
  });
  const extraMap = [];
  if (stems) {
    fs.mkdirSync(stems, { recursive: true });
    if (voz) { f.push("[voz]asplit=2[vozM][vozS]"); extraMap.push("-map", "[vozS]", "-c:a", "pcm_f32le", path.join(stems, "voz.wav")); }
    f.push("[mus]asplit=2[musM][musS]"); extraMap.push("-map", "[musS]", "-c:a", "pcm_f32le", path.join(stems, "musica.wav"));
  }
  const entradas = [...(voz ? [stems ? "[vozM]" : "[voz]"] : []), stems ? "[musM]" : "[mus]", ...efectos.map((_, k) => `[s${k}]`)];
  f.push(`${entradas.join("")}amix=inputs=${entradas.length}:normalize=0:duration=longest,atrim=0:${D}[mx]`);

  // Pasada 1: medir para el loudnorm lineal
  const tmpWav = salida + ".pre.wav";
  correr(["-y", ...ins, "-filter_complex", f.join(";"), "-map", "[mx]", "-c:a", "pcm_f32le", "-ar", "48000", tmpWav, ...extraMap]);
  const log = correr(["-i", tmpWav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]);
  const j = JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1));
  const ln = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
  const tmp = salida + ".tmp.mp4";
  correr(["-y", "-i", video, "-i", tmpWav, "-filter_complex", `[1:a]${ln}${techoDb === null ? "" : `,aresample=192000,alimiter=limit=${Math.pow(10, techoDb / 20).toFixed(4)}:attack=2:release=60:level=false`},aresample=48000[out]`, "-map", "0:v", "-map", "[out]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", D, tmp]);
  fs.rmSync(tmpWav, { force: true });
  fs.renameSync(tmp, salida);
  const atribucion = registrar ? registrarUso({ video: id, musica, sfx: efectos.map((e) => e.archivo), formato }) : null;
  return { ...lufsDe(salida), atribucion, voz_lufs: vozLufs, musica_lufs: musLufs, ganancia_musica_db: +gMus.toFixed(2), efectos: efectos.length };
}
