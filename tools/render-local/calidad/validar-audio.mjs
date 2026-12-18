// Validador de licencias y rotación del audio (biblioteca assets/audio).
//
//   node calidad/validar-audio.mjs --ingesta
//       Revisa qué archivos del manifest ya están en la carpeta, mide su volumen (y el tempo de la
//       música con librosa) y los marca "listo"; los que faltan quedan "pendiente".
//   node calidad/validar-audio.mjs --estado
//       Resumen: cuántos listos y cuántos pendientes por grupo.
//
// Como librería (lo usa la mezcla v2 antes de mezclar):
//   validarAudio({ video, musica, sfx })  → lanza error si algún archivo no está en el manifest
//       con licencia de uso comercial en redes, o si la música es la misma del video anterior.
//   registrarUso({ video, musica, sfx, formato }) → agrega la línea a assets/audio/uso.json.
//   siguienteMusica({ animo, formato }) → la pista lista menos usada que no sea la última.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const AUDIO = path.resolve(AQUI, "../../../assets/audio");
const MANIFEST = path.join(AUDIO, "manifest.json");
const USO = path.join(AUDIO, "uso.json");
const FFMPEG = createRequire(import.meta.url)("ffmpeg-static");

export const leerManifest = () => JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const leerUso = () => (fs.existsSync(USO) ? JSON.parse(fs.readFileSync(USO, "utf8")) : []);
const norm = (p) => path.resolve(p).toLowerCase();

/** Busca un archivo de audio (ruta absoluta) en el manifest. */
export function buscar(archivo, man = leerManifest()) {
  const n = norm(archivo);
  return [...man.musica, ...man.sfx].find((x) => norm(path.join(AUDIO, x.archivo)) === n) ?? null;
}

export class AudioNoPermitido extends Error {}

export function validarAudio({ video, musica, sfx = [] }) {
  const man = leerManifest();
  const errores = [];
  for (const a of [musica, ...sfx].filter(Boolean)) {
    const e = buscar(a, man);
    if (!e) errores.push(`${path.basename(a)}: no está en assets/audio/manifest.json (¿audio de fuera de la biblioteca?)`);
    else if (!e.uso_comercial_redes) errores.push(`${path.basename(a)}: su licencia (${e.licencia}) no permite uso comercial en redes`);
    else if (!fs.existsSync(a)) errores.push(`${path.basename(a)}: está en el manifest pero el archivo no existe`);
  }
  if (musica) {
    const e = buscar(musica, man);
    const ultimo = leerUso().filter((u) => u.video !== video).at(-1);
    if (e && ultimo && ultimo.musica === e.id) errores.push(`música "${e.id}" repetida: el video anterior (${ultimo.video}) usó la misma pista`);
  }
  if (errores.length) throw new AudioNoPermitido(`Audio no permitido para ${video}:\n  - ${errores.join("\n  - ")}\nEl video NO pasa a "listo".`);
  return true;
}

export function registrarUso({ video, musica, sfx = [], formato }) {
  const man = leerManifest();
  const em = musica ? buscar(musica, man) : null;
  const uso = leerUso().filter((u) => u.video !== video);
  uso.push({ video, formato, fecha: new Date().toISOString(), musica: em?.id ?? null, atribucion: em?.atribucion ?? null, sfx: [...new Set(sfx.map((s) => buscar(s, man)?.id).filter(Boolean))] });
  fs.writeFileSync(USO, JSON.stringify(uso, null, 2) + "\n");
  return em?.atribucion ?? null;
}

export function siguienteMusica({ animo, formato } = {}) {
  const man = leerManifest(), uso = leerUso();
  const ultimo = uso.at(-1)?.musica;
  const veces = (id) => uso.filter((u) => u.musica === id).length;
  const ops = man.musica.filter((m) => m.estado === "listo" && m.uso_comercial_redes && (!animo || m.animo === animo) && (!formato || !m.formato || m.formato.includes(formato)) && m.id !== ultimo);
  return ops.sort((a, b) => veces(a.id) - veces(b.id) || a.id.localeCompare(b.id))[0] ?? null;
}

function lufs(f) {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-nostats", "-i", f, "-filter_complex", "ebur128", "-f", "null", "-"], { encoding: "utf8" });
  return Number(r.stderr.slice(r.stderr.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
}
function tempo(f) {
  const py = "import sys,librosa,numpy as np\ny,sr=librosa.load(sys.argv[1],sr=22050,mono=True,duration=60)\nt,_=librosa.beat.beat_track(y=y,sr=sr)\nprint(round(float(np.atleast_1d(t)[0]),1))";
  const r = spawnSync("python", ["-I", "-c", py, f], { encoding: "utf8" });
  return r.status === 0 ? Number(r.stdout.trim()) : null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const man = leerManifest();
  if (process.argv.includes("--ingesta")) {
    // Las 3 pistas propias no van al repo (pesan ~10 MB c/u): se regeneran por fórmula si faltan.
    const prop = path.join(AUDIO, "musica/propia");
    if (["pulso", "ambiente", "tension"].some((n) => !fs.existsSync(path.join(prop, `${n}.wav`)))) {
      spawnSync(process.execPath, [path.resolve(AQUI, "../musica.mjs")], { stdio: "inherit" });
      fs.mkdirSync(prop, { recursive: true });
      for (const n of ["pulso", "ambiente", "tension"]) fs.copyFileSync(path.resolve(AQUI, "../public/musica", `${n}.wav`), path.join(prop, `${n}.wav`));
    }
    for (const x of [...man.musica, ...man.sfx]) {
      const f = path.join(AUDIO, x.archivo);
      if (!fs.existsSync(f)) { x.estado = "pendiente"; continue; }
      if (!x.uso_comercial_redes) { x.estado = "rechazado"; continue; }
      x.estado = "listo";
      x.lufs = lufs(f);
      if (man.musica.includes(x) && !x.bpm) x.bpm_medido = tempo(f);
    }
    fs.writeFileSync(MANIFEST, JSON.stringify(man, null, 2) + "\n");
  }
  const cuenta = (l) => l.reduce((a, x) => ((a[x.estado ?? "pendiente"] = (a[x.estado ?? "pendiente"] ?? 0) + 1), a), {});
  console.log("Música:", cuenta(man.musica), " Efectos:", cuenta(man.sfx));
  const pend = [...man.musica, ...man.sfx].filter((x) => (x.estado ?? "pendiente") === "pendiente");
  if (pend.length) console.log(`Pendientes de descarga (${pend.length}): ver docs/recursos-audio/lista-descargas.md`);
}
