// Kit "datos vectorial": técnicas, nunca ilustraciones. Todo se anima con el cuadro (determinista).
import React from "react";
import { Easing, interpolate, spring } from "remotion";
import tk from "../tokens.json";

export const T = tk;
export const C = tk.color;
export const W = 1080, H = 1920, FPS = 30;
type P2 = [number, number];

/* ── tiempo ── */
const bz = (k: number[]) => Easing.bezier(k[0], k[1], k[2], k[3]);
export const CURVA = { camara: bz(tk.curvas.camara), entra: bz(tk.curvas.entra), sale: bz(tk.curvas.sale), viaje: bz(tk.curvas.viaje), lineal: (x: number) => x };
/** 0→1 desde el cuadro t0 en `dur` cuadros. */
export const va = (f: number, t0: number, dur: number, curva: (x: number) => number = CURVA.entra) =>
  interpolate(f, [t0, t0 + Math.max(1, dur)], [0, 1], { easing: curva, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
/** Resorte con rebote (pop ≈ 8 % de sobrepaso, asienta en ~10 cuadros). */
export const brinca = (f: number, t0: number, tipo: keyof typeof tk.resortes = "pop") => (f < t0 ? 0 : spring({ frame: f - t0, fps: FPS, config: tk.resortes[tipo] }));
/** Anticipación + salto: baja un poco antes de crecer. */
export const anticipa = (f: number, t0: number) => brinca(f, t0) - 0.12 * Math.sin(Math.PI * va(f, t0 - 5, 5, CURVA.lineal));
/** Reacción a un golpe en t0: sale rápido y se amortigua (hoja que tiembla, molécula que cede). Vale 0 antes del golpe. */
export const sacude = (f: number, t0: number, amp: number, periodo = 11, cae = 9) => (f < t0 ? 0 : amp * Math.exp(-(f - t0) / cae) * Math.sin((2 * Math.PI * (f - t0)) / periodo));
/** Aparición con peso: se encoge un poco antes, se pasa y asienta. Para lupas, frutos y objetos grandes. */
export const crece = (f: number, t0: number) => (f < t0 ? 0 : interpolate(f, [t0, t0 + 6, t0 + 9, t0 + 14, t0 + 19], [0, 0.94, 1.1, 0.97, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) }));
/** Movimiento de vida: nunca se queda quieto. */
export const vive = (f: number, amp: number, periodo = 90, fase = 0) => amp * Math.sin((2 * Math.PI * f) / periodo + fase);
export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
export const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ── azar con semilla ── */
export const azar = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ── color ── */
export const mezclaColor = (a: string, b: string, k: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(mezcla(v, B[i], lim(k))).toString(16).padStart(2, "0")).join("");
};

/* ── geometría: siluetas con curvas suaves (Catmull-Rom → Bézier) ── */
export const suave = (p: P2[], cerrada = true, tension = 1) => {
  const n = p.length, g = (i: number) => (cerrada ? p[(i + n) % n] : p[lim(i, 0, n - 1)]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (cerrada ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), k = tension / 6;
    d += `C${(b[0] + (c[0] - a[0]) * k).toFixed(1)} ${(b[1] + (c[1] - a[1]) * k).toFixed(1)} ${(c[0] - (e[0] - b[0]) * k).toFixed(1)} ${(c[1] - (e[1] - b[1]) * k).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d + (cerrada ? "Z" : "");
};
/** Línea de superficie viva (agua, tierra): `y` base, se cierra hasta `fondo`. */
export const superficie = (y: number, amp: number, largo: number, fase: number, fondo = 2200, x0 = -300, x1 = 1400) => {
  const pts: P2[] = []; for (let x = x0; x <= x1; x += 50) pts.push([x, y + amp * Math.sin((x / largo) * 6.283 + fase) + amp * 0.45 * Math.sin((x / largo) * 14.1 + fase * 1.7)]);
  const linea = suave(pts, false);
  return { linea, area: `${linea}L${x1} ${fondo}L${x0} ${fondo}Z`, y: (x: number) => y + amp * Math.sin((x / largo) * 6.283 + fase) + amp * 0.45 * Math.sin((x / largo) * 14.1 + fase * 1.7) };
};
/** Mancha orgánica con ondulación propia. */
export const mancha = (rx: number, ry: number, n = 10, irr = 0.08, semilla = 1, fase = 0): string => {
  const r = azar(semilla), p: P2[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, k = 1 + (r() - 0.5) * 2 * irr + irr * 0.35 * Math.sin(fase + i * 1.9); p.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); }
  return suave(p);
};
/** Rama o tallo: polígono de ancho variable sobre una curva. */
export const tallo = (p: P2[], a0: number, a1: number) => {
  const pts: P2[] = []; const N = 14, q = (t: number): P2 => { const n = p.length - 1; const s = lim(t * n, 0, n - 1e-6), i = Math.floor(s), u = s - i; const g = (j: number) => p[lim(j, 0, n)]; const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u * u * u); return [f(0), f(1)]; };
  const izq: P2[] = [], der: P2[] = [];
  for (let i = 0; i <= N; i++) { const t = i / N, c = q(t), e = q(Math.min(1, t + 0.02)), b = q(Math.max(0, t - 0.02)); const dx = e[0] - b[0], dy = e[1] - b[1], l = Math.hypot(dx, dy) || 1, w = mezcla(a0, a1, t) / 2; izq.push([c[0] - (dy / l) * w, c[1] + (dx / l) * w]); der.push([c[0] + (dy / l) * w, c[1] - (dx / l) * w]); }
  return suave([...izq, ...der.reverse()], true, 0.9);
};

/* ── trama de puntos (semitono real: el punto crece con la sombra) ── */
type Grad = { tipo?: "lineal" | "radial"; ang?: number; desde: number; hasta: number; cx?: number; cy?: number; ry?: number; max?: number; gama?: number };
const memo = new Map<string, { r: number; d: string }[]>();
const puntos = (caja: number[], g: Grad, paso: number) => {
  const key = JSON.stringify([caja, g, paso]); const ya = memo.get(key); if (ya) return ya;
  const [x0, y0, w, h] = caja, B = 12, cubos: string[] = Array(B + 1).fill(""), dy = paso * 0.866, a = ((g.ang ?? 45) * Math.PI) / 180, max = g.max ?? 1;
  let j = 0;
  for (let y = y0; y <= y0 + h; y += dy, j++) for (let x = x0 + (j % 2 ? paso / 2 : 0); x <= x0 + w; x += paso) {
    const s = g.tipo === "radial" ? Math.hypot(x - (g.cx ?? 0), (y - (g.cy ?? 0)) / (g.ry ?? 1)) : x * Math.cos(a) + y * Math.sin(a);
    const v = Math.pow(lim((s - g.desde) / (g.hasta - g.desde)), g.gama ?? 1) * max; const k = Math.min(B, Math.round(Math.sqrt(v) * B));
    if (k > 0) cubos[k] += `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
  }
  const out = cubos.map((d, k) => ({ r: (k / B) * paso * tk.trama.relleno_max, d })).filter((c) => c.d); memo.set(key, out); return out;
};
/** Puntos sueltos; se recorta con `clip` (id de un clipPath) o va libre en un fondo. */
export const Trama: React.FC<{ caja: [number, number, number, number]; g: Grad; color: string; paso?: number; op?: number; clip?: string }> = ({ caja, g, color, paso = tk.trama.paso, op = 1, clip }) => (
  <g clipPath={clip ? `url(#${clip})` : undefined} stroke={color} strokeLinecap="round" fill="none" opacity={op}>
    {puntos(caja, g, paso).map((c) => <path key={c.r} d={c.d} strokeWidth={c.r * 2} />)}
  </g>
);

let _n = 0;
export const useId = (p = "k") => React.useMemo(() => `${p}${_n++}`, []);

/** Volumen plano: canto oscuro + base + segunda sombra + trama + brillos. Es la receta de sombreado del estilo. */
export const Vol: React.FC<{ d: string; caja: [number, number, number, number]; base: string; sombra: string; canto?: string; cantoDx?: number; cantoDy?: number; ang?: number; desde?: number; hasta?: number; paso?: number; max?: number; borde?: string; bordeW?: number; children?: React.ReactNode; radial?: Grad }> =
  ({ d, caja, base, sombra, canto, cantoDx = 0, cantoDy = 10, ang = 45, desde = 0.42, hasta = 1.05, paso, max = 0.95, borde, bordeW = 4, children, radial }) => {
    const id = useId("vol"); const a = (ang * Math.PI) / 180, [x, y, w, h] = caja, e = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map((p) => p[0] * Math.cos(a) + p[1] * Math.sin(a)), m0 = Math.min(...e), m1 = Math.max(...e);
    return (
      <g>
        <defs><clipPath id={id}><path d={d} /></clipPath></defs>
        {canto && <path d={d} transform={`translate(${cantoDx} ${cantoDy})`} fill={canto} />}
        <path d={d} fill={base} />
        <Trama clip={id} caja={caja} color={sombra} paso={paso} g={radial ?? { ang, desde: mezcla(m0, m1, desde), hasta: mezcla(m0, m1, hasta), max }} />
        <g clipPath={`url(#${id})`}>{children}</g>
        {borde && <path d={d} fill="none" stroke={borde} strokeWidth={bordeW} />}
      </g>
    );
  };

/** Brillo: trazos claros + óvalo especular. */
export const Brillo: React.FC<{ x: number; y: number; r?: number; rot?: number; op?: number }> = ({ x, y, r = 22, rot = -28, op = 0.8 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} fill="#fff" opacity={op}><ellipse rx={r} ry={r * 0.5} /><ellipse cx={-r * 1.5} cy={r * 0.35} rx={r * 0.32} ry={r * 0.22} /></g>
);
/** Halo sin desenfoque (degradado radial): barato y estable en el render. */
export const Halo: React.FC<{ x: number; y: number; r: number; color: string; op?: number }> = ({ x, y, r, color, op = 0.6 }) => {
  const id = useId("ha");
  return <g opacity={op} data-qa="deco"><defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity="1" /><stop offset=".45" stopColor={color} stopOpacity=".38" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></g>;
};

/* ── cámara ── */
export type Clave = { t: number; x?: number; y?: number; z?: number; r?: number; curva?: keyof typeof CURVA };
/** Cámara por claves: (x,y) = punto del mundo que queda en el centro de la ilustración (540, 925). */
export const camaraEn = (f: number, claves: Clave[]) => {
  let a = claves[0], o = { x: a.x ?? 540, y: a.y ?? 925, z: a.z ?? 1, r: a.r ?? 0 };
  for (let i = 1; i < claves.length; i++) { const b = claves[i], p = claves[i - 1]; const k = va(f, p.t, b.t - p.t, CURVA[b.curva ?? "viaje"]); o = { x: mezcla(o.x, b.x ?? o.x, k), y: mezcla(o.y, b.y ?? o.y, k), z: Math.exp(mezcla(Math.log(o.z), Math.log(b.z ?? o.z), k)), r: mezcla(o.r, b.r ?? o.r, k) }; }
  return o;
};
/** Capa con profundidad: p=1 sigue a la cámara, p<1 fondo, p>1 primer plano. */
export const Capa: React.FC<{ cam: { x: number; y: number; z: number; r: number }; p?: number; fondo?: boolean; children: React.ReactNode }> = ({ cam, p = 1, fondo, children }) => {
  const z = Math.pow(cam.z, p);
  return <g data-fondo={fondo ? 1 : undefined} transform={`translate(540 925) rotate(${cam.r * p}) scale(${z}) translate(${-(540 + (cam.x - 540) * p)} ${-(925 + (cam.y - 925) * p)})`}>{children}</g>;
};
/** Punto del mundo → pantalla (para unir etiquetas a objetos aunque la cámara se mueva). */
export const aPantalla = (cam: { x: number; y: number; z: number; r: number }, x: number, y: number): P2 => { const a = (cam.r * Math.PI) / 180, dx = (x - cam.x) * cam.z, dy = (y - cam.y) * cam.z; return [540 + dx * Math.cos(a) - dy * Math.sin(a), 925 + dx * Math.sin(a) + dy * Math.cos(a)]; };
export const Lienzo: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;
