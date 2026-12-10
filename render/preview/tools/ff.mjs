// ffmpeg que trae Remotion, llamado directo (sin npx ni shell: funciona con rutas con espacios en Windows).
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const plat = { win32: "win32-x64-msvc", darwin: process.arch === "arm64" ? "darwin-arm64" : "darwin-x64", linux: process.arch === "arm64" ? "linux-arm64-gnu" : "linux-x64-gnu" }[process.platform];
const dir = path.dirname(require.resolve(`@remotion/compositor-${plat}/package.json`));
const exe = path.join(dir, process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");

/** Igual que spawnSync("npx", ["remotion","ffmpeg",...args]). Las rutas de archivo se pasan absolutas. */
export function ffmpeg(args, opts = {}) {
  const abs = args.map((a) => (typeof a === "string" && /\.(mp4|mov|webm|png|wav|mp3|json)$/i.test(a) && !path.isAbsolute(a) ? path.resolve(a) : a));
  return spawnSync(exe, abs, { cwd: dir, maxBuffer: 2 ** 31 - 1, windowsHide: true, env: { ...process.env, LD_LIBRARY_PATH: dir, DYLD_LIBRARY_PATH: dir }, ...opts });
}
