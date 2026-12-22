// Ilustraciones de ESTE video (basilisco, Basiliscus basiliscus). Dibujadas desde cero en SVG; no se reutilizan en otro.
import React from "react";
import { C, Trama, Vol, azar, lim, mancha, mezcla, mezclaColor, suave, superficie, useId, vive } from "@kit/base";
export type P2 = [number, number];
const R = Math.PI / 180, n1 = (x: number) => x.toFixed(1);
const suma = (a: P2, L: number, g: number): P2 => [a[0] + L * Math.cos(g * R), a[1] + L * Math.sin(g * R)];

/** Cinta: línea central con ancho propio en cada punto. Devuelve silueta y bordes. */
export const cinta = (c: P2[], w: number[]) => {
  const a: P2[] = [], b: P2[] = [], nn: P2[] = [];
  c.forEach((p, i) => { const q = c[Math.max(0, i - 1)], s = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1, n: P2 = [(s[1] - q[1]) / l, -(s[0] - q[0]) / l]; nn.push(n); a.push([p[0] + n[0] * w[i] / 2, p[1] + n[1] * w[i] / 2]); b.push([p[0] - n[0] * w[i] / 2, p[1] - n[1] * w[i] / 2]); });
  return { d: suave([...a, ...[...b].reverse()], true, 0.95), a, b, n: nn };
};
const tira = (c: P2[], w: number[]) => cinta(c, w).d;
/** Dos huesos: devuelve la rodilla. lado=1 rodilla hacia adelante. */
const rodilla = (h: P2, t: P2, a: number, b: number, lado = 1): P2 => { const dx = t[0] - h[0], dy = t[1] - h[1], D = Math.min(Math.hypot(dx, dy), a + b - 1), g = Math.atan2(dy, dx), k = Math.acos(lim((a * a + D * D - b * b) / (2 * a * D), -1, 1)); return [h[0] + a * Math.cos(g - k * lado), h[1] + a * Math.sin(g - k * lado)]; };

/* ── ciclo de la pata: golpe, empuje, hueco, salida (tobillo relativo a la cadera; el agua queda en y=150) ── */
export const AGUA = 150, ZANCADA = 440;
const CICLO: [number, number, number, number][] = [[0, 98, 104, 14], [0.12, 80, 164, 30], [0.28, 14, 222, 62], [0.42, -66, 212, 98], [0.54, -128, 142, 138], [0.68, -108, 58, 128], [0.82, 6, 14, 62], [0.93, 92, 48, 6]];
export const pata = (fase: number) => {
  const u = ((fase % 1) + 1) % 1, n = CICLO.length; let i = 0; while (i < n - 1 && CICLO[i + 1][0] <= u) i++;
  const g = (j: number) => { const v = CICLO[((j % n) + n) % n]; return [v[0] + Math.floor(j / n), v[1], v[2], v[3]]; }, p = g(i - 1), a = g(i), b = g(i + 1), q = g(i + 2), t = (u - a[0]) / (b[0] - a[0]);
  const h = (k: number) => { const m0 = ((b[k] - p[k]) / (b[0] - p[0])) * (b[0] - a[0]), m1 = ((q[k] - a[k]) / (q[0] - a[0])) * (b[0] - a[0]); return (2 * t ** 3 - 3 * t * t + 1) * a[k] + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * b[k] + (t ** 3 - t * t) * m1; };
  return { x: h(1), y: h(2), ang: h(3), u };
};

/* ── colores ── */
export type Piel = { base: string; som: string; canto: string; luz: string; panza: string; banda: string; cresta: string; rayo: string };
export const CAFE: Piel = { base: "#B5762F", som: "#7A4320", canto: "#4E2716", luz: "#E2AE5A", panza: "#F6DDA4", banda: "#5E3218", cresta: "#D98A34", rayo: "#7F401B" };
const oscura = (p: Piel, k: number, a = "#12323A"): Piel => Object.fromEntries(Object.entries(p).map(([q, c]) => [q, mezclaColor(c, a, k)])) as Piel;

/* ── pie trasero de lado: dedos largos, el cuarto es el más largo; flecos en 3, 4 y 5 ── */
export const Pie: React.FC<{ p: Piel; abre?: number; s?: number }> = ({ p, abre = 0, s = 1 }) => {
  const D: [number, number, boolean][] = [[58, -20, false], [84, -9, false], [108, 1, true], [122, 11, true], [82, 24, true]];
  return <g transform={`scale(${s})`}>
    {D.map(([L, a, fl], i) => { const g = a * (0.45 + 0.75 * abre), o: P2 = [40, (i - 2) * 3], c: P2[] = [o, suma(o, L * 0.5, g - 4), suma(o, L, g + 5)]; return <g key={i}>
      {fl && <path d={tira(c, [8, mezcla(15, 31, abre), 9])} fill={mezclaColor(p.panza, "#FFB347", 0.55)} stroke={p.canto} strokeWidth={2} />}
      {fl && abre > 0.35 && Array.from({ length: 6 }, (_, k) => { const t = 0.2 + k * 0.13, q: P2 = [mezcla(c[0][0], c[2][0], t), mezcla(c[0][1], c[2][1], t)]; return <path key={k} d={`M${n1(q[0] - 3)} ${n1(q[1] - 13 * abre)}L${n1(q[0])} ${n1(q[1] + 13 * abre)}`} stroke={p.som} strokeWidth={2.2} opacity={0.75} />; })}
      <path d={tira(c, [13, 10, 6])} fill={i % 2 ? p.base : mezclaColor(p.base, p.som, 0.25)} /><path d={`M${n1(c[2][0] - 2)} ${n1(c[2][1] - 4)}l15 5l-14 3z`} fill={p.canto} />
    </g>; })}
    <path d={tira([[-8, 0], [18, -2], [46, 0]], [22, 24, 24])} fill={p.base} /><path d="M-6 -8Q20 -14 42 -8" stroke={p.luz} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.8} />
  </g>;
};
const Pierna: React.FC<{ p: Piel; h: P2; t: P2; ang: number; abre: number; op?: number; gordo?: number }> = ({ p, h, t, ang, abre, op = 1, gordo = 1 }) => {
  const k = rodilla(h, t, 122, 128), m = (a: P2, b: P2, u: number, d = 0): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [mezcla(a[0], b[0], u) + ((b[1] - a[1]) / l) * d, mezcla(a[1], b[1], u) - ((b[0] - a[0]) / l) * d]; };
  const mus = tira([h, m(h, k, 0.45, 7), k], [66 * gordo, 62 * gordo, 36]), pan = tira([k, m(k, t, 0.35, -5), t], [36, 38, 20]);
  return <g opacity={op}><g transform={`translate(${n1(t[0])} ${n1(t[1])}) rotate(${n1(ang)})`}><Pie p={p} abre={abre} /></g>
    <path d={pan} fill={p.canto} transform="translate(-3 6)" /><path d={pan} fill={p.base} /><path d={mus} fill={p.canto} transform="translate(-3 7)" /><path d={mus} fill={p.base} />
    {[0.3, 0.52, 0.74].map((u, i) => { const a = m(h, k, u, 22), b = m(h, k, u + 0.06, -6); return <path key={i} d={`M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`} stroke={p.banda} strokeWidth={9} strokeLinecap="round" opacity={0.7} />; })}
    {[0.3, 0.6].map((u, i) => { const a = m(k, t, u, 13), b = m(k, t, u + 0.05, -8); return <path key={i} d={`M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`} stroke={p.banda} strokeWidth={7} strokeLinecap="round" opacity={0.65} />; })}
    <path d={`M${m(h, k, 0.15, 20).map(n1)}Q${m(h, k, 0.5, 30).map(n1)} ${m(h, k, 0.85, 13).map(n1)}`} stroke={p.luz} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.75} />
  </g>;
};
const Brazo: React.FC<{ p: Piel; h: P2; g1: number; g2: number }> = ({ p, h, g1, g2 }) => { const c = suma(h, 58, g1), m = suma(c, 56, g2); return <g>
  {[-30, -8, 14, 36].map((a, i) => <path key={i} d={tira([m, suma(m, 16, g2 + a), suma(m, 30, g2 + a + 8)], [8, 7, 3])} fill={p.som} />)}
  <path d={tira([h, c, m], [32, 23, 14])} fill={p.canto} transform="translate(-2 5)" /><path d={tira([h, c, m], [32, 23, 14])} fill={p.base} /></g>; };

/* ── cabeza: hocico corto, cresta única redondeada (macho de B. basiliscus), línea crema en el labio ── */
const Cabeza: React.FC<{ p: Piel; cresta: number; boca: number; mira: P2; parpa: number; susto: number }> = ({ p, cresta, boca, mira, parpa, susto }) => {
  const id = useId("cb"), d = suave([[-26, 24], [-34, -8], [-6, -38], [44, -48], [92, -34], [132, -12], [148, 4], [136, 17], [84, 25], [30, 32]]);
  return <g>
    {cresta > 0.05 && <g transform={`translate(-4 -26) scale(${mezcla(0.55, 1, cresta)} ${cresta})`}><path d="M58 -8C50 -40 22 -70 -22 -100C-40 -112 -58 -108 -62 -88C-68 -58 -66 -30 -56 -2C-50 14 -30 20 -10 18Z" fill={p.canto} transform="translate(-4 5)" /><path d="M58 -8C50 -40 22 -70 -22 -100C-40 -112 -58 -108 -62 -88C-68 -58 -66 -30 -56 -2C-50 14 -30 20 -10 18Z" fill={p.cresta} /><path d="M36 -14Q6 -58 -40 -92M14 -8Q-14 -40 -54 -62M-6 0Q-28 -20 -58 -30" stroke={p.rayo} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.75} /><path d="M52 -20C40 -46 14 -72 -28 -98" stroke={p.luz} strokeWidth={5} strokeLinecap="round" fill="none" /></g>}
    <g transform={`rotate(${boca * 17} 20 14)`}><path d={suave([[0, 14], [60, 12], [134, 12], [126, 27], [70, 38], [10, 42]])} fill={p.som} /><path d={suave([[10, 16], [70, 14], [126, 13], [118, 21], [60, 27]])} fill="#C2445A" /></g>
    <Vol d={d} caja={[-40, -56, 200, 100]} base={p.base} sombra={p.som} canto={p.canto} cantoDy={6} paso={9} desde={0.55}>
      <path d="M146 8Q90 22 40 20Q0 20 -40 14V34H150Z" fill={p.panza} /><path d="M44 -20Q10 -14 -34 -2" stroke={p.banda} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.8} /><path d="M0 -40Q50 -52 96 -32" stroke={p.luz} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8} />
    </Vol>
    <path d="M142 11Q88 20 34 15Q24 14 18 8" stroke={p.canto} strokeWidth={4.5} strokeLinecap="round" fill="none" /><ellipse cx={-6} cy={0} rx={9} ry={11} fill={p.som} /><ellipse cx={-6} cy={0} rx={5} ry={7} fill={p.canto} /><circle cx={132} cy={-4} r={3.6} fill={p.canto} />
    <g transform={`translate(66 -16) scale(${1 + 0.24 * susto})`}><defs><clipPath id={id}><ellipse rx={20} ry={20 * lim(parpa, 0.05)} /></clipPath></defs><circle r={24} fill={p.som} /><g clipPath={`url(#${id})`}><circle r={20} fill="#FFC22E" /><circle r={20} fill="none" stroke="#E8842A" strokeWidth={5} /><circle cx={mira[0] * 7} cy={mira[1] * 7} r={mezcla(10.5, 7.5, susto)} fill="#1A0F12" /><circle cx={mira[0] * 7 - 4} cy={mira[1] * 7 - 5} r={3.8} fill="#fff" /></g>{parpa < 0.5 && <path d="M-19 2Q0 9 19 2" stroke={p.canto} strokeWidth={4} fill="none" />}</g>
  </g>;
};

export type Pose = { f: number; ph?: number; tilt?: number; cresta?: number; piel?: Piel; cola?: number; onda?: number; boca?: number; mira?: P2; parpa?: number; susto?: number; pies?: [P2, number][]; brazos?: [number, number][]; abre?: number; cuello?: number; gorda?: number; periodo?: number };
/** Basilisco de lado, mirando a la derecha. Origen en la cadera. `ph` en ciclos; con `pies` se fijan los tobillos. */
export const Basilisco: React.FC<Pose> = ({ f, ph = 0, tilt = 36, cresta = 1, piel = CAFE, cola = 0, onda = 1, boca = 0, mira = [0.5, 0], parpa = 1, susto = 0, pies, brazos, abre, cuello = -8, gorda = 1, periodo = 16 }) => {
  const p = piel, lej = oscura(p, 0.34), ta = -tilt;
  const col: P2[] = [[0, 0]], rec = Array.from({ length: 12 }, (_, i) => { const u = i / 11; return mezcla(180 + ta, 180 + 10 + cola, 1 - Math.pow(1 - u, 2.4)) + onda * (4 + 17 * u) * Math.sin(-u * 4.6 + (2 * Math.PI * f) / periodo); });
  rec.forEach((g) => col.push(suma(col[col.length - 1], 78, g)));
  const tro: P2[] = [[0, 0]]; [ta - 6, ta - 3, ta, ta + 3, ta + 2, mezcla(ta, cuello - 14, 0.35), mezcla(ta, cuello - 14, 0.6)].forEach((g) => tro.push(suma(tro[tro.length - 1], 45, g)));
  const cab = tro[tro.length - 1], eje = [...[...col].reverse(), ...tro.slice(1)], g = gorda, an = [3, 6, 9, 12, 15, 18, 22, 27, 33, 40, 50, 62, 74, 88 * g, 100 * g, 104 * g, 96 * g, 82, 64, 56], { d, a, b, n } = cinta(eje, an);
  const L1 = pata(ph), L2 = pata(ph + 0.5), pie = (L: typeof L1) => lim(L.u < 0.5 ? 0.35 + L.u * 5 : 1 - (L.u - 0.5) * 6);
  const T1: [P2, number] = pies?.[0] ?? [[L1.x, L1.y], L1.ang], T2: [P2, number] = pies?.[1] ?? [[L2.x + 16, L2.y - 6], L2.ang];
  const hom: P2 = [mezcla(tro[5][0], b[17][0], 0.35), mezcla(tro[5][1], b[17][1], 0.5)], s = Math.sin(ph * 6.283), B = brazos ?? [[78 + 20 * s, 34 + 14 * s], [82 - 20 * s, 40 - 14 * s]];
  const vela = (i0: number, i1: number, h: number, dientes: number) => { const pt = (t: number, k: number): P2 => { const u = lim(t, 0, 1) * (i1 - i0) + i0, i = Math.min(i1 - 1, Math.floor(u)), q = u - i; return [mezcla(a[i][0], a[i + 1][0], q) + mezcla(n[i][0], n[i + 1][0], q) * k, mezcla(a[i][1], a[i + 1][1], q) + mezcla(n[i][1], n[i + 1][1], q) * k]; };
    const alto = (t: number) => h * cresta * Math.pow(Math.sin(Math.PI * lim(t, 0.02, 0.98)), 0.62), borde: P2[] = []; for (let i = 0; i <= dientes * 2; i++) { const t = i / (dientes * 2); borde.push(pt(t, alto(t) * (i % 2 ? 1 : 0.87))); }
    const base: P2[] = []; for (let i = 0; i <= 10; i++) base.push(pt(1 - i / 10, -10));
    return { d: "M" + borde.map((q) => q.map(n1).join(" ")).join("L") + "L" + base.map((q) => q.map(n1).join(" ")).join("L") + "Z", canto: suave(borde, false), rayos: Array.from({ length: dientes }, (_, i) => { const t = (i * 2 + 1) / (dientes * 2), q = pt(t, 0), r = pt(t, alto(t)); return `M${q.map(n1)}L${r.map(n1)}`; }).join("") }; };
  const lomo = vela(13, 18, 74, 10), rabo = vela(6, 12, 60, 11), raya = (k: number, i0: number, i1: number) => suave(eje.slice(i0, i1).map((q, i): P2 => [q[0] + n[i + i0][0] * an[i + i0] * k, q[1] + n[i + i0][1] * an[i + i0] * k]), false);
  const id = useId("bs");
  return <g>
    <Pierna p={lej} h={[14, 4]} t={T2[0]} ang={T2[1]} abre={abre ?? pie(L2)} /><Brazo p={lej} h={[hom[0] + 14, hom[1] - 4]} g1={B[1][0]} g2={B[1][1]} />
    {cresta > 0.06 && [rabo, lomo].map((v, i) => <g key={i}><path d={v.d} fill={p.canto} transform="translate(-4 4)" /><path d={v.d} fill={p.cresta} /><path d={v.rayos} stroke={p.rayo} strokeWidth={4.5} strokeLinecap="round" fill="none" opacity={0.8} /><path d={v.canto} stroke={p.luz} strokeWidth={4} fill="none" /></g>)}
    <defs><clipPath id={id}><path d={d} /></clipPath></defs><path d={d} fill={p.canto} transform="translate(-2 8)" /><path d={d} fill={p.base} />
    <g clipPath={`url(#${id})`}>
      <path d={suave([...eje.slice(9).map((q, i): P2 => [q[0] - n[i + 9][0] * an[i + 9] * 0.2, q[1] - n[i + 9][1] * an[i + 9] * 0.2]), ...[...b.slice(9)].reverse().map((q): P2 => [q[0] + 4, q[1] + 20])])} fill={p.panza} />
      <g transform={`rotate(${ta})`}><Trama caja={[-90, -70, 460, 170]} color={p.som} op={0.8} paso={10} g={{ ang: 90, desde: -34, hasta: 60, max: 0.75 }} /></g>
      {eje.map((q, i) => i < 2 || i > 18 ? null : <path key={i} d={`M${n1(a[i][0] + n[i][0] * 6)} ${n1(a[i][1] + n[i][1] * 6)}L${n1(q[0] + n[i][0] * an[i] * 0.02 + 9)} ${n1(q[1] + n[i][1] * an[i] * 0.02)}`} stroke={p.banda} strokeWidth={i < 12 ? 17 : 19} strokeLinecap="round" opacity={0.72} />)}
      <path d={raya(0.13, 11, 20)} stroke="#FFF0BE" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.95} /><path d={raya(0.42, 8, 20)} stroke={p.luz} strokeWidth={6} fill="none" opacity={0.7} />
    </g>
    <g transform={`translate(${n1(cab[0])} ${n1(cab[1])}) rotate(${cuello})`}><Cabeza p={p} cresta={cresta} boca={boca} mira={mira} parpa={parpa} susto={susto} /></g>
    <Pierna p={p} h={[0, 6]} t={T1[0]} ang={T1[1]} abre={abre ?? pie(L1)} /><Brazo p={p} h={hom} g1={B[0][0]} g2={B[0][1]} />
  </g>;
};

/* ── agua ── */
export const Gotas: React.FC<{ x: number; y: number; t: number; n?: number; s?: number; sem?: number; dir?: number; c?: string }> = ({ x, y, t, n = 12, s = 1, sem = 1, dir = -0.4, c = "#F2FFFD" }) => {
  if (t <= 0 || t >= 1) return null; const r = azar(sem * 97 + 5);
  return <g fill={c}>{Array.from({ length: n }, (_, i) => { const x0 = (r() - 0.5) * 130, vx = (r() - 0.5 + dir * 0.5) * 330 + x0, vy = 190 + r() * 330, z = 5 + r() * 10, px = x + (x0 + vx * t) * s, py = y - (vy * t - 520 * t * t) * s; return py > y + 8 ? null : <ellipse key={i} cx={n1(px)} cy={n1(py)} rx={n1(z * s * (1 - 0.5 * t) * lim(0.35 + t * 5))} ry={n1(z * 1.35 * s * (1 - 0.5 * t) * lim(0.35 + t * 5))} transform={`rotate(${n1((vx / vy) * 40)} ${n1(px)} ${n1(py)})`} />; })}</g>;
};
/** Hueco de aire que abre un pie. `e` = ciclos desde el golpe; (px,py) = fondo mientras el pie está adentro. */
export const Hueco: React.FC<{ x: number; y: number; e: number; px: number; py: number; s?: number; id: number; aire?: [string, string] }> = ({ x, y, e, px, py, s = 1, id, aire = ["#E9FFF8", "#A9F0EC"] }) => {
  const g = useId("hu"); if (e < 0 || e > 1.5) return null;
  const ab = lim(e / 0.3), ci = lim((e - 0.5) / 0.34), w = (52 + 50 * ab) * s * (1 - 0.62 * ci), cin = mezcla(0.94, 0.12, lim((e - 0.42) / 0.36)), fon = y + (py - y) * (1 - 0.55 * ci), bx = px, wb = (46 + 26 * ab) * s * (1 - 0.5 * ci), mx = mezcla(x, bx, 0.5), my = mezcla(y, fon, 0.52), viv = 1 - lim((e - 0.78) / 0.1), h = (30 + 62 * Math.sin(Math.PI * lim(e / 0.62))) * s * (e < 0.62 ? 1 : 0);
  const d = `M${n1(x - w * 1.18)} ${n1(y - 3)}C${n1(x - w)} ${n1(y + 8)} ${n1(mx - w * cin)} ${n1(my - 40 * s)} ${n1(mx - w * cin)} ${n1(my)}C${n1(mx - w * cin)} ${n1(my + 30 * s)} ${n1(bx - wb)} ${n1(fon - 34 * s)} ${n1(bx - wb * 0.8)} ${n1(fon - 8 * s)}Q${n1(bx)} ${n1(fon + 26 * s)} ${n1(bx + wb * 0.8)} ${n1(fon - 8 * s)}C${n1(bx + wb)} ${n1(fon - 34 * s)} ${n1(mx + w * cin)} ${n1(my + 30 * s)} ${n1(mx + w * cin)} ${n1(my)}C${n1(mx + w * cin)} ${n1(my - 40 * s)} ${n1(x + w)} ${n1(y + 8)} ${n1(x + w * 1.18)} ${n1(y - 3)}Z`;
  return <g><defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={aire[0]} /><stop offset="1" stopColor={aire[1]} /></linearGradient></defs>
    {viv > 0 && <g opacity={viv}><path d={d} fill={`url(#${g})`} /><path d={d} fill="none" stroke="#fff" strokeWidth={6 * s} opacity={0.9} /><path d={`M${n1(mx - w * cin * 0.72)} ${n1(my - 26 * s)}Q${n1(mx - w * cin * 0.8)} ${n1(my + 14 * s)} ${n1(bx - wb * 0.6)} ${n1(fon - 24 * s)}`} stroke="#fff" strokeWidth={8 * s} strokeLinecap="round" fill="none" opacity={0.8} /></g>}
    {h > 4 && <g fill="#F2FFFD" opacity={1 - lim((e - 0.45) / 0.17)}><path d={`M${n1(x - w * 1.3)} ${n1(y + 4)}Q${n1(x - w * 1.25)} ${n1(y - h * 0.6)} ${n1(x - w * 1.75)} ${n1(y - h)}Q${n1(x - w * 1.0)} ${n1(y - h * 0.8)} ${n1(x - w * 0.92)} ${n1(y + 4)}Z`} /><path d={`M${n1(x + w * 1.3)} ${n1(y + 4)}Q${n1(x + w * 1.2)} ${n1(y - h * 0.5)} ${n1(x + w * 1.6)} ${n1(y - h * 0.75)}Q${n1(x + w * 1.0)} ${n1(y - h * 0.7)} ${n1(x + w * 0.92)} ${n1(y + 4)}Z`} /></g>}
    {e > 0.62 && Array.from({ length: 9 }, (_, i) => { const q = lim((e - 0.62 - (i % 3) * 0.05) / 0.75), a = i * 2.4 + id; return q <= 0 || q >= 1 ? null : <circle key={i} cx={n1(bx + Math.cos(a) * (14 + 40 * q) * s)} cy={n1(mezcla(fon + 10 * s, y + 14, Math.pow(q, 1.5)) + Math.sin(a) * 24 * s * (1 - q))} r={n1((6 + (i % 4) * 4.5) * s * (1 - 0.35 * q))} fill="#D8FFFB" fillOpacity={0.35} stroke="#fff" strokeWidth={3.5 * s} />; })}
    <Gotas x={x} y={y} t={e * 1.15} s={s} sem={id + 3} />
  </g>;
};
/** Fondo del agua (detrás del animal) y velo (delante). */
export const AguaAtras: React.FC<{ f: number; y: number; av: number; c?: [string, string, string]; id0?: string }> = ({ f, y, av, c = ["#35C9C2", "#127E93", "#0A3F63"] }) => { const id = useId("aa"), s = superficie(y - 26, 9, 420, av / 90 + 1, 2300);
  return <g data-fondo={1}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={y} x2={0} y2={y + 780}><stop offset="0" stopColor={c[0]} /><stop offset=".42" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient></defs>
    <path d={s.area} fill={mezclaColor(c[0], "#FFFFFF", 0.38)} /><rect x={-400} y={y} width={1900} height={1700} fill={`url(#${id})`} />
    {[0, 1, 2, 3, 4].map((i) => { const x = ((i * 330 - av * 0.35) % 1650 + 1650) % 1650 - 260; return <path key={i} d={`M${n1(x)} ${y}L${n1(x + 90)} ${y}L${n1(x - 260)} ${y + 1400}L${n1(x - 560)} ${y + 1400}Z`} fill="#E9FFF0" opacity={0.09 + 0.04 * Math.sin(f / 20 + i * 2)} />; })}
    <Trama caja={[-300, y, 1700, 1300]} color={mezclaColor(c[2], "#02122B", 0.3)} op={0.55} paso={14} g={{ ang: 90, desde: y + 230, hasta: y + 900, max: 0.8 }} />
    {Array.from({ length: 14 }, (_, i) => { const x = ((i * 211 - av * (0.6 + (i % 3) * 0.2)) % 1400 + 1400) % 1400 - 150; return <circle key={i} cx={n1(x)} cy={n1(y + 90 + ((i * 173) % 560) + vive(f, 8, 70, i))} r={3 + (i % 3) * 2} fill="#EFFFF8" opacity={0.4} />; })}</g>; };
export const AguaFrente: React.FC<{ f: number; y: number; av: number; c?: string; op?: number }> = ({ f, y, av, c = "#0E8E9E", op = 0.3 }) => { const s = superficie(y, 5, 300, av / 48, 2300);
  return <g data-qa="deco" pointerEvents="none"><path d={s.area} fill={c} opacity={op} /><path d={s.linea} stroke="#F4FFFC" strokeWidth={7} fill="none" opacity={0.92} /><path d={s.linea} transform="translate(0 13)" stroke="#CFFFF6" strokeWidth={4} fill="none" opacity={0.45} />
    {Array.from({ length: 7 }, (_, i) => { const x = ((i * 233 - av * 1.15) % 1600 + 1600) % 1600 - 220; return <path key={i} d={`M${n1(x)} ${y + 26 + (i % 3) * 13}q34 -9 ${72 + (i % 3) * 22} 0`} stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.5} />; })}</g>; };
/** Los huecos de las dos patas de una carrera. hx,hy = cadera en pantalla. */
export const Huellas: React.FC<{ hx: number; hy: number; s: number; ph: number; y: number; desde?: number; solo?: 0 | 1 }> = ({ hx, hy, s, ph, y, desde = -99, solo }) => <>{[0.5, 0].filter((o) => solo === undefined || o === (solo ? 0.5 : 0)).flatMap((o) => { const q = ph + o, k0 = Math.floor(q); return [1, 0].map((k) => { const n = k0 - k, e = q - n; if (n - o < desde) return null; const L = pata(Math.min(e, 0.54)), cx = hx + (152 - e * ZANCADA) * s, fx = L.x + Math.cos(L.ang * R) * 84, fy = L.y + Math.sin(L.ang * R) * 116, ex = Math.max(0, e - 0.5) * ZANCADA; return <Hueco key={`${o}-${n}`} id={n * 2 + (o ? 1 : 0)} e={e} x={cx} y={y} px={hx + (fx - ex) * s} py={hy + (Math.max(fy, AGUA + 20) + 16) * s} s={s} />; }); })}</>;

/* ── selva ── */
const HOJA = (r: () => number, L: number) => suave([[0, 0], [L * 0.3, -L * (0.13 + r() * 0.05)], [L * 0.72, -L * 0.12], [L, 0], [L * 0.7, L * 0.11], [L * 0.28, L * 0.12]]);
const MATAS = (() => { const r = azar(21); return Array.from({ length: 9 }, () => Array.from({ length: 11 }, (_, i) => ({ a: -172 + i * 16 + r() * 12, L: 150 + r() * 130, d: HOJA(r, 150 + r() * 130), t: r() }))); })();
export type Tono = { cielo: [string, string, string]; lej: string; med: string; cer: string; luz: string };
export const MANANA: Tono = { cielo: ["#0F5E63", "#46B9A0", "#F4F0B0"], lej: "#5EC0A0", med: "#1F8F72", cer: "#0E5A55", luz: "#C8F28A" };
export const TARDE: Tono = { cielo: ["#5B2A6E", "#E0665A", "#FFD27A"], lej: "#D9785F", med: "#93436A", cer: "#4C2456", luz: "#FFC36B" };
export const SOL: Tono = { cielo: ["#0C5A8A", "#3FB4DC", "#E6FAEC"], lej: "#7FD6C0", med: "#2FA57E", cer: "#12705F", luz: "#E0F78C" };
const Mata: React.FC<{ i: number; x: number; y: number; s: number; c: string; luz: string; f: number }> = ({ i, x, y, s, c, luz, f }) => <g transform={`translate(${n1(x)} ${y}) scale(${s})`}>{MATAS[i % 9].map((h, j) => <g key={j} transform={`rotate(${n1(h.a + vive(f, 2, 80, i + j))})`}><path d={h.d} fill={mezclaColor(c, luz, h.t * 0.35)} /><path d={`M8 0H${n1(h.L * 0.85)}`} stroke={luz} strokeWidth={3.5} opacity={0.35} /></g>)}</g>;
export const Selva: React.FC<{ f: number; y: number; av: number; t?: Tono }> = ({ f, y, av, t = MANANA }) => {
  const id = useId("se"), fila = (n: number, paso: number, k: number, yy: number, s: number, c: string, luz: string) => Array.from({ length: n }, (_, i) => { const T = n * paso, x = ((i * paso - av * k) % T + T) % T - paso; return <Mata key={i} i={i} x={x} y={yy} s={s * (0.85 + (i % 3) * 0.16)} c={c} luz={luz} f={f} />; });
  return <g data-fondo={1}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={y}><stop offset="0" stopColor={t.cielo[0]} /><stop offset=".5" stopColor={t.cielo[1]} /><stop offset="1" stopColor={t.cielo[2]} /></linearGradient></defs><rect x={-400} y={-400} width={1900} height={y + 420} fill={`url(#${id})`} />
    <Trama caja={[-10, 0, 1100, y]} color={t.cielo[2]} op={0.4} paso={15} g={{ tipo: "radial", cx: 700, cy: y - 240, desde: 560, hasta: 60, max: 0.8 }} />
    {[0, 1, 2, 3].map((i) => { const x = ((i * 420 - av * 0.12) % 1680 + 1680) % 1680 - 250; return <path key={i} d={suave([[x, -60], [x + 18, 300], [x - 6, 700], [x - 40, y + 20], [x + 120, y + 20], [x + 82, 700], [x + 92, 300], [x + 104, -60]])} fill={mezclaColor(t.lej, t.cielo[1], 0.35)} opacity={0.75} />; })}
    {fila(7, 250, 0.2, y - 30, 1.15, t.lej, t.luz)}{fila(7, 260, 0.42, y + 6, 0.95, t.med, t.luz)}
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={n1(((i * 187 - av * 0.3) % 1300 + 1300) % 1300 - 100)} cy={n1(420 + ((i * 131) % 460) + vive(f, 14, 60, i))} r={3 + (i % 3) * 1.6} fill="#FFFBD0" opacity={0.35 + 0.3 * Math.sin(f / 9 + i * 2)} />)}</g>;
};
/** Rama gruesa con hojas y musgo; el lomo pasa por y=0. */
export const Rama: React.FC<{ f: number }> = ({ f }) => { const d = tira([[-760, 90], [-420, 40], [-120, 34], [180, 38], [430, 76], [620, 130]], [150, 104, 78, 70, 48, 20]); return <g>
  <Mata i={2} x={-330} y={30} s={0.75} c="#167A5C" luz="#C8F28A" f={f} /><Vol d={d} caja={[-780, -30, 1420, 240]} base="#7A5140" sombra="#47283A" canto="#2E1A2E" cantoDy={14} ang={90} desde={0.2} hasta={0.75}><path d={suave([[-760, 24], [-420, -8], [-120, -4], [180, 4], [430, 54], [430, 66], [180, 20], [-120, 16], [-420, 12], [-760, 50]])} fill="#9BCB4E" /></Vol>
  {[-520, -260, 40, 250].map((x, i) => <path key={i} d={`M${x} 62q60 -14 120 4`} stroke="#4A2A36" strokeWidth={7} strokeLinecap="round" fill="none" />)}<g transform="translate(560 112)"><Mata i={5} x={0} y={0} s={0.62} c="#167A5C" luz="#C8F28A" f={f + 30} /></g></g>; };

/* ── gavilán en vuelo, visto de lado y abajo ── */
export const Gavilan: React.FC<{ f: number }> = ({ f }) => { const b = Math.sin(f / 3.2) * 0.22; return <g>
  {[-1, 1].map((l) => <g key={l} transform={`rotate(${l * b * 40})`}><path d={suave([[0, -10], [l * 90, -74], [l * 210, -92], [l * 330, -40], [l * 300, -26], [l * 312, 6], [l * 268, -4], [l * 262, 30], [l * 214, 8], [l * 120, 30], [0, 34]], true, 0.7)} fill="#3A2238" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${l * (110 + i * 48)} ${-44 - i * 5}L${l * (120 + i * 46)} ${8 - i * 4}`} stroke="#8A5A55" strokeWidth={7} strokeLinecap="round" />)}</g>)}
  <path d={suave([[-60, 100], [-22, 20], [-34, -30], [0, -76], [34, -30], [22, 20], [60, 100], [0, 116]])} fill="#55324A" /><path d="M-30 70L-34 104M0 74V110M30 70L34 104" stroke="#C99A7A" strokeWidth={8} strokeLinecap="round" /><circle cy={-66} r={26} fill="#55324A" /><path d="M-9 -88Q0 -118 9 -88Z" fill="#FFC93C" /><circle cx={-11} cy={-74} r={5} fill="#FFC93C" /><circle cx={11} cy={-74} r={5} fill="#FFC93C" /></g>; };

/* ── Colombia (contorno propio, simplificado) y tierras bajas donde vive ── */
const COL: P2[] = [[-71.3, 12.4], [-72.2, 11.9], [-73.3, 11.3], [-74.9, 11.1], [-75.6, 10.2], [-76.4, 8.9], [-76.9, 8.4], [-77.4, 8.7], [-77.3, 7.8], [-77.9, 7.2], [-77.4, 6.3], [-77.4, 5.4], [-77.4, 4.1], [-77.1, 3.7], [-78.2, 2.6], [-78.9, 1.6], [-77.8, 0.8], [-76.4, 0.3], [-75.2, -0.1], [-74.2, -1.0], [-73.2, -2.1], [-71.8, -2.3], [-70.2, -2.8], [-70.0, -4.2], [-69.6, -1.6], [-69.4, -0.6], [-69.8, 1.1], [-68.0, 1.9], [-67.2, 2.4], [-67.7, 4.0], [-67.5, 6.1], [-69.4, 6.2], [-71.5, 7.0], [-72.4, 7.5], [-72.7, 9.1], [-73.2, 9.9], [-72.4, 11.1], [-71.5, 11.8]];
const VIVE: P2[] = [[-73.3, 11.2], [-74.9, 11.0], [-75.6, 10.1], [-76.4, 8.8], [-77.2, 7.9], [-77.7, 7.1], [-77.3, 6.2], [-77.3, 4.6], [-76.8, 5.2], [-76.5, 7.2], [-75.4, 7.9], [-74.8, 6.6], [-74.2, 6.6], [-73.9, 8.6], [-73.6, 10.2]];
const mapa = (p: P2[]) => "M" + p.map(([a, b]) => `${n1((a + 73.2) * 19)} ${n1(-(b - 4.4) * 19)}`).join("L") + "Z";
export const Colombia: React.FC<{ f: number; k: number }> = ({ f, k }) => { const id = useId("co"); return <g strokeLinejoin="round"><path d={mapa(COL)} fill="#0B3A4A" transform="translate(5 9)" /><path d={mapa(COL)} fill="#F4EBDD" stroke="#F4EBDD" strokeWidth={7} /><defs><clipPath id={id}><path d={mapa(COL)} /></clipPath></defs><g clipPath={`url(#${id})`}><Trama caja={[-130, -170, 270, 350]} color="#D9B98A" paso={9} g={{ ang: 45, desde: -60, hasta: 190, max: 0.6 }} /><path d={mapa(VIVE)} fill="#1FA36B" stroke="#1FA36B" strokeWidth={9} opacity={k} /></g><path d={mapa(VIVE)} fill="none" stroke="#D9F942" strokeWidth={5} opacity={k * (0.6 + 0.4 * Math.sin(f / 4))} /></g>; };

/* ── la pata trasera de cerca, desde arriba. Dedos 1 a 5; flecos en 3, 4 y 5, al lado de afuera ── */
export const PataGigante: React.FC<{ f: number; abre: number }> = ({ f, abre }) => {
  const p = CAFE, D: { L: number; a: number; w: number; o: P2; fl: boolean }[] = [{ L: 190, a: -138, w: 38, o: [-62, 6], fl: false }, { L: 305, a: -114, w: 40, o: [-46, -30], fl: false }, { L: 420, a: -96, w: 42, o: [-14, -46], fl: true }, { L: 490, a: -77, w: 44, o: [24, -40], fl: true }, { L: 330, a: -46, w: 40, o: [56, 0], fl: true }];
  return <g>
    {D.map((q, i) => { const g = q.a + (i - 2) * 3 * abre + vive(f, 1, 60, i), n = 7, c: P2[] = Array.from({ length: n }, (_, k) => suma(q.o, (q.L * k) / (n - 1), g + (k / (n - 1)) * (i - 2) * 4)), w = c.map((_, k) => q.w * (1.12 - 0.5 * (k / (n - 1))) + (k % 2 ? 3 : 0)), z = cinta(c, w), m = Math.round(q.L / 27);
      return <g key={i}>
        {q.fl && Array.from({ length: m }, (_, k) => { const t = 0.12 + (k / m) * 0.8, u = t * (n - 1), j = Math.min(n - 2, Math.floor(u)), v = u - j, bx = mezcla(z.b[j][0], z.b[j + 1][0], v), by = mezcla(z.b[j][1], z.b[j + 1][1], v), e = lim(abre * 1.5 - (k / m) * 0.5), h = (30 + 26 * Math.sin(Math.PI * t)) * (0.55 + 0.45 * e); return <g key={k} transform={`translate(${n1(bx)} ${n1(by)}) rotate(${n1(g + mezcla(14, 82, e))})`}><path d={`M-5 -13L${n1(h * 0.75)} -13Q${n1(h * 1.1)} 0 ${n1(h * 0.75)} 13L-5 13Z`} fill={k % 2 ? "#FFC45A" : "#FFB03A"} stroke={p.canto} strokeWidth={3.5} /><path d={`M4 0H${n1(h * 0.6)}`} stroke="#FFF0BE" strokeWidth={4} strokeLinecap="round" /></g>; })}
        <path d={z.d} fill={p.canto} transform="translate(-6 9)" /><Vol d={z.d} caja={[-420, -640, 900, 760]} base={p.base} sombra={p.som} paso={11} radial={{ ang: 100, desde: -340, hasta: 260, max: 0.55 }}>{Array.from({ length: m + 2 }, (_, k) => { const t = k / (m + 1), u = Math.min(n - 1.001, t * (n - 1)), j = Math.floor(u), v = u - j; return <path key={k} d={`M${n1(mezcla(z.a[j][0], z.a[j + 1][0], v))} ${n1(mezcla(z.a[j][1], z.a[j + 1][1], v))}Q${n1(mezcla(c[j][0], c[j + 1][0], v) + 5 * Math.cos(g * R))} ${n1(mezcla(c[j][1], c[j + 1][1], v) + 9 * Math.sin(g * R))} ${n1(mezcla(z.b[j][0], z.b[j + 1][0], v))} ${n1(mezcla(z.b[j][1], z.b[j + 1][1], v))}`} stroke={p.som} strokeWidth={4.5} fill="none" />; })}<path d={suave(z.a.map((s, k): P2 => [mezcla(s[0], c[k][0], 0.35), mezcla(s[1], c[k][1], 0.35)]), false)} stroke={p.luz} strokeWidth={8} fill="none" opacity={0.7} /></Vol>
        <g transform={`translate(${n1(c[n - 1][0])} ${n1(c[n - 1][1])}) rotate(${n1(g + (i - 2) * 4)})`}><path d="M-8 -11Q30 -10 48 7Q22 8 -8 11Z" fill="#3A1E16" /><path d="M2 -5Q22 -5 32 1" stroke="#B98A6A" strokeWidth={4} fill="none" strokeLinecap="round" /></g>
      </g>; })}
    <Vol d={suave([[-92, 20], [-66, -52], [0, -74], [66, -50], [92, 16], [74, 130], [66, 290], [72, 560], [84, 1000], [-84, 1000], [-72, 560], [-60, 290], [-78, 130]])} caja={[-110, -90, 220, 1100]} base={p.base} sombra={p.som} canto={p.canto} cantoDx={-7} cantoDy={9} ang={20} desde={0.35}>
      {Array.from({ length: 9 }, (_, j) => Array.from({ length: 5 }, (_, i) => <path key={`${j}-${i}`} d={`M${-88 + i * 42 + (j % 2) * 20} ${-30 + j * 44}q19 26 38 0`} stroke={p.som} strokeWidth={4.5} fill="none" opacity={0.75} />))}{[150, 260, 370, 480, 600, 720].map((y) => <path key={y} d={`M-90 ${y}Q0 ${y - 34} 90 ${y}`} stroke={p.banda} strokeWidth={24} fill="none" opacity={0.6} />)}<path d="M-50 -20Q-64 90 -46 300" stroke={p.luz} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.7} /></Vol>
  </g>;
};

/* ── de frente, corriendo hacia la cámara ── */
export const Frente: React.FC<{ f: number; ph: number }> = ({ f, ph }) => {
  const p = CAFE, bal = 6 * Math.sin(ph * 6.283), Lp = (l: number, u0: number, op: number, k: number) => { const u = ph + u0 + (l > 0 ? 0.5 : 0), y = 168 - 92 * Math.max(0, Math.sin(u * 6.283)), x = l * (118 + 46 * Math.max(0, Math.cos(u * 6.283 + 0.6))), kx = l * 168, ky = 58 - 34 * Math.max(0, Math.sin(u * 6.283)); return <g key={`${l}${k}`} opacity={op}>
    {[-2, -1, 0, 1, 2].map((i) => <g key={i}><path d={tira([[x, y], suma([x, y], 38, 90 + i * 27 - l * 14), suma([x, y], 74 + (i === l || i === 0 ? 16 : 0), 90 + i * 25 - l * 14)], [15, 25, 9])} fill="#FFB347" stroke={p.canto} strokeWidth={2.5} /><path d={tira([[x, y], suma([x, y], 38, 90 + i * 27 - l * 14), suma([x, y], 76, 90 + i * 25 - l * 14)], [14, 11, 6])} fill={p.base} /></g>)}
    <path d={tira([[l * 34, 20], [kx, ky], [x, y]], [66, 42, 24])} fill={p.canto} transform="translate(0 7)" /><path d={tira([[l * 34, 20], [kx, ky], [x, y]], [66, 42, 24])} fill={p.base} /><path d={`M${kx * 0.55} ${ky * 0.55 + 6}l${l * 8} 26M${kx * 0.8} ${ky * 0.8}l${l * 4} 24`} stroke={p.banda} strokeWidth={9} strokeLinecap="round" /></g>; };
  const id = useId("fr");
  return <g transform={`rotate(${bal * 0.5})`}>
    <path d={tira(Array.from({ length: 8 }, (_, i): P2 => [Math.sin(ph * 6.283 - i * 0.6) * (6 + i * 9), -40 - i * 42]), [50, 44, 36, 28, 22, 16, 10, 5])} fill={p.som} transform="translate(0 -40)" />
    {[-1, 1].flatMap((l) => [Lp(l, -0.16, 0.26, 0), Lp(l, -0.08, 0.42, 1), Lp(l, 0, 1, 2)])}
    <defs><clipPath id={id}><path d={suave([[-62, 40], [-76, -60], [-58, -190], [0, -230], [58, -190], [76, -60], [62, 40], [0, 74]])} /></clipPath></defs>
    <path d={suave([[-62, 40], [-76, -60], [-58, -190], [0, -230], [58, -190], [76, -60], [62, 40], [0, 74]])} fill={p.canto} transform="translate(0 9)" /><g clipPath={`url(#${id})`}><rect x={-120} y={-260} width={240} height={360} fill={p.base} /><path d="M-44 90Q-62 -80 -34 -240H34Q62 -80 44 90Z" fill={p.panza} />{[-150, -100, -50, 0].map((y) => <path key={y} d={`M-80 ${y}q24 14 32 6M80 ${y}q-24 14 -32 6`} stroke={p.banda} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.75} />)}<Trama caja={[-90, -240, 180, 330]} color={p.som} op={0.6} paso={10} g={{ ang: 90, desde: -140, hasta: 120, max: 0.6 }} /></g>
    {[-1, 1].map((l) => <g key={l}>{[-28, 0, 28].map((a) => <path key={a} d={tira([[l * 150, -110 + bal * l], suma([l * 150, -110 + bal * l], 18, (l > 0 ? 40 : 140) + a), suma([l * 150, -110 + bal * l], 36, (l > 0 ? 44 : 136) + a)], [9, 7, 3])} fill={p.som} />)}<path d={tira([[l * 46, -172], [l * 112, -158], [l * 150, -110 + bal * l]], [36, 25, 15])} fill={p.canto} transform="translate(0 6)" /><path d={tira([[l * 46, -172], [l * 112, -158], [l * 150, -110 + bal * l]], [36, 25, 15])} fill={p.base} /></g>)}
    <g transform={`translate(${bal} ${-262 + Math.abs(bal) * 0.6}) rotate(${-bal * 0.6}) scale(1.22)`}>
      <path d="M-20 -30C-26 -100 -12 -150 0 -168C12 -150 26 -100 20 -30Z" fill={p.canto} transform="translate(0 4)" /><path d="M-20 -30C-26 -100 -12 -150 0 -168C12 -150 26 -100 20 -30Z" fill={p.cresta} /><path d="M0 -30V-156M-10 -34L-8 -118M10 -34L8 -118" stroke={p.rayo} strokeWidth={5} strokeLinecap="round" />
      <path d={suave([[-70, 4], [-62, -40], [-30, -62], [0, -66], [30, -62], [62, -40], [70, 4], [46, 48], [0, 64], [-46, 48]])} fill={p.canto} transform="translate(0 8)" /><Vol d={suave([[-70, 4], [-62, -40], [-30, -62], [0, -66], [30, -62], [62, -40], [70, 4], [46, 48], [0, 64], [-46, 48]])} caja={[-80, -70, 160, 140]} base={p.base} sombra={p.som} ang={90} desde={0.5} paso={9}><path d="M-80 26Q0 6 80 26V80H-80Z" fill={p.panza} /><path d="M-36 -50Q0 -62 36 -50" stroke={p.luz} strokeWidth={9} strokeLinecap="round" fill="none" /></Vol>
      <path d="M-52 26Q-24 14 0 24Q24 14 52 26Q28 58 0 58Q-28 58 -52 26Z" fill="#7C1F3A" /><path d="M-26 46Q0 34 26 46Q10 57 0 57Q-12 57 -26 46Z" fill="#FF7F93" /><path d="M-54 25Q-24 13 0 23Q24 13 54 25" stroke={p.canto} strokeWidth={5} fill="none" strokeLinecap="round" /><circle cx={-12} cy={2} r={4} fill={p.canto} /><circle cx={12} cy={2} r={4} fill={p.canto} />
      {[-1, 1].map((l) => <g key={l} transform={`translate(${l * 57} -24)`}><circle r={25} fill={p.som} /><circle r={21} fill="#FFC22E" /><circle r={21} fill="none" stroke="#E8842A" strokeWidth={5} /><circle cx={-l * 3} cy={2} r={9} fill="#1A0F12" /><circle cx={-l * 3 - 4} cy={-4} r={4} fill="#fff" /></g>)}
    </g>
  </g>;
};

/* ── la persona ── */
const PIEL = "#D98E5F", PIELS = "#A85A42", PIELC = "#6E3034";
export const Persona: React.FC<{ f: number; ph: number; infla?: number; rojo?: number; grita?: number }> = ({ f, ph, infla = 0, rojo = 0, grita = 0 }) => {
  const s = Math.sin(ph * 6.283), pierna = (o: number, lejos: boolean, op = 1, key = "") => { const u = (ph + o) * 6.283, h: P2 = [lejos ? 8 : -6, 0], t: P2 = [40 + 92 * Math.cos(u), 168 + 62 * Math.sin(u)], k = rodilla(h, t, 118, 116), c = lejos ? PIELS : mezclaColor(PIEL, "#E8503A", rojo * 0.35), g = 1 + infla * 1.55, m: P2 = [mezcla(h[0], k[0], 0.5), mezcla(h[1], k[1], 0.5)], q: P2 = [mezcla(k[0], t[0], 0.4) - 8 * infla, mezcla(k[1], t[1], 0.4)], a = Math.atan2(t[1] - k[1], t[0] - k[0]) / R - 74; return <g key={key} opacity={op}>
      <path d={tira([k, q, t], [44, 50 * (1 + infla * 1.25), 28])} fill={PIELC} transform="translate(0 6)" /><path d={tira([k, q, t], [44, 50 * (1 + infla * 1.25), 28])} fill={c} /><path d={tira([h, m, k], [74, 70 * g, 46])} fill={PIELC} transform="translate(0 6)" /><path d={tira([h, m, k], [74, 70 * g, 46])} fill={c} />
      <path d={tira([[h[0] - 4, h[1] - 6], [mezcla(h[0], k[0], 0.3), mezcla(h[1], k[1], 0.3)], [mezcla(h[0], k[0], 0.58), mezcla(h[1], k[1], 0.58)]], [84, 80 * mezcla(1, g, 0.9), 76 * mezcla(1, g, 0.92)])} fill={lejos ? "#16306E" : "#1D3F8C"} />
      {infla > 0.3 && !lejos && <path d={`M${n1(m[0] - 26)} ${n1(m[1] - 12)}q22 26 50 8M${n1(q[0] - 14)} ${n1(q[1] - 8)}q14 20 30 4`} stroke={PIELS} strokeWidth={7} strokeLinecap="round" fill="none" opacity={infla} />}
      <g transform={`translate(${n1(t[0])} ${n1(t[1])}) rotate(${n1(a)})`}><path d={suave([[-18, -14], [14, -14], [58, 4], [66, 16], [20, 20], [-20, 16]])} fill={c} stroke={PIELC} strokeWidth={4} /></g></g>; };
  const brazo = (o: number, lejos: boolean) => { const a = 90 + 62 * Math.sin((ph + o) * 6.283), h: P2 = [48 + (lejos ? 12 : -8), -178], c = suma(h, 82, a), m = suma(c, 78, a - 82), k = lejos ? PIELS : PIEL; return <g><path d={tira([h, c, m], [48, 38, 26])} fill={PIELC} transform="translate(0 6)" /><path d={tira([h, c, m], [48, 38, 26])} fill={k} /><circle cx={m[0]} cy={m[1]} r={20} fill={k} stroke={PIELC} strokeWidth={4} /></g>; };
  const cara = mezclaColor(PIEL, "#E8402E", rojo * 0.6);
  return <g transform={`rotate(${7 + 2 * s})`}>
    {brazo(0, true)}{pierna(0.5, true)}
    <path d={tira([[0, 10], [18, -80], [40, -190], [48, -224]], [96, 104, 118, 60])} fill="#8A2A3E" transform="translate(-3 7)" /><Vol d={tira([[0, 10], [18, -80], [40, -190], [48, -224]], [96, 104, 118, 60])} caja={[-70, -260, 190, 300]} base="#F0533F" sombra="#A82A3A" ang={150} desde={0.45}><path d="M-60 -120L140 -146V-108L-60 -82Z" fill="#FFF3E0" /></Vol>
    <path d={suave([[-52, -8], [0, -16], [52, -6], [66, 62], [6, 70], [-60, 58]])} fill="#1D3F8C" /><path d="M-48 8Q0 -2 52 10" stroke="#5C8BE8" strokeWidth={8} fill="none" />
    {infla > 0 && [0.12, 0.06].map((g, i) => pierna(-g, false, 0.25 + i * 0.12, "g" + i))}{pierna(0, false)}
    <g transform={`translate(66 -286) rotate(${4 + 3 * s})`}><path d="M-22 40L-14 78H26L22 40Z" fill={PIELS} /><path d={suave([[-62, -4], [-46, -56], [10, -70], [54, -42], [58, -2], [72, 14], [56, 22], [50, 48], [8, 60], [-40, 42]])} fill={PIELC} transform="translate(0 6)" /><path d={suave([[-62, -4], [-46, -56], [10, -70], [54, -42], [58, -2], [72, 14], [56, 22], [50, 48], [8, 60], [-40, 42]])} fill={cara} />
      <path d={suave([[-70, 18], [-76, -40], [-44, -86], [14, -94], [66, -62], [58, -36], [18, -48], [-14, -30], [-22, 0], [-38, 24]])} fill="#2A1A2E" /><path d="M-40 -66Q0 -88 40 -66" stroke="#6A4A66" strokeWidth={8} strokeLinecap="round" fill="none" /><ellipse cx={-26} cy={8} rx={11} ry={15} fill={PIELS} /><ellipse cx={32} cy={-10} rx={9} ry={12 * (1 - 0.2 * grita)} fill="#fff" /><circle cx={35} cy={-8} r={6} fill="#1A0F12" /><path d={`M18 ${-32 - 4 * grita}L46 ${-28 + 6 * rojo}`} stroke="#2A1A2E" strokeWidth={7} strokeLinecap="round" /><path d={suave([[22, 28 - 5 * grita], [50, 24 - 5 * grita], [46, 30 + 14 * grita], [30, 33 + 13 * grita]])} fill="#6A1530" /><path d={`M26 ${27 - 4 * grita}L48 ${24 - 4 * grita}`} stroke="#fff" strokeWidth={6 * lim(0.4 + grita)} /></g>
    {brazo(0.5, false)}
  </g>;
};
/** La persona nadando: solo cabeza y brazo por fuera. */
export const Nadador: React.FC<{ f: number }> = ({ f }) => { const a = f * 0.17; return <g><path d={tira([[-40, 20], [-40 - 60 * Math.cos(a), 10 - 70 * Math.max(-0.2, Math.sin(a))], [-10 + 120 * Math.cos(a), 20 - 120 * Math.max(-0.3, Math.sin(a))]], [44, 36, 24])} fill={PIEL} stroke={PIELC} strokeWidth={4} />
  <g transform={`translate(26 -34) rotate(${-8 + vive(f, 5, 36)})`}><path d={suave([[-62, -4], [-46, -56], [10, -70], [54, -42], [58, -2], [72, 14], [56, 22], [50, 48], [8, 60], [-40, 42]])} fill={PIEL} stroke={PIELC} strokeWidth={4} /><path d={suave([[-70, 18], [-76, -40], [-44, -86], [14, -94], [66, -62], [58, -36], [18, -48], [-14, -30], [-22, 0], [-38, 24]])} fill="#2A1A2E" /><path d="M-40 -66Q0 -88 40 -66" stroke="#6A4A66" strokeWidth={8} strokeLinecap="round" fill="none" /><ellipse cx={-26} cy={8} rx={11} ry={15} fill={PIELS} /><ellipse cx={32} cy={-10} rx={10} ry={13} fill="#fff" /><circle cx={30} cy={-13} r={6.5} fill="#1A0F12" /><path d="M18 -34L46 -36" stroke="#2A1A2E" strokeWidth={7} strokeLinecap="round" /><path d="M30 30Q42 24 52 27" stroke="#6A1530" strokeWidth={7} strokeLinecap="round" fill="none" /></g></g>; };
export const Burbujas: React.FC<{ f: number; x: number; y: number; n?: number; sube?: number; ancho?: number; op?: number }> = ({ f, x, y, n = 14, sube = 420, ancho = 150, op = 1 }) => <g opacity={op}>{Array.from({ length: n }, (_, i) => { const q = ((f * 0.9 + i * 13) % 56) / 56; return <circle key={i} cx={n1(x + (((i * 61) % 100) / 50 - 1) * ancho + vive(f, 9, 22, i))} cy={n1(y - sube * q)} r={n1((5 + (i % 4) * 4) * (0.6 + 0.5 * q))} fill="#D8FFFB" fillOpacity={0.3} stroke="#fff" strokeWidth={3.5} opacity={Math.sin(Math.PI * q)} />; })}</g>;
void C; void mancha;
