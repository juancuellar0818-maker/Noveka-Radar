// Mundo 2.5D en vector: geometría simple (planos y cajas en metros) proyectada con una cámara real y dibujada en SVG.
// Un set se describe UNA vez y se filma desde cualquier ángulo. Contorno, luz y sombra son los mismos para fondo y personajes.
import React from "react";
import { azar, lim, mezcla, suave } from "./base";
export type V3 = [number, number, number];
export type Cam = { p: V3; m: V3; fov?: number; roll?: number; foco?: number; dof?: number };
export type Foco = { p: V3; c: V3; r: number };
export type Luz = { amb: V3; focos: Foco[]; sombra: [number, number]; sombraOp: number };
export const TINTA = "#1C1230";
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mas = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** Interpola dos cámaras. */
export const camEntre = (a: Cam, b: Cam, k: number): Cam => ({ p: a.p.map((v, i) => mezcla(v, b.p[i], k)) as V3, m: a.m.map((v, i) => mezcla(v, b.m[i], k)) as V3, fov: mezcla(a.fov ?? 40, b.fov ?? 40, k), roll: mezcla(a.roll ?? 0, b.roll ?? 0, k), foco: a.foco === undefined || b.foco === undefined ? b.foco ?? a.foco : mezcla(a.foco, b.foco, k), dof: mezcla(a.dof ?? 1, b.dof ?? 1, k) });
const hex = new Map<string, V3>();
const rgb = (s: string): V3 => { let v = hex.get(s); if (!v) { v = [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as V3; hex.set(s, v); } return v; };
/** Luz por punto: ambiente + focos con caída suave. Devuelve el color ya iluminado. */
export const iluminar = (luz: Luz) => (c: string, P: V3, extra = 1) => {
  if (c[0] !== "#") return c;
  const L: V3 = [...luz.amb];
  for (const f of luz.focos) { const d = Math.hypot(...sub(P, f.p)) / f.r, k = 1 / (1 + d * d * 1.6); for (let i = 0; i < 3; i++) L[i] += f.c[i] * k; }
  // compresión de brillo que conserva el tono (una piel clara no se vuelve amarilla bajo el bombillo)
  const b = rgb(c), q = b.map((v, i) => v * L[i] * extra), M = Math.max(...q), tope = (x: number) => (x > 0.8 ? 0.8 + (1 - Math.exp(-(x - 0.8) * 2.2)) * 0.2 : x), e = M > 0.8 ? tope(M) / M : 1;
  return "#" + q.map((x) => Math.round(lim(x * e * 0.8 + tope(x) * 0.2) * 255).toString(16).padStart(2, "0")).join("");
};
type E0 = { f?: string; f2?: string; s?: string | false; sw?: number; o?: number; tr?: string; trk?: number; nl?: boolean; cap?: boolean };
export type Forma = E0 & ({ k: "r"; x: number; y: number; w: number; h: number; r?: number; hoyo?: number[][] } | { k: "p"; p: number[][]; curva?: boolean } | { k: "l"; p: number[][]; curva?: boolean } | { k: "c"; x: number; y: number; rx: number; ry?: number; halo?: boolean } | { k: "t"; x: number; y: number; a: number; txt: string; peso?: number; ancho?: number; fuente?: string; rot?: number; borde?: string; bw?: number });
export const R = (x: number, y: number, w: number, h: number, f?: string, e: any = {}): Forma => ({ k: "r", x, y, w, h, f, ...e });
export const P = (p: number[][], f?: string, e: any = {}): Forma => ({ k: "p", p, f, ...e });
export const Lin = (p: number[][], s: string, sw = 0.015, e: any = {}): Forma => ({ k: "l", p, s, sw, ...e });
export const Ci = (x: number, y: number, rx: number, f?: string, e: any = {}): Forma => ({ k: "c", x, y, rx, f, ...e });
export const Tx = (txt: string, x: number, y: number, a: number, f: string, e: any = {}): Forma => ({ k: "t", txt, x, y, a, f, ...e });
let uid = 0;
type Item = { z: number; bl: number; el: React.ReactNode };
export class Escena {
  items: Item[] = []; f: V3; r: V3; u: V3; F: number; dir: number; lit: ReturnType<typeof iluminar>;
  constructor(public cam: Cam, public luz: Luz, public t: number) {
    this.f = norm(sub(cam.m, cam.p)); this.r = norm(cruz(this.f, [0, 1, 0])); this.u = cruz(this.r, this.f); this.F = 960 / Math.tan((((cam.fov ?? 40) / 2) * Math.PI) / 180); this.dir = this.f[2] < 0 ? 1 : -1; this.lit = iluminar(luz);
  }
  cs(q: V3): V3 { const d = sub(q, this.cam.p); return [dot(d, this.r), dot(d, this.u), dot(d, this.f)]; }
  px(q: V3): { x: number; y: number; z: number; s: number } { const c = this.cs(q), z = Math.max(0.05, c[2]), s = this.F / z; return { x: 540 + c[0] * s, y: 960 - c[1] * s, z: c[2], s }; }
  poli(pts: V3[], cerrada = true): string {
    const c = pts.map((q) => this.cs(q)), N = 0.12, o: V3[] = [];
    for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; if (a[2] >= N) o.push(a); if ((a[2] < N) !== (b[2] < N) && (cerrada || i < c.length - 1)) { const k = (N - a[2]) / (b[2] - a[2]); o.push([mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), N]); } }
    if (o.length < 2) return ""; return "M" + o.map((q) => `${(540 + (q[0] * this.F) / q[2]).toFixed(1)} ${(960 - (q[1] * this.F) / q[2]).toFixed(1)}`).join("L") + (cerrada ? "Z" : "");
  }
  borroso(q: V3) { const d = Math.max(0.2, this.cs(q)[2]), fo = this.cam.foco; if (!fo) return 0; const b = Math.abs(1 / d - 1 / fo) * 30 * (this.cam.dof ?? 1); return b < 1.6 ? 0 : Math.min(18, Math.round(b / 3) * 3); }
  poner(z: number, en: V3, el: React.ReactNode, bl?: number) { this.items.push({ z, bl: bl ?? this.borroso(en), el }); }
  /** Dibuja formas (coordenadas u,v en metros) sobre un plano con origen o. z = orden de pintado. */
  plano(z: number, o: V3, u: V3, v: V3, formas: Forma[], op: { dos?: boolean; bl?: number; sw?: number } = {}) {
    const n = cruz(u, v); if (!op.dos && dot(n, sub(this.cam.p, o)) <= 0) return;
    const Q = (a: number, b: number): V3 => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b];
    const out: React.ReactNode[] = []; let cen: V3 | null = null, area = 0;
    formas.forEach((q, i) => {
      const key = i;
      if (q.k === "t") {
        const P0 = Q(q.x, q.y); if (this.cs(P0)[2] < 0.3) return; const a = this.px(P0), b = this.px(Q(q.x + 0.05, q.y)), c = this.px(Q(q.x, q.y + 0.05)), k = 0.05 * 100;
        out.push(<text key={key} transform={`matrix(${(b.x - a.x) / k} ${(b.y - a.y) / k} ${-(c.x - a.x) / k} ${-(c.y - a.y) / k} ${a.x} ${a.y}) rotate(${q.rot ?? 0})`} textAnchor="middle" fontSize={q.a * 100} fontFamily={q.fuente ?? "Archivo Variable"} fontWeight={q.peso ?? 900} style={{ fontStretch: `${q.ancho ?? 100}%`, paintOrder: "stroke" }} fill={q.nl ? q.f : this.lit(q.f!, P0)} stroke={q.borde} strokeWidth={q.borde ? (q.bw ?? 0.02) * 100 : 0} strokeLinejoin="round" opacity={q.o}>{q.txt}</text>); return;
      }
      let pts: number[][], cerrada = true, hoyos = "";
      if (q.k === "r") {
        const { x, y, w, h } = q, r = Math.min(q.r ?? 0, Math.abs(w) / 2, Math.abs(h) / 2); pts = !r ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] : ([[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]] as number[][]).flatMap(([cx, cy, a0]) => [0, 30, 60, 90].map((a) => { const t = ((a0 + a) * Math.PI) / 180; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; }));
        hoyos = (q.hoyo ?? []).map(([hx, hy, hw, hh]) => this.poli([Q(hx, hy), Q(hx, hy + hh), Q(hx + hw, hy + hh), Q(hx + hw, hy)])).join("");
      } else if (q.k === "c") pts = Array.from({ length: 20 }, (_, j) => { const t = (j / 20) * 6.2832; return [q.x + Math.cos(t) * q.rx, q.y + Math.sin(t) * (q.ry ?? q.rx)]; });
      else { pts = q.p; cerrada = q.k === "p"; if (q.curva) { const N = 5, m = pts.length, g = (j: number) => (cerrada ? pts[(j + m) % m] : pts[lim(j, 0, m - 1)]); const oo: number[][] = []; for (let j = 0; j < (cerrada ? m : m - 1); j++) for (let s = 0; s < N; s++) { const t = s / N, A = g(j - 1), B = g(j), C = g(j + 1), D = g(j + 2); oo.push([0, 1].map((w) => 0.5 * (2 * B[w] + (C[w] - A[w]) * t + (2 * A[w] - 5 * B[w] + 4 * C[w] - D[w]) * t * t + (3 * B[w] - A[w] - 3 * C[w] + D[w]) * t * t * t))); } if (!cerrada) oo.push(pts[m - 1]); pts = oo; } }
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const d = this.poli(pts.map(([a, b]) => Q(a, b)), cerrada); if (!d) return;
      const C = Q(cx, cy), esc = this.F / Math.max(0.35, this.cs(C)[2]); if (!cen || (x1 - x0) * (y1 - y0) > area) { cen = C; area = (x1 - x0) * (y1 - y0); }
      let fill = "none", def: React.ReactNode = null;
      if (q.f && q.k !== "l") {
        const L = (c: string, p: V3) => (q.nl ? c : this.lit(c, p));
        if (q.k === "c" && q.halo) { const id = `h${uid++}`; def = <radialGradient id={id}><stop offset="0" stopColor={q.f} stopOpacity="1" /><stop offset=".5" stopColor={q.f} stopOpacity=".42" /><stop offset="1" stopColor={q.f} stopOpacity="0" /></radialGradient>; fill = `url(#${id})`; }
        else if (q.f2 || (!q.nl && Math.max(x1 - x0, y1 - y0) > 0.7)) {
          const vert = !!q.f2 || y1 - y0 >= x1 - x0, A = vert ? Q(cx, y1) : Q(x0, cy), B = vert ? Q(cx, y0) : Q(x1, cy), M = C, a = this.px(A), b = this.px(B), id = `g${uid++}`, f2 = q.f2 ?? q.f;
          if (a.z > 0.1 && b.z > 0.1 && Math.hypot(a.x - b.x, a.y - b.y) > 2) { const fm = q.f2 ? mz(q.f, f2, 0.5) : q.f; def = <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a.x} y1={a.y} x2={b.x} y2={b.y}><stop offset="0" stopColor={L(q.f, A)} /><stop offset=".5" stopColor={L(fm, M)} /><stop offset="1" stopColor={L(f2, B)} /></linearGradient>; fill = `url(#${id})`; } else fill = L(q.f, M);
        } else fill = L(q.f, C);
      }
      const st = q.s === false || (q.k === "c" && q.halo) ? undefined : q.s ? (q.nl ? q.s : this.lit(q.s, C)) : TINTA;
      const sw = lim((q.sw ?? op.sw ?? 0.02) * esc, 0.8, q.k === "l" ? 400 : 15);
      out.push(<React.Fragment key={key}>{def && <defs>{def}</defs>}<path d={d + hoyos} fillRule="evenodd" fill={fill} stroke={st} strokeWidth={st ? sw : 0} strokeLinejoin="round" strokeLinecap={q.cap === false ? "butt" : "round"} opacity={q.o} />{q.tr && this.trama(d + hoyos, C, u, v, L0(this, q, C), q.trk ?? 1)}</React.Fragment>);
    });
    if (out.length) this.poner(z, cen ?? o, <g>{out}</g>, op.bl);
  }
  /** Trama de puntos pegada al plano (no nada con la cámara). */
  trama(d: string, C: V3, u: V3, v: V3, color: string, k: number) {
    const e = 0.02, a = this.px(C), b = this.px(mas(C, u, e)), c = this.px(mas(C, v, e)), id = `t${uid++}`, paso = lim(12 / a.s, 0.012, 0.05), K = 1 / e;
    return <><defs><pattern id={id} width={paso} height={paso} patternUnits="userSpaceOnUse" patternTransform={`matrix(${(b.x - a.x) * K} ${(b.y - a.y) * K} ${(c.x - a.x) * K} ${(c.y - a.y) * K} ${a.x} ${a.y}) rotate(30)`}><circle cx={paso / 2} cy={paso / 2} r={paso * 0.3 * k} fill={color} /></pattern></defs><path d={d} fillRule="evenodd" fill={`url(#${id})`} /></>;
  }
  /** Caja con caras visibles y sombreado por cara. x,y,z = esquina mínima. fr/iz/de/ar = formas extra por cara. */
  caja(z: number, [x, y, z0]: V3, [w, h, d]: V3, c: string, op: { fr?: Forma[]; at?: Forma[]; iz?: Forma[]; de?: Forma[]; ar?: Forma[]; techo?: string; sw?: number; r?: number; lado?: string } = {}) {
    const osc = op.lado ?? mz(c, "#2A1540", 0.32), cl = op.techo ?? mz(c, "#FFFFFF", 0.22), sw = op.sw;
    const B = (W: number, H: number, col: string): Forma => R(0, 0, W, H, col, { sw });
    // caras laterales: izquierda mira a -x, derecha a +x
    this.plano(z - 0.002 * this.dir, [x, y, z0], [0, 0, 1], [0, 1, 0], [B(d, h, osc), ...(op.iz ?? [])], { sw });
    this.plano(z - 0.002 * this.dir, [x + w, y, z0 + d], [0, 0, -1], [0, 1, 0], [B(d, h, osc), ...(op.de ?? [])], { sw });
    this.plano(z - 0.001 * this.dir, [x, y + h, z0 + d], [1, 0, 0], [0, 0, -1], [B(w, d, cl), ...(op.ar ?? [])], { sw });
    this.plano(z, [x, y, z0 + d], [1, 0, 0], [0, 1, 0], [B(w, h, c), ...(op.fr ?? [])], { sw });
    this.plano(z, [x + w, y, z0], [-1, 0, 0], [0, 1, 0], [B(w, h, mz(c, "#2A1540", 0.15)), ...(op.at ?? [])], { sw });
  }
  /** Ilustración plana siempre de frente a la cámara. `dib(s)` dibuja en unidades de 1/500 m con y hacia abajo. */
  ficha(z: number, q: V3, el: React.ReactNode, esc = 1, op: { bl?: number; op?: number; rot?: number } = {}) {
    const a = this.px(q); if (a.z < 0.25) return; const s = (a.s / 500) * esc;
    this.poner(z, q, <g transform={`translate(${a.x.toFixed(2)} ${a.y.toFixed(2)}) scale(${s.toFixed(4)}) rotate(${op.rot ?? 0})`} opacity={op.op}>{el}</g>, op.bl);
  }
  /** Sombra de contacto + sombra arrojada, en la dirección de la luz del set. */
  sombra(z: number, q: V3, r = 0.3, largo = 1) {
    const [dx, dz] = this.luz.sombra, o = this.luz.sombraOp;
    this.plano(z, [q[0], q[1] + 0.004, q[2]], [1, 0, 0], [0, 0, -1], [P(Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * 6.283, c = Math.cos(t), s = Math.sin(t), k = lim((c * dx + s * -dz) / (Math.hypot(dx, dz) || 1)) * largo; return [c * r + dx * k, s * r * 0.45 - dz * k]; }), "#140A2E", { s: false, nl: true, o: o * 0.55 }), Ci(0, 0, r * 0.95, "#140A2E", { ry: r * 0.36, s: false, nl: true, o })], { dos: true });
  }
  /** Pinta todo de atrás hacia adelante y agrupa por desenfoque. */
  render() {
    const L = this.items.map((x, i) => ({ ...x, i })).sort((a, b) => (a.z - b.z) * this.dir || a.i - b.i), g: { bl: number; els: React.ReactNode[] }[] = [];
    for (const x of L) { const u = g[g.length - 1]; if (u && u.bl === x.bl) u.els.push(x.el); else g.push({ bl: x.bl, els: [x.el] }); }
    return g.map((x, i) => <svg key={i} viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", filter: x.bl ? `blur(${x.bl}px)` : undefined, transform: this.cam.roll ? `rotate(${this.cam.roll}deg) scale(${1 + Math.abs(this.cam.roll) * 0.03})` : undefined }}>{x.els.map((e, j) => <React.Fragment key={j}>{e}</React.Fragment>)}</svg>);
  }
}
const L0 = (E: Escena, q: any, C: V3) => (q.nl ? q.tr : E.lit(q.tr, C));
export const mz = (a: string, b: string, k: number) => { const A = rgb(a), B = rgb(b); return "#" + A.map((v, i) => Math.round(mezcla(v, B[i], k) * 255).toString(16).padStart(2, "0")).join(""); };
export { azar, suave };
