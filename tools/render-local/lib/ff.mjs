// ffmpeg que trae Remotion (sin instalar nada). Rutas siempre absolutas: corre con su propia carpeta como cwd.
import { RenderInternals } from "@remotion/renderer";
import path from "node:path";

export async function ff(args, { binario = "ffmpeg" } = {}) {
  const abs = args.map((a) => (typeof a === "string" && /[\/]/.test(a) && !/^[a-z]+:\/\//i.test(a) && !a.includes("=") ? path.resolve(a) : a));
  const r = await RenderInternals.callFf({
    bin: binario, args: abs, indent: false, logLevel: "error", binariesDirectory: null, cancelSignal: undefined,
    options: { encoding: null, maxBuffer: 2 ** 31 - 1 },
  });
  return r;
}

/** Saca cuadros sueltos (PNG) de un video en los segundos dados. */
export async function cuadros(video, segundos, destinoBase, { ancho = 384, alfa = false } = {}) {
  const out = [];
  for (const s of segundos) {
    const png = `${destinoBase}-${String(s).replace(".", "_")}.png`;
    await ff(["-v", "error", "-y", ...(alfa ? ["-c:v", "libvpx-vp9"] : []), "-ss", String(s), "-i", video, "-frames:v", "1", "-vf", `scale=${ancho}:-2`, png]);
    out.push(png);
  }
  return out;
}

// Uso directo: node lib/ff.mjs cuadros <video> <salida-base> 0.5,1,2 [--alfa]
if (process.argv[2] === "cuadros") {
  const [, , , video, base, segs] = process.argv;
  const r = await cuadros(video, segs.split(",").map(Number), base, { alfa: process.argv.includes("--alfa") });
  console.log(r.join("\n"));
}
