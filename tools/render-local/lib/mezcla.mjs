// Mezcla final del audio con el ffmpeg del proyecto (ffmpeg-static, dependencia npm local):
// voz + efectos (ya vienen en el MP4) + música propia debajo, con la música bajando sola cuando
// habla la voz (sidechain), fundido final y volumen normalizado a -14 LUFS (pico -1,5 dBTP).
// El video no se recodifica.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";

const require = createRequire(import.meta.url);
export const FFMPEG = require("ffmpeg-static");

function correr(args) {
  const r = spawnSync(FFMPEG, ["-hide_banner", ...args], { encoding: "utf8", maxBuffer: 2 ** 28, windowsHide: true });
  if (r.status !== 0) throw new Error(r.stderr.slice(-1500));
  return r.stderr;
}

/** Mide volumen integrado (LUFS) y pico verdadero (dBTP) de un archivo. */
export function medirLufs(archivo) {
  const log = correr(["-nostats", "-i", archivo, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]);
  const resumen = log.slice(log.lastIndexOf("Summary:"));
  const I = Number(resumen.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  const pico = Number(resumen.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  return { lufs: I, pico_dbtp: pico };
}

/** Mezcla música bajo la voz y normaliza. Devuelve la medición final. */
export function mezclar({ video, musica, salida, duracion, volMusica = 0.32 }) {
  const fin = Math.max(0, duracion - 1.2).toFixed(2);
  const filtro = [
    "[0:a]asplit=2[voz][guia]",
    `[1:a]volume=${volMusica}[m]`,
    "[m][guia]sidechaincompress=threshold=0.02:ratio=12:attack=10:release=450:makeup=1[mb]",
    "[voz][mb]amix=inputs=2:normalize=0:duration=first[mx]",
    `[mx]afade=t=out:st=${fin}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11[out]`,
  ].join(";");
  const tmp = salida + ".tmp.mp4";
  correr(["-y", "-i", video, "-i", musica, "-filter_complex", filtro, "-map", "0:v", "-map", "[out]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", tmp]);
  fs.renameSync(tmp, salida);
  return medirLufs(salida);
}
