// Genera public/ejemplos/arte/*.webp desde escenas.glsl. Requiere Playwright y ImageMagick.
// Uso: node tools/arte-plantillas/render.mjs [tamaño=1200] [escena ...]
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const dir = path.dirname(new URL(import.meta.url).pathname);
const nombres = ["sonrisa-clara", "fogon-del-penon", "barberia-don-ernesto", "patitas-felices", "la-espiga", "aura-estetica"];
const N = Number(process.argv[2] || 1200);
const cuales = process.argv.slice(3).length ? process.argv.slice(3) : nombres;
const out = process.env.SALIDA || path.join(dir, "../../public/ejemplos/arte");
fs.mkdirSync(out, { recursive: true });
const frag = fs.readFileSync(path.join(dir, "escenas.glsl"), "utf8");
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const nombre of cuales) {
  const p = await b.newPage();
  const url = await p.evaluate(async ({ frag, N, esc }) => {
    const S = N * 2, T = 400; // 2x para suavizar bordes, por baldosas
    const g = document.createElement("canvas"); g.width = g.height = T;
    const gl = g.getContext("webgl", { preserveDrawingBuffer: true });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(gl.getUniformLocation(pr, "uRes"), S, S);
    gl.uniform1i(gl.getUniformLocation(pr, "ESC"), esc);
    const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    for (let ty = 0; ty < S; ty += T) for (let tx = 0; tx < S; tx += T) {
      gl.uniform2f(gl.getUniformLocation(pr, "uOff"), tx, S - ty - T);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
      x.drawImage(g, tx / 2, ty / 2, T / 2, T / 2);
      await new Promise((r) => setTimeout(r));
    }
    return c.toDataURL("image/png");
  }, { frag, N, esc: nombres.indexOf(nombre) });
  const png = path.join("/tmp", `arte-${nombre}.png`);
  fs.writeFileSync(png, Buffer.from(url.split(",")[1], "base64"));
  execFileSync("convert", [png, "-quality", "82", path.join(out, `${nombre}.webp`)]);
  console.log(nombre);
  await p.close();
}
await b.close();
