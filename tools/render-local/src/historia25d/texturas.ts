// Texturas del set hechas en <canvas> desde cero en cada render (sin archivos guardados).
// Estilizadas y suaves, coherentes con personajes 2D: colores planos con ruido leve y bordes dibujados.
import * as THREE from "three";
import { mulberry32 } from "../comun3d";

const cache = new Map<string, THREE.Texture>();

function lienzo(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return { c, g: c.getContext("2d")! };
}
function tex(c: HTMLCanvasElement, rep: [number, number] = [1, 1], color = true) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8;
  return t;
}
function ruido(g: CanvasRenderingContext2D, w: number, h: number, semilla: number, n: number, alfa: number, tam = 3) {
  const r = mulberry32(semilla);
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${alfa * r()})` : `rgba(0,0,0,${alfa * r()})`;
    const s = tam * (0.4 + r());
    g.fillRect(r() * w, r() * h, s, s);
  }
}
function memo(k: string, f: () => THREE.Texture) {
  // Se arma una vez por pestaña de render y se reutiliza entre cuadros del mismo render (no se guarda en disco).
  if (!cache.has(k)) cache.set(k, f());
  return cache.get(k)!;
}

export function texBaldosa(a: string, b: string, semilla: number, rep: [number, number]) {
  return memo(`bal${a}${b}${rep}`, () => {
    const { c, g } = lienzo(512, 512);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 256, y * 256, 256, 256);
    }
    ruido(g, 512, 512, semilla, 2600, 0.06, 4);
    g.strokeStyle = "rgba(60,30,20,0.35)"; g.lineWidth = 5;
    for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(512, i * 256); g.stroke(); }
    return tex(c, rep);
  });
}

export function texPared(base: string, semilla: number, rep: [number, number], azulejo?: { color: string; alto: number }) {
  return memo(`par${base}${rep}${azulejo?.color}`, () => {
    const { c, g } = lienzo(512, 512);
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    ruido(g, 512, 512, semilla, 3500, 0.05, 6);
    // manchas suaves de estuco
    const r = mulberry32(semilla + 3);
    for (let i = 0; i < 18; i++) {
      const gr = g.createRadialGradient(r() * 512, r() * 512, 0, r() * 512, r() * 512, 60 + r() * 90);
      gr.addColorStop(0, "rgba(255,240,220,0.08)"); gr.addColorStop(1, "rgba(255,240,220,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    }
    if (azulejo) {
      const h = 512 * azulejo.alto;
      for (let y = 512 - h; y < 512; y += 42) for (let x = 0; x < 512; x += 42) {
        g.fillStyle = azulejo.color; g.fillRect(x + 2, y + 2, 38, 38);
        g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(x + 6, y + 6, 12, 6);
      }
      g.fillStyle = "rgba(60,40,30,0.5)"; g.fillRect(0, 512 - h - 6, 512, 8);
    }
    return tex(c, rep);
  });
}

export function texMadera(base: string, semilla: number, rep: [number, number]) {
  return memo(`mad${base}${rep}`, () => {
    const { c, g } = lienzo(256, 512);
    g.fillStyle = base; g.fillRect(0, 0, 256, 512);
    const r = mulberry32(semilla);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(60,30,10,${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 3;
      const x = r() * 256; g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * 6, y);
      g.stroke();
    }
    g.fillStyle = "rgba(40,20,10,0.5)"; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 3, 512);
    return tex(c, rep);
  });
}

export function texLadrillo(semilla: number, rep: [number, number]) {
  return memo(`lad${rep}`, () => {
    const { c, g } = lienzo(512, 512);
    g.fillStyle = "#E6CBB0"; g.fillRect(0, 0, 512, 512);
    const r = mulberry32(semilla);
    for (let y = 0, f = 0; y < 512; y += 48, f++) for (let x = -64 * (f % 2); x < 512; x += 128) {
      const tonos = ["#B8553A", "#C4623F", "#A94B33", "#CC6E48"];
      g.fillStyle = tonos[Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + 4, y + 4, 120, 40, 8); g.fill();
    }
    ruido(g, 512, 512, semilla + 1, 2500, 0.08, 4);
    return tex(c, rep);
  });
}

export function texToldo(a: string, b: string) {
  return memo(`tol${a}${b}`, () => {
    const { c, g } = lienzo(512, 256);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 64, 0, 64, 256); }
    // borde festoneado
    g.fillStyle = "rgba(0,0,0,0)";
    ruido(g, 512, 256, 9, 1200, 0.05, 4);
    return tex(c, [1, 1]);
  });
}

export function texLetrero(texto: string, sub: string, fondo: string, tinta: string) {
  // la clave incluye si la fuente ya cargó: así nunca se queda pegada una textura con la fuente de respaldo
  const lista = typeof document !== "undefined" && (document as any).fonts?.check?.("400 40px 'Archivo Black'");
  return memo(`let${texto}${sub}${lista}`, () => {
    // 2 líneas para que el nombre quepa completo en cuadro vertical; cada línea se ajusta al ancho.
    // Peso 400: es el único que trae Archivo Black (pedir 900 hace que el navegador lo "engorde" o use otra fuente).
    const { c, g } = lienzo(1024, 512);
    g.fillStyle = fondo; g.beginPath(); g.roundRect(10, 10, 1004, 492, 48); g.fill();
    g.strokeStyle = "#1B1B22"; g.lineWidth = 14; g.stroke();
    g.fillStyle = tinta; g.textAlign = "center"; g.textBaseline = "middle";
    const partes = texto.trim().split(/\s+/);
    const l1 = partes.length > 1 ? partes[0] : "";
    const l2 = partes.length > 1 ? partes.slice(1).join(" ") : partes[0];
    const ajustar = (txt: string, tam: number, fam: string, maxW: number) => {
      let s = tam;
      g.font = `400 ${s}px ${fam}`;
      while (g.measureText(txt).width > maxW && s > 20) { s -= 4; g.font = `400 ${s}px ${fam}`; }
      return s;
    };
    const fam = "'Archivo Black', 'Arial Black', sans-serif";
    if (l1) { ajustar(l1, 96, fam, 860); g.fillText(l1, 512, 120); }
    ajustar(l2, 190, fam, 900); g.fillText(l2, 512, l1 ? 275 : 230);
    g.font = "800 46px 'Inter Tight', Arial, sans-serif"; g.fillText(sub, 512, 430);
    return tex(c);
  });
}

export function texCielo(arriba: string, abajo: string) {
  return memo(`cie${arriba}${abajo}`, () => {
    const { c, g } = lienzo(16, 512);
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, arriba); gr.addColorStop(1, abajo);
    g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
    return tex(c);
  });
}

/** Mancha radial para sombras de contacto, conos de luz y partículas. */
export function texRadial(nombre: string, centro = "rgba(0,0,0,0.55)") {
  return memo(`rad${nombre}${centro}`, () => {
    const { c, g } = lienzo(128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, centro); gr.addColorStop(0.55, centro.replace(/[\d.]+\)$/, (m) => `${parseFloat(m) * 0.45})`)); gr.addColorStop(1, centro.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return tex(c, [1, 1], false);
  });
}

/** Degradado vertical blanco → transparente (para haces de luz con volumen). */
export function texHaz() {
  return memo("haz", () => {
    const { c, g } = lienzo(64, 256);
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const gx = g.createLinearGradient(0, 0, 64, 0);
    gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.5, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out"; g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
    return tex(c, [1, 1], false);
  });
}
