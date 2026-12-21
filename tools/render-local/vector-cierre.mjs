// Cierre de un video vectorial: mezcla de audio (sin gastar créditos), pruebas que bloquean y material de revisión.
//   node vector-cierre.mjs <carpeta del video> --vuelta=N [--voz=<carpeta>] [--ref=<mp4 de referencia local>]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { FFMPEG, mezclarV2 } from "./lib/mezcla-v2.mjs";
const AQUI = import.meta.dirname, args = process.argv.slice(2), opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const leer = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "")), AUDIO = path.resolve(AQUI, "../../assets/audio");
const v = leer(path.join(path.resolve(args[0]), "video.json")), out = path.join(AQUI, "out/vector", v.id), plan = leer(path.join(out, "plan.json")), n = opt("vuelta") ?? "0", dv = path.join(out, `vuelta-${n}`);
fs.mkdirSync(dv, { recursive: true });
const man = leer(path.join(AUDIO, "manifest.json")), todo = Object.values(man).filter(Array.isArray).flat(), arch = (id) => { const e = todo.find((x) => x.id === id); if (!e) throw new Error(`sin licencia registrada: ${id}`); return path.join(AUDIO, e.archivo); };
const FAM = { whoosh: ["propio/whoosh-01", "propio/whoosh-02", "propio/whoosh-03", "propio/whoosh-05", "propio/whoosh-06"], whip: ["propio/whoosh-04", "propio/whoosh-01"], zoom: ["propio/zoom-in"], brillo: ["propio/brillo"], reverso: ["propio/reverso-1"], pop: ["propio/pop-1", "propio/pop-2", "propio/pop-3", "propio/pop-4"], tick: ["propio/tick-1", "propio/tick-2", "propio/tick-3"], contador: ["propio/contador-subida"], riser: ["propio/riser-1", "propio/riser-2"], impacto: ["propio/impacto-1", "propio/impacto-2", "propio/impacto-3"], remate: ["propio/remate-1", "propio/remate-2"] };
const PRI = { impacto: 4, remate: 5, riser: 3, contador: 3 }, giro = {}, sfx = plan.escenas.flatMap((e) => e.sonidos).map((s) => { const L = FAM[s.fam], i = (giro[s.fam] = (giro[s.fam] ?? -1) + 1); return { t: s.t, vol: s.vol, prioridad: PRI[s.fam] ?? 2, archivo: arch(L[i % L.length]) }; });
const voz = opt("voz") ? path.join(path.resolve(opt("voz")), "voz.mp3") : undefined, final = path.join(dv, `${v.id}-v${n}.mp4`);
const mix = mezclarV2({ video: path.join(out, `${v.id}-mudo.mp4`), salida: final, duracion: plan.total, voz, musica: arch(v.musica), sfx, semilla: v.semilla, bajoVozLU: 18, musicaSinVozLufs: -18, stems: path.join(dv, "stems"), id: v.id });
fs.writeFileSync(path.join(dv, "mezcla.json"), JSON.stringify({ ...mix, sfx: sfx.map((s) => [+s.t.toFixed(2), path.basename(s.archivo), s.vol]) }, null, 1));
fs.copyFileSync(path.join(out, "render.json"), path.join(dv, "render.json")); fs.copyFileSync(path.join(out, "plan.json"), path.join(dv, "plan.json"));
console.log("Audio:", JSON.stringify(mix));
const r = spawnSync("python", [path.resolve(AQUI, "../../.claude/skills/diseno-datos/scripts/revisar.py"), FFMPEG, final, dv, opt("ref") ?? ""], { stdio: "inherit" });
process.exit(r.status);
