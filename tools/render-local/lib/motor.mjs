// Utilidades compartidas del render local: Chrome de Remotion, empaquetado y render con GPU.
// Las usan worker.mjs (planos únicos) y benchmark.mjs.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const AQUI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Del benchmark de la Fase 1A en la RTX 4060 (2026-12-10): angle con 4 pestañas fue lo más rápido
// sin cuadros rotos (2,7 s de render por segundo de video, 3,8 GB de VRAM).
export const GL = process.env.NOVEKA_GL || "angle";
export const CONCURRENCIA = Number(process.env.NOVEKA_CONCURRENCIA || 4);

export async function prepararChrome() {
  const require = createRequire(import.meta.url);
  const { getRevisionInfo } = require("@remotion/renderer/dist/browser/BrowserFetcher.js");
  const info = getRevisionInfo();
  const exe = info.executablePath;
  // Un intento anterior pudo dejar el .exe a medio escribir (en Windows da "spawn EFTYPE"):
  // solo se confía en él si arranca y responde a --version.
  const arranca = () => {
    if (!fs.existsSync(exe)) return false;
    // Solo importa que Windows lo acepte como programa: si arranca (aunque no termine en 20 s), sirve.
    const r = spawnSync(exe, ["--no-sandbox", "--version"], { encoding: "utf8", windowsHide: true, timeout: 20000 });
    const tiempo = r.error && r.error.code === "ETIMEDOUT";
    if (!tiempo && (r.error || r.status !== 0)) {
      console.error(`El Chrome que había no arranca (${r.error?.code || r.signal || "salida " + r.status}): se reinstala.`);
      return false;
    }
    console.error(`Chrome verificado${r.stdout ? ": " + String(r.stdout).trim() : ""}`);
    return true;
  };
  if (arranca()) return exe;
  const carpeta = path.dirname(info.folderPath);
  const zip = path.join(carpeta, info.url.split("/").pop());
  fs.mkdirSync(carpeta, { recursive: true });
  for (let intento = 1; intento <= 2; intento++) {
    if (fs.existsSync(info.folderPath)) fs.rmSync(info.folderPath, { recursive: true, force: true });
    if (!fs.existsSync(zip) || intento === 2) {
      console.error(`Descargando el Chrome de Remotion (unos 85 MB, solo la primera vez)...`);
      const res = await fetch(info.url);
      if (!res.ok) throw new Error(`No se pudo descargar Chrome (${res.status}) desde ${info.url}`);
      const total = Number(res.headers.get("content-length")) || 0;
      let bajado = 0, aviso = 0;
      const cuerpo = Readable.fromWeb(res.body);
      cuerpo.on("data", (c) => {
        bajado += c.length;
        if (total && bajado - aviso > total / 10) { aviso = bajado; process.stderr.write(`  ${Math.round((100 * bajado) / total)} %\r`); }
      });
      await pipeline(cuerpo, fs.createWriteStream(zip + ".parcial"));
      fs.renameSync(zip + ".parcial", zip);
    } else console.error("Usando el Chrome que ya se había descargado...");
    fs.mkdirSync(info.folderPath, { recursive: true });
    const intentos = process.platform === "win32"
      ? [["tar", ["-xf", zip, "-C", info.folderPath]], ["powershell", ["-NoProfile", "-Command", `Expand-Archive -LiteralPath '${zip}' -DestinationPath '${info.folderPath}' -Force`]]]
      : [["unzip", ["-q", "-o", zip, "-d", info.folderPath]], ["tar", ["-xf", zip, "-C", info.folderPath]], ["python3", ["-m", "zipfile", "-e", zip, info.folderPath]]];
    for (const [cmd, a] of intentos) {
      const r = spawnSync(cmd, a, { stdio: "ignore", windowsHide: true, timeout: 10 * 60 * 1000 });
      if (r.status === 0 && fs.existsSync(exe)) break;
    }
    if (fs.existsSync(exe) && process.platform !== "win32") fs.chmodSync(exe, 0o755);
    if (arranca()) {
      try { fs.rmSync(zip); } catch {}
      return exe;
    }
    console.error("El zip de Chrome parece dañado: se descarga otra vez.");
  }
  throw new Error("No se pudo preparar el Chrome de Remotion. Pega este error en el chat.");
}

let _chrome = null;
export async function chrome() {
  if (!_chrome) _chrome = process.env.REMOTION_CHROME || (await prepararChrome());
  return _chrome;
}

let _serve = null;
// Limpieza de temporales: cada bundle de Remotion copia TODO public/ (con los fotogramas de Blender, ~5 GB)
// a una carpeta remotion-webpack-bundle-* en %TEMP% y Remotion no la borra. Sin esto, cada render (o render caído)
// dejaba 5 GB y el disco C: se llenó (352 GB, 205 carpetas, 2026-12-10). Regla: nunca dejar bundles vivos.
const _bundles = new Set();
function borrarBundles() {
  for (const d of _bundles) { try { fs.rmSync(d, { recursive: true, force: true }); } catch {} }
  _bundles.clear();
  try { fs.rmSync(path.join(AQUI, "public", "blender"), { recursive: true, force: true }); } catch {} // los fotogramas se regeneran en cada render
}
function borrarBundlesViejos() {
  const tmp = os.tmpdir();
  for (const n of fs.readdirSync(tmp)) {
    if (!n.startsWith("remotion-webpack-bundle-")) continue;
    const p = path.join(tmp, n);
    try { if (Date.now() - fs.statSync(p).mtimeMs > 20 * 60 * 1000) fs.rmSync(p, { recursive: true, force: true }); } catch {}
  }
}
let _limpiezaLista = false;
function armarLimpieza() {
  if (_limpiezaLista) return; _limpiezaLista = true;
  borrarBundlesViejos(); // restos de renders caídos o detenidos a la fuerza
  process.on("exit", borrarBundles);
  for (const sig of ["SIGINT", "SIGTERM", "SIGBREAK"]) process.on(sig, () => { borrarBundles(); process.exit(130); });
  process.on("uncaughtException", (e) => { console.error(e); borrarBundles(); process.exit(1); });
  process.on("unhandledRejection", (e) => { console.error(e); borrarBundles(); process.exit(1); });
}
/** Empaqueta con Remotion y registra la carpeta temporal para borrarla al terminar (bien, mal o detenido). */
export async function empaquetarPublico(opciones = {}) {
  armarLimpieza();
  const publicDir = path.join(AQUI, "public");
  fs.mkdirSync(publicDir, { recursive: true });
  const url = await bundle({ entryPoint: path.join(AQUI, "src", "index.tsx"), publicDir, ...opciones });
  _bundles.add(url);
  return url;
}

export async function empaquetar() {
  if (!_serve) _serve = await empaquetarPublico();
  return _serve;
}

/**
 * Renderiza una composición. `alfa: true` saca WebM VP9 con transparencia (piezas de la librería);
 * si no, MP4 H.264 (planos opacos). Devuelve segundos de render.
 */
export async function renderizar({ id, props, salida, alfa = false, alProgreso }) {
  const serveUrl = await empaquetar();
  const browserExecutable = await chrome();
  const chromiumOptions = { gl: GL };
  const comp = await selectComposition({ serveUrl, id, inputProps: props, chromiumOptions, browserExecutable });
  const t0 = Date.now();
  await renderMedia({
    composition: comp, serveUrl, outputLocation: salida, inputProps: props, chromiumOptions, browserExecutable,
    concurrency: CONCURRENCIA, overwrite: true,
    ...(alfa ? { codec: "vp9", imageFormat: "png", pixelFormat: "yuva420p" } : { codec: "h264", crf: 18 }),
    onProgress: alProgreso ? ({ progress }) => alProgreso(progress) : undefined,
  });
  return (Date.now() - t0) / 1000;
}
