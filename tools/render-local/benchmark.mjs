// Benchmark de render 3D local (Fase 1A). Windows, macOS y Linux.
// Uso:  npm run benchmark
//       npm run benchmark -- --gl=angle,vulkan --concurrencia=1,2 --segundos=3
//       npm run benchmark -- --incluir-software      (agrega la opción por CPU, lenta)
//       npm run benchmark -- --solo-revisar=out\bench-angle-c1.mp4   (no renderiza: solo revisa un MP4 ya hecho)
//       npm run benchmark -- --chrome="C:\ruta\chrome.exe"  (opcional; si no, Remotion baja su Chrome)
// Imprime un JSON y lo guarda en resultados/benchmark-<fecha>.json. Pega ese JSON en el chat.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, RenderInternals, selectComposition } from "@remotion/renderer";
import { execFile, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(AQUI, "out");
const RES = path.join(AQUI, "resultados");
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(RES, { recursive: true });

// ── Argumentos ──
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.length ? v.join("=") : true];
  }),
);
const SEG = Number(args.segundos ?? 3);
const FPS = 30;
const FRAMES = Math.round(SEG * FPS);
const SOLO = typeof args["solo-revisar"] === "string" ? path.resolve(args["solo-revisar"]) : null;
const textoLog = (l) => (typeof l.text === "function" ? l.text() : String(l.text ?? ""));
let CHROME = typeof args.chrome === "string" ? args.chrome : process.env.REMOTION_CHROME || null;

const porDefecto = {
  win32: [["angle", 1], ["angle", 2], ["angle", 4], ["vulkan", 1]],
  darwin: [["angle", 1], ["angle", 2]],
  linux: [["angle", 1], ["angle-egl", 1], ["egl", 1], ["vulkan", 1]],
}[process.platform] ?? [["angle", 1]];
let matriz = porDefecto;
if (typeof args.gl === "string") {
  const gls = args.gl.split(",");
  const cs = String(args.concurrencia ?? "1").split(",").map(Number);
  matriz = gls.flatMap((g) => cs.map((c) => [g, c]));
}
if (args["incluir-software"]) matriz.push(["swangle", 1]);

// ── Sistema y GPU ──
const ejecutar = (cmd, a, ms = 8000) =>
  new Promise((res) => execFile(cmd, a, { timeout: ms, windowsHide: true }, (e, so) => res(e ? null : String(so))));

async function gpus() {
  const nv = await ejecutar("nvidia-smi", ["--query-gpu=name,memory.total,driver_version", "--format=csv,noheader,nounits"]);
  if (nv) return nv.trim().split(/\r?\n/).map((l) => { const [nombre, mem, driver] = l.split(",").map((s) => s.trim()); return { nombre, vram_total_mb: Number(mem), driver, fuente: "nvidia-smi" }; });
  if (process.platform === "win32") {
    const ps = await ejecutar("powershell", ["-NoProfile", "-Command", "Get-CimInstance Win32_VideoController | ForEach-Object { $_.Name + '|' + $_.DriverVersion }"]);
    if (ps) return ps.trim().split(/\r?\n/).filter(Boolean).map((l) => { const [nombre, driver] = l.split("|"); return { nombre: nombre.trim(), driver: (driver || "").trim(), fuente: "Win32_VideoController" }; });
  }
  if (process.platform === "darwin") {
    const sp = await ejecutar("system_profiler", ["SPDisplaysDataType"]);
    if (sp) return [...sp.matchAll(/Chipset Model: (.+)/g)].map((m) => ({ nombre: m[1].trim(), fuente: "system_profiler" }));
  }
  if (process.platform === "linux") {
    const ls = await ejecutar("lspci", []);
    if (ls) return ls.split("\n").filter((l) => /VGA|3D|Display/.test(l)).map((l) => ({ nombre: l.replace(/^\S+\s/, "").trim(), fuente: "lspci" }));
  }
  return [];
}
async function vramUsadaMb() {
  const nv = await ejecutar("nvidia-smi", ["--query-gpu=memory.used", "--format=csv,noheader,nounits"], 3000);
  if (!nv) return null;
  return nv.trim().split(/\r?\n/).reduce((a, l) => a + Number(l), 0);
}
const ramUsadaGb = () => (os.totalmem() - os.freemem()) / 2 ** 30;

// Muestreo de RAM del sistema (cada 250 ms) y VRAM (cada 500 ms, solo NVIDIA) mientras corre algo.
function monitor() {
  const m = { ramPico: ramUsadaGb(), vramPico: null, parar: null };
  const t1 = setInterval(() => { m.ramPico = Math.max(m.ramPico, ramUsadaGb()); }, 250);
  let vivo = true;
  (async () => {
    while (vivo) {
      const v = await vramUsadaMb();
      if (v != null) m.vramPico = Math.max(m.vramPico ?? 0, v);
      await new Promise((r) => setTimeout(r, 500));
    }
  })();
  m.parar = () => { vivo = false; clearInterval(t1); };
  return m;
}

// ── Decodificar cuadros a miniatura gris 56×96 con el ffmpeg que trae Remotion ──
const Wd = 56, Hd = 96;
async function decodificar(archivo) {
  // callFf corre el ffmpeg de Remotion con su carpeta como cwd: la ruta debe ser absoluta.
  const r = await RenderInternals.callFf({
    bin: "ffmpeg",
    args: ["-v", "error", "-i", path.resolve(archivo), "-vf", `scale=${Wd}:${Hd},format=gray`, "-c:v", "rawvideo", "-f", "avi", "-"],
    indent: false, logLevel: "error", binariesDirectory: null, cancelSignal: undefined,
    options: { encoding: null, maxBuffer: 2 ** 30 },
  });
  const avi = Buffer.from(r.stdout);
  const cuadros = [];
  for (let i = avi.indexOf("movi"); i >= 0 && i + 8 <= avi.length; ) {
    const tag = avi.toString("latin1", i, i + 4);
    if (tag === "00dc" || tag === "00db") {
      const size = avi.readUInt32LE(i + 4);
      if (size === Wd * Hd) cuadros.push(avi.subarray(i + 8, i + 8 + size));
      else if (size === 0 && cuadros.length) cuadros.push(cuadros[cuadros.length - 1]);
      i += 8 + size + (size % 2);
    } else i = avi.indexOf("00d", i + 1);
  }
  return cuadros;
}
const dif = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / a.length; };
const hash = (b) => crypto.createHash("sha1").update(b).digest("hex").slice(0, 12);

async function revisar(salida) {
  const r = {};
  // Revisión de cuadros: repetidos (hash igual o casi igual al anterior), saltos y rotos contra la referencia.
  // El AVI puede traer un cuadro de más al final (copia del último): se revisan solo los del video.
  const cuadros = (await decodificar(salida)).slice(0, FRAMES);
  const difs = cuadros.slice(1).map((c, i) => dif(c, cuadros[i]));
  const maxDif = Math.max(0, ...difs);
  const repetidos = [];
  const saltos = [];
  cuadros.forEach((c, i) => {
    if (i === 0) return;
    if (hash(c) === hash(cuadros[i - 1]) || difs[i - 1] < 0.05) repetidos.push(i);
    // La cámara se mueve suave: un cambio de más de 12 (de 255) entre dos cuadros seguidos es un cuadro roto.
    if (difs[i - 1] > 12) saltos.push(i);
  });
  const rotos = REF_FRAMES.filter((f) => referencias[f] && cuadros[f] && dif(cuadros[f], referencias[f]) > 10);
  r.cuadros = cuadros.length;
  r.cuadros_repetidos = repetidos.length;
  r.cambio_maximo_entre_cuadros = +maxDif.toFixed(1);
  r.saltos_bruscos = saltos.length;
  r.cuadros_rotos_vs_referencia = `${rotos.length} de ${REF_FRAMES.filter((f) => referencias[f]).length}`;
  r.mosaico_o_rotos = rotos.length > 0 || saltos.length > 0;
  r.veredicto = r.mosaico_o_rotos ? "FALLA: cuadros rotos o en mosaico" : repetidos.length > 2 ? "REVISAR: cuadros repetidos" : "OK";
  if (saltos.length) r.primeros_saltos_en_cuadro = saltos.slice(0, 5);
  return r;
}

// ── Principal ──
const t0 = Date.now();
// El Chrome de Remotion se prepara aquí y no con ensureBrowser(): en Windows con Node reciente,
// ensureBrowser() descargaba el zip y se quedaba colgado al descomprimirlo (extract-zip 2.0.1).
// Aquí se descarga con fetch y se descomprime con tar/unzip del sistema. Si quedó un zip o una
// carpeta a medias de un intento anterior, se reutiliza o se limpia.
async function prepararChrome() {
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
if (!CHROME) {
  console.error("Preparando el Chrome de Remotion...");
  CHROME = await prepararChrome();
  console.error(`Chrome listo: ${CHROME}`);
}
console.error("Empaquetando la escena...");
const serveUrl = await bundle({ entryPoint: path.join(AQUI, "src", "index.tsx") });
const tBundle = (Date.now() - t0) / 1000;
const inputProps = { duracion: FRAMES };

// Referencia: 5 cuadros sueltos con "angle" en una sola pestaña (la opción que no hizo mosaico en la nube).
// Sirven para detectar cuadros rotos en las demás opciones.
const REF_FRAMES = [0.1, 0.3, 0.5, 0.7, 0.9].map((x) => Math.round(FRAMES * x));
const referencias = {};
let glReferencia = "angle";
const gpuReferencia = new Set();
for (const gl of ["angle", "swiftshader"]) {
  try {
    const comp = await selectComposition({ serveUrl, id: "Benchmark3D", inputProps, chromiumOptions: { gl }, browserExecutable: CHROME });
    for (const f of REF_FRAMES) {
      const png = path.join(OUT, `ref-${f}.png`);
      await renderStill({ composition: comp, serveUrl, output: png, frame: f, inputProps, chromiumOptions: { gl }, browserExecutable: CHROME, imageFormat: "png",
        onBrowserLog: (l) => { const m = /NOVEKA_GPU (.*)/.exec(textoLog(l)); if (m) gpuReferencia.add(m[1]); } });
      referencias[f] = (await decodificar(png))[0];
    }
    glReferencia = gl;
    break;
  } catch (e) {
    console.error(`No se pudo hacer la referencia con ${gl}: ${e.message.split("\n")[0]}`);
  }
}

const sistema = {
  so: `${os.type()} ${os.release()} (${process.platform}/${process.arch})`,
  cpu: os.cpus()[0]?.model?.trim(),
  hilos_cpu: os.cpus().length,
  ram_total_gb: +(os.totalmem() / 2 ** 30).toFixed(1),
  node: process.version,
  remotion: "4.0.242",
};
const gpuDetectada = await gpus();
const resultados = [];

if (SOLO) {
  const r = { revisado: SOLO, ...(await revisar(SOLO)) };
  console.log(JSON.stringify({ referencia_hecha_con: glReferencia, gpu_referencia: [...gpuReferencia], ...r }, null, 2));
  process.exit(0);
}

for (const [gl, conc] of matriz) {
  const salida = path.join(OUT, `bench-${gl}-c${conc}.mp4`);
  const r = { gl, concurrencia: conc, ok: false };
  console.error(`\nRender: gl=${gl}, concurrencia=${conc} (${SEG} s de video)...`);
  const ramAntes = ramUsadaGb();
  const vramAntes = await vramUsadaMb();
  const gpuNav = new Set();
  const mon = monitor();
  const ti = Date.now();
  try {
    const comp = await selectComposition({ serveUrl, id: "Benchmark3D", inputProps, chromiumOptions: { gl }, browserExecutable: CHROME });
    await renderMedia({
      composition: comp, serveUrl, codec: "h264", outputLocation: salida, inputProps,
      chromiumOptions: { gl }, concurrency: conc, browserExecutable: CHROME, overwrite: true,
      onBrowserLog: (l) => { const m = /NOVEKA_GPU (.*)/.exec(textoLog(l)); if (m) gpuNav.add(m[1]); },
      onProgress: ({ renderedFrames }) => { if (renderedFrames % 15 === 0) process.stderr.write(`  ${renderedFrames}/${FRAMES}\r`); },
    });
    const seg = (Date.now() - ti) / 1000;
    mon.parar();
    r.ok = true;
    r.gpu_en_el_navegador = [...gpuNav];
    r.usa_gpu = [...gpuNav].some((g) => !/swiftshader|llvmpipe|software|basic render/i.test(g));
    r.segundos_render = +seg.toFixed(1);
    r.segundos_render_por_segundo_de_video = +(seg / SEG).toFixed(2);
    r.ram_sistema_pico_gb = +mon.ramPico.toFixed(2);
    r.ram_aumento_gb = +(mon.ramPico - ramAntes).toFixed(2);
    r.vram_pico_mb = mon.vramPico;
    r.vram_aumento_mb = mon.vramPico != null && vramAntes != null ? mon.vramPico - vramAntes : null;
    r.mp4_mb = +(fs.statSync(salida).size / 2 ** 20).toFixed(2);

    Object.assign(r, await revisar(salida));
  } catch (e) {
    mon.parar();
    r.error = String(e.message || e).split("\n").slice(0, 3).join(" | ");
    if (!resultados.some((x) => x.detalle_error)) r.detalle_error = String(e.stack || "").split("\n").slice(0, 8).join(" | ");
    r.veredicto = "FALLA: no renderizó";
  }
  resultados.push(r);
  console.error(`  -> ${r.veredicto}${r.segundos_render_por_segundo_de_video ? `, ${r.segundos_render_por_segundo_de_video} s por segundo de video` : ""}`);
}

const buenos = resultados.filter((r) => r.veredicto === "OK").sort((a, b) => a.segundos_render - b.segundos_render);
const informe = {
  fecha: new Date().toISOString(),
  sistema,
  gpu_detectada: gpuDetectada,
  escena: { resolucion: "1080x1920", fps: FPS, segundos: SEG, cuadros: FRAMES, contenido: "ficha de vidrio con glow (bloom), 4 fichas de metal, 700 partículas, profundidad de campo, viñeta, cámara en dolly y órbita" },
  segundos_empaquetado: +tBundle.toFixed(1),
  referencia_hecha_con: glReferencia,
  gpu_de_la_referencia: [...gpuReferencia],
  resultados,
  recomendacion: buenos[0]
    ? { gl: buenos[0].gl, concurrencia: buenos[0].concurrencia, segundos_render_por_segundo_de_video: buenos[0].segundos_render_por_segundo_de_video, usa_gpu: buenos[0].usa_gpu }
    : "Ninguna opción salió OK: pega este JSON en el chat.",
};
const archivo = path.join(RES, `benchmark-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "")}.json`);
fs.writeFileSync(archivo, JSON.stringify(informe, null, 2));
console.log(JSON.stringify(informe, null, 2));
console.error(`\nGuardado en ${archivo}. Pega el JSON de arriba en el chat. Los videos de prueba quedaron en ${OUT}.`);
