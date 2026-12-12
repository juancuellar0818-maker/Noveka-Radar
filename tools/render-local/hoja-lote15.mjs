// Hoja del lote de 15: cuadros reales de cada MP4 al 85 % de cada beat → carpeta (luego se arma la hoja).
//   node hoja-lote15.mjs <carpeta> [id]
// Hoja del lote: un cuadro al 85 % de cada beat, una fila por video.
import fs from "node:fs"; import path from "node:path"; import { ffmpeg } from "../../render/preview/tools/ff.mjs";
import { AQUI as R } from "./lib/motor.mjs";
const dir = path.join(R, "storyboards/historia25d/lote15");
const tmp = process.argv[2]; fs.mkdirSync(tmp, { recursive: true });
const solo = process.argv[3];
const lista = [];
for (const f of fs.readdirSync(dir).sort()) {
  const sb = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  if (solo && !sb.id.includes(solo)) continue;
  const ws = sb.voz.words.map((w) => ({ ...w, a: w.start + sb.entrada, b: w.end + sb.entrada }));
  const fr = sb.beats.map((_, i) => { const x = ws.filter((w) => w.scene === i); return [x[0].a, x[x.length - 1].b]; });
  const c = fr.map((r, i) => [i ? (fr[i - 1][1] + r[0]) / 2 : 0, i < fr.length - 1 ? (r[1] + fr[i + 1][0]) / 2 : r[1] + sb.cola]);
  const mp4 = path.join(R, "out/historia25d", sb.id, sb.id + ".mp4");
  c.forEach(([a, b], i) => {
    const o = path.join(tmp, `${f.slice(0, 2)}-${String(i + 1).padStart(2, "0")}.jpg`);
    ffmpeg(["-v", "error", "-y", "-ss", String(a + 0.85 * (b - a)), "-i", mp4, "-frames:v", "1", "-vf", "scale=216:384", o]);
    lista.push(o);
  });
}
console.log(lista.length);
