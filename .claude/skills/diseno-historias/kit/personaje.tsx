// Personaje 2D articulado: cabeza grande, contorno grueso, sombreado de 3 tonos + trama + brillo especular.
// Unidades: 500 = 1 metro, y hacia abajo, los pies en (0,0). Todo se mezcla con números para que nada salte.
import React from "react";
import { azar, lim, mezcla, sacude, suave, useId, vive, FPS } from "./base";
import { CARAS, Cara, mezclarCara, NomCara } from "./caras";
import { mz, TINTA } from "./mundo";
export const O = 12; // grosor del contorno
export type Vista = "f" | "p" | "e"; // frente (con giro g: 3/4), perfil, espalda
export type Gesto = keyof typeof GESTOS;
/** dedos: [ángulo, largo] desde la palma. pulgar primero. */
export const GESTOS = {
  relajada: [[60, 20], [100, 22], [85, 25], [70, 24], [112, 18]], abierta: [[10, 30], [60, 34], [85, 38], [110, 36], [135, 28]], puno: [[40, 14], [70, 13], [90, 14], [110, 13], [125, 10]],
  senala: [[35, 16], [90, 46], [80, 14], [100, 13], [115, 11]], pulgar: [[2, 40], [70, 14], [85, 15], [100, 14], [115, 11]], agarra: [[25, 26], [62, 24], [80, 24], [98, 22], [116, 18]],
  palma: [[0, 30], [62, 38], [82, 42], [100, 40], [120, 32]], pide: [[20, 28], [70, 30], [86, 33], [102, 31], [118, 25]], dos: [[40, 14], [72, 42], [102, 42], [100, 12], [120, 10]],
} as const;
export type Pose = {
  g: number; ladeo: number; cy: number; cx: number; // cabeza
  incl: number; salto: number; dx: number; aplasta: number; // cuerpo
  mi: [number, number]; md: [number, number]; ri: number; rd: number; gi: Gesto; gd: Gesto; ci: number; cd: number; // manos (destino, giro, gesto) y codos
  pi: [number, number]; pd: [number, number]; sent: number;
  cara: NomCara | Cara; habla: number; mx: number; my: number;
};
export const REPOSO: Pose = { g: 0, ladeo: 0, cy: 0, cx: 0, incl: 0, salto: 0, dx: 0, aplasta: 0, mi: [-128, -205], md: [128, -205], ri: 0, rd: 0, gi: "relajada", gd: "relajada", ci: -1, cd: 1, pi: [-48, 0], pd: [48, 0], sent: 0, cara: "neutra", habla: 0, mx: 0, my: 0 };
/** Curva con anticipación (retrocede 6 %) y rebote (se pasa 9 %). */
export const elastica = (x: number) => { if (x <= 0) return 0; if (x >= 1) return 1; if (x < 0.22) return -0.06 * Math.sin((x / 0.22) * Math.PI); const t = (x - 0.22) / 0.78; return 1 - Math.exp(-5.2 * t) * Math.cos(t * 7.4) ; };
export const blanda = (x: number) => { const t = lim(x); return t * t * (3 - 2 * t); };
export type Clave = [t: number, p: Partial<Pose>, dur?: number, curva?: (x: number) => number];
const cara = (c: NomCara | Cara): Cara => (typeof c === "string" ? CARAS[c] : c);
/** Claves de actuación → pose en el cuadro f. Cada clave hereda lo que no menciona. */
export const actuar = (f: number, claves: Clave[], base: Partial<Pose> = {}): Pose => {
  let P: any = { ...REPOSO, ...base }; P.cara = cara(P.cara);
  for (const [t, p, dur = 13, curva = elastica] of claves) {
    if (f < t) break; const k = curva((f - t) / dur), Q: any = { ...P };
    for (const q of Object.keys(p) as (keyof Pose)[]) { const a = P[q], b: any = p[q]; if (q === "cara") Q.cara = mezclarCara(a, cara(b), lim(blanda((f - t) / Math.min(7, dur)))); else if (q === "gi" || q === "gd") Q[q] = f - t > dur * 0.35 ? b : a; else if (Array.isArray(b)) Q[q] = b.map((v: number, i: number) => mezcla(a[i], v, k)); else Q[q] = mezcla(a, b, k); }
    P = Q;
  }
  return P;
};
export type Dibujo = (o: { L: (c: string, k?: number) => string; vista: Vista; g: number; f: number; lag: number; id: string }) => React.ReactNode;
export type Tipo = { piel: string; pelo: string; esc?: number; cab?: number; an?: number; panza?: number; ojos?: string; nariz?: number; cejas?: number; fem?: boolean; camisa: string; manga?: number; pant: string; zap: string; falda?: string; atras?: Dibujo; delante?: Dibujo; ropa?: Dibujo; cara?: Dibujo; oreja?: boolean; semilla?: number };

const pts = (p: number[][]) => suave(p as any);
const CABEZA = pts([[0, -152], [84, -142], [140, -92], [158, -14], [146, 62], [100, 122], [0, 146], [-100, 122], [-146, 62], [-158, -14], [-140, -92], [-84, -142]]);
const PERFIL = pts([[-30, -152], [50, -146], [112, -108], [138, -56], [136, -14], [150, 14], [172, 38], [152, 56], [136, 60], [139, 82], [124, 112], [78, 140], [0, 146], [-80, 128], [-134, 74], [-154, -6], [-138, -90], [-92, -138]]);
const trazo = (d: string, c: string, w: number, k?: any) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...k} />;

/** Mano: palma + dedos como trazos con contorno unido. */
export const Mano: React.FC<{ x: number; y: number; a: number; gesto: Gesto; esp: number; piel: string; som: string; k?: number }> = ({ x, y, a, gesto, esp, piel, som, k = 1 }) => {
  const D = GESTOS[gesto], d = D.map(([an, l], i) => { const t = (an * Math.PI) / 180, r0 = i ? 12 : 8; return `M${Math.cos(t) * r0} ${Math.sin(t) * r0}L${Math.cos(t) * (l + 14)} ${Math.sin(t) * (l + 14)}`; });
  return <g transform={`translate(${x} ${y}) rotate(${a}) scale(${esp * k} ${k})`}>
    {d.map((q, i) => <React.Fragment key={i}>{trazo(q, TINTA, (i ? 17 : 19) + O * 1.5)}</React.Fragment>)}<circle r={25 + O * 0.75} fill={TINTA} />
    {d.slice(1).map((q, i) => <React.Fragment key={i}>{trazo(q, piel, 17)}</React.Fragment>)}<circle r={25} fill={piel} /><path d="M-24 6A25 25 0 0 0 14 21A30 30 0 0 1 -24 6Z" fill={som} />
    {trazo(d[0], piel, 19)}{d.slice(1).map((q, i) => <React.Fragment key={"s" + i}>{i < 3 && trazo(`M${Math.cos(((D[i + 1][0] + D[i + 2][0]) / 360) * Math.PI) * 24} ${Math.sin(((D[i + 1][0] + D[i + 2][0]) / 360) * Math.PI) * 24}l0.1 0`, TINTA, 4)}</React.Fragment>)}
  </g>;
};
const codo = (a: number[], b: number[], l: number, s: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, l * l - Math.min(d / 2, l) ** 2)); return [(a[0] + b[0]) / 2 + (dy / d) * h * -s, (a[1] + b[1]) / 2 + (dx / d) * h * s]; };
/** Codo natural: siempre hacia afuera y abajo (s contrario al lado lo voltea). */
const codoB = (a: number[], b: number[], l: number, lado: number, s: number) => { const p = codo(a, b, l, 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v = [p[0] - m[0], p[1] - m[1]], q = lim((v[0] * lado + v[1] * 0.35) / 42, -1, 1) * (s * lado < 0 ? -1 : 1); /* suave: el brazo se acorta en vez de voltear el codo en un cuadro */ return [m[0] + v[0] * q, m[1] + v[1] * q]; };
const curvaBrazo = (a: number[], e: number[], b: number[]) => `M${a}C${mezcla(a[0], e[0], 0.75)} ${mezcla(a[1], e[1], 0.75)} ${mezcla(b[0], e[0], 0.75)} ${mezcla(b[1], e[1], 0.75)} ${b}`;
const enCurva = (a: number[], e: number[], b: number[], t: number) => { const p1 = [mezcla(a[0], e[0], 0.75), mezcla(a[1], e[1], 0.75)], p2 = [mezcla(b[0], e[0], 0.75), mezcla(b[1], e[1], 0.75)], u = 1 - t; return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * b[i]); };

export const Personaje: React.FC<{ tipo: Tipo; pose: Pose; f: number; vista?: Vista; espejo?: boolean; L?: (c: string, k?: number) => string; lado?: number; lag?: number; tiene?: { i?: React.ReactNode; d?: React.ReactNode }; simple?: boolean; sinPiernas?: boolean }> =
  ({ tipo: T, pose: p, f, vista = "f", espejo, L = (c) => c, lado = -1, lag = 0, tiene, simple, sinPiernas }) => {
    const id = useId("pj"), sem = T.semilla ?? 1, luzX = espejo ? -lado : lado;
    // vida: respiración, parpadeo con semilla y vaivén de cabeza
    const resp = Math.sin((f / 62) * 6.283 + sem), r = React.useMemo(() => { const z = azar(sem * 77 + 5), o: number[] = []; let t = z() * 50; for (let i = 0; i < 60; i++) { o.push(t); t += 38 + z() * 75; if (z() < 0.2) { o.push(t - 30); } } return o; }, [sem]);
    const pk = r.reduce((m, t) => Math.max(m, f >= t && f < t + 6 ? [0.55, 1, 1, 0.8, 0.45, 0.15][Math.floor(f - t)] : 0), 0);
    const c = { ...cara(p.cara) }; if (Math.min(c.abI, c.abD) > 0.2) { c.abI *= 1 - pk; c.abD *= 1 - pk; } c.mx += p.mx; c.my += p.my;
    if (p.habla) { const v = Math.abs(Math.sin(f * 0.83 + sem) * 0.7 + Math.sin(f * 1.37) * 0.45); c.o = Math.max(c.o * 0.5, v * 0.75 * p.habla); c.w *= 1 - 0.22 * Math.abs(Math.sin(f * 0.51)); c.t = Math.max(c.t, 0.7); }
    const piel = L(T.piel), pielS = L(mz(T.piel, "#5A1F3C", 0.3)), pielB = L(mz(T.piel, "#FFE9C8", 0.32)), pelo = L(T.pelo), cam = L(T.camisa), camS = L(mz(T.camisa, "#2B1450", 0.34)), camB = L(mz(T.camisa, "#FFFFFF", 0.42)), pant = L(T.pant), pantS = L(mz(T.pant, "#1A0E38", 0.4)), zap = L(T.zap);
    const an = (T.an ?? 100) * (vista === "p" ? 0.8 : 1), pz = T.panza ?? 0, hip = -196 + 116 * p.sent, dsent = 118 * p.sent;
    const g = vista === "f" ? lim(p.g, -1, 1) : 0, y0 = -462 + dsent, y1 = -188 + dsent;
    const cuerpo = vista === "p" ? pts([[-58, y0 + 10], [10, y0 - 6], [56, y0 + 20], [72 + pz * 0.8, y0 + 130], [70 + pz, y1 - 60], [58 + pz * 0.4, y1], [0, y1 + 12], [-62, y1 - 2], [-78, y1 - 80], [-76, y0 + 90]].map(([x, y]) => [x * (an / 80), y])) : pts([[-an * 0.72, y0 + 8], [0, y0 - 8], [an * 0.72, y0 + 8], [an * 0.98, y0 + 62], [an * 1.02 + pz, y0 + 170], [an * 1.0 + pz * 0.8, y1 - 30], [an * 0.82, y1 + 6], [0, y1 + 14], [-an * 0.82, y1 + 6], [-an * 1.0 - pz * 0.8, y1 - 30], [-an * 1.02 - pz, y0 + 170], [-an * 0.98, y0 + 62]]);
    // brazos
    const hx = vista === "p" ? 6 : an * 0.86, A1 = [-hx + g * 14, y0 + 44], A2 = [hx + g * 14, y0 + 44];
    const lim2 = (a: number[], b: number[], m: number) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return d > m ? [a[0] + ((b[0] - a[0]) / d) * m, a[1] + ((b[1] - a[1]) / d) * m] : b; };
    const LB = T.esc && T.esc < 0.8 ? 118 : 128, bz = (S: number[], M0: number[], s: number, a: number, ge: Gesto, esp: number, cosa: React.ReactNode, key: string) => {
      const M = lim2(S, [M0[0], M0[1] + dsent * 0.9], LB * 1.98), E = codoB(S, M, LB, key === "bi" ? -1 : 1, s), d = curvaBrazo(S, E, M), mt = T.manga ?? 0.42, sg: number[][] = []; for (let i = 0; i <= 8; i++) sg.push(enCurva(S, E, M, (i / 8) * mt)); const dm = "M" + sg.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L"), dmS = "M" + sg.slice(1, 7).map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L"), pf = sg[8], pa = sg[7], ln = Math.hypot(pf[0] - pa[0], pf[1] - pa[1]) || 1, nx = (-(pf[1] - pa[1]) / ln) * (22.5 + O / 2), ny = ((pf[0] - pa[0]) / ln) * (22.5 + O / 2), ruedo = `M${pf[0] - nx} ${pf[1] - ny}L${pf[0] + nx} ${pf[1] + ny}`, pre = enCurva(S, E, M, 0.86), ang = (Math.atan2(M[1] - pre[1], M[0] - pre[0]) * 180) / Math.PI - 90 + a;
      return <g key={key}>{trazo(d, TINTA, 32 + O * 2)}{trazo(d, piel, 32)}{trazo(d, pielS, 9, { transform: `translate(${-luzX * 9} 4)`, opacity: 0.8 })}
        <circle cx={S[0]} cy={S[1]} r={22.5 + O} fill={TINTA} />{trazo(dm, TINTA, 45 + O * 2, { strokeLinecap: "butt" })}{trazo(dm, cam, 45, { strokeLinecap: "butt" })}<circle cx={S[0]} cy={S[1]} r={22} fill={cam} />{trazo(dmS, camS, 11, { transform: `translate(${-luzX * 12} 3)` })}{trazo(ruedo, TINTA, O)}
        <Mano x={M[0]} y={M[1]} a={ang} gesto={ge} esp={esp} piel={piel} som={pielS} k={T.fem ? 0.92 : 1} />{cosa && <g transform={`translate(${M[0]} ${M[1]})`}>{cosa}</g>}</g>;
    };
    const pierna = (hx: number, q: number[], s: number, key: string) => { const H = [hx, hip], K = codo(H, q[1] > -4 || p.sent ? [q[0] * (1 + 0.5 * p.sent), q[1]] : q, 104, s), Q = [q[0] * (1 + 0.5 * p.sent), q[1] - 28], d = curvaBrazo(H, K, Q), dir = vista === "p" ? 1 : lim(q[0] / 30, -1, 1) * 0.55 + g * 0.6; return <g key={key}>
      {trazo(d, TINTA, 44 + O * 2)}{trazo(d, T.falda ? piel : pant, 44)}{trazo(d, T.falda ? pielS : pantS, 14, { transform: `translate(${-luzX * 13} 0)` })}
      <path d={pts([[-24, -26], [6, -30], [28 + 20 * Math.abs(dir), -14], [32 + 24 * Math.abs(dir), 4], [0, 8], [-30, 4]])} transform={`translate(${Q[0]} ${Q[1] + 20}) scale(${dir < 0 ? -1 : 1} 1)`} fill={zap} stroke={TINTA} strokeWidth={O * 0.9} strokeLinejoin="round" /></g>; };
    // cabeza
    const ec = (T.cab ?? 1), hy = -606 + dsent + p.cy + resp * 2.2 - (ec - 1) * 130, hxx = p.cx + (vista === "p" ? 14 : g * 10), ctx = { L, vista, g, f, lag, id };
    const cx = g * 60, ojo = (s: -1 | 1) => {
      const lej = Math.sign(g) === s ? Math.abs(g) : 0, ab = s < 0 ? c.abI : c.abD, rx = 33 * (1 - 0.34 * lej), ry = 41 * Math.min(1, 0.4 + ab * 0.6) * (ab > 1 ? ab * 0.96 : 1), X = cx + s * 57 * (1 - 0.22 * Math.abs(g)), Y = -8, ident = `${id}o${s}`;
      const alt = s < 0 ? c.cI : c.cD, k = (s < 0 ? c.kI : c.kD), ceja = <g transform={`translate(${X + s * 2} ${-64 - alt * 0.9}) rotate(${-s * k * -1})`}>{trazo(`M${-30 * (1 - 0.25 * lej)} ${4}Q0 ${-11} ${30 * (1 - 0.25 * lej)} ${4}`, pelo === piel ? TINTA : mz(L(mz(T.pelo, TINTA, 0.35)), TINTA, 0.25), 13 * (T.cejas ?? 1))}</g>;
      if (ab < 0.16) return <g key={s}>{trazo(c.arc > 0.4 ? `M${X - rx} ${Y + 12}Q${X} ${Y - 30} ${X + rx} ${Y + 12}` : `M${X - rx} ${Y + 4}Q${X} ${Y + 20} ${X + rx} ${Y + 4}`, TINTA, 11)}{T.fem && trazo(`M${X + s * rx} ${Y + (c.arc > 0.4 ? 10 : 6)}l${s * 13} ${c.arc > 0.4 ? -2 : 5}`, TINTA, 8)}{ceja}</g>;
      const top = Y - ry - 4 + (1 - Math.min(1, ab)) * (ry * 1.25), px = X + lim(c.mx, -1, 1) * 13 + g * 5, py = Y + lim(c.my, -1, 1) * 13, pr = 17.5 * c.pz, tk = k * 0.4 * s;
      return <g key={s}><defs><clipPath id={ident}><ellipse cx={X} cy={Y} rx={rx} ry={ry} /></clipPath></defs>
        <ellipse cx={X} cy={Y} rx={rx} ry={ry} fill={mz(L("#FFFFFF"), "#FFFFFF", 0.35)} /><g clipPath={`url(#${ident})`}><path d={`M${X - 60} ${Y - 60}h120v${60 - ry + 16}q-60 -16 -120 0Z`} fill="#8E86C9" opacity={0.35} />
          <ellipse cx={px} cy={py} rx={pr * 1.12} ry={pr * 1.3} fill={T.ojos ?? "#4A2413"} /><ellipse cx={px} cy={py} rx={pr * 0.72} ry={pr * 0.9} fill="#120A1E" /><ellipse cx={px - 6} cy={py - 8} rx={6.2 + 2.5 * c.bri} ry={7 + 2.5 * c.bri} fill="#fff" /><circle cx={px + 7} cy={py + 9} r={2.6 + 2.6 * c.bri} fill="#fff" opacity={0.9} />
          <path d={`M${X - 60} ${Y - 90}h120V${top + tk}Q${X} ${top - 5} ${X - 60} ${top - tk}Z`} fill={pielS} /></g>
        <ellipse cx={X} cy={Y} rx={rx} ry={ry} fill="none" stroke={TINTA} strokeWidth={8} />{ab < 0.95 && <g clipPath={`url(#${ident})`}>{trazo(`M${X - rx} ${top - tk * 0.6}Q${X} ${top - 5} ${X + rx} ${top + tk * 0.6}`, TINTA, 9)}</g>}
        {T.fem && trazo(`M${X + s * rx * 0.86} ${Y - ry * 0.55}l${s * 14} -9M${X + s * rx * 0.98} ${Y - ry * 0.2}l${s * 13} -2`, TINTA, 7)}{ceja}</g>;
    };
    const boca = () => {
      const X = cx * 1.12 + c.lado * 12, Y = 74, w = c.w * (1 - 0.18 * Math.abs(g)), cv = c.c, bi = `${id}b`;
      if (c.o < 0.07) return c.ond > 0.4 ? trazo(`M${X - w} ${Y}q${w / 4} -13 ${w / 2} 0t${w / 2} 0t${w / 2} 0t${w / 2} 0`, TINTA, 9) : <g>{trazo(`M${X - w} ${Y - cv * 0.55 + c.lado * 5}Q${X} ${Y + cv * 1.25} ${X + w} ${Y - cv * 0.55 - c.lado * 9}`, TINTA, 9.5)}{cv > 14 && trazo(`M${X + w + 1} ${Y - cv * 0.55 - c.lado * 9 - 6}q5 6 -1 12`, TINTA, 6)}</g>;
      const h = 14 + c.o * 58, d = `M${X - w} ${Y - cv * 0.5}Q${X} ${Y - 12 - (cv < 0 ? 14 : 0) + cv * 0.25} ${X + w} ${Y - cv * 0.5}C${X + w * 1.02} ${Y + h * 0.62} ${X + w * 0.55} ${Y + h} ${X} ${Y + h}C${X - w * 0.55} ${Y + h} ${X - w * 1.02} ${Y + h * 0.62} ${X - w} ${Y - cv * 0.5}Z`;
      return <g><defs><clipPath id={bi}><path d={d} /></clipPath></defs><path d={d} fill="#5B1226" /><g clipPath={`url(#${bi})`}><ellipse cx={X + 4} cy={Y + h * 1.02} rx={w * 0.72} ry={h * 0.42} fill="#E85A6B" />{c.t > 0.3 && <path d={`M${X - 80} ${Y - 60}h160V${Y + 7 - cv * 0.12}Q${X} ${Y + 11 + cv * 0.35} ${X - 80} ${Y + 7 - cv * 0.12}Z`} fill="#FFF8EC" />}</g><path d={d} fill="none" stroke={TINTA} strokeWidth={9} strokeLinejoin="round" /></g>;
    };
    const oreja = (x: number, k = 1) => <g transform={`translate(${x} 14) scale(${k} 1)`}><ellipse rx={27} ry={34} fill={piel} stroke={TINTA} strokeWidth={O} /><path d="M-6 -14q14 6 4 26" fill="none" stroke={pielS} strokeWidth={8} strokeLinecap="round" /></g>;
    const HD = vista === "p" ? PERFIL : CABEZA, sx = luzX;
    const sombraCab = <><defs><clipPath id={id + "h"}><path d={HD} /></clipPath></defs><path d={HD} fill={pielS} /><g clipPath={`url(#${id}h)`}><path d={HD} fill={piel} transform={`translate(${sx * 25} -17)`} />
      {!simple && <Puntos x0={-sx * 150} y0={30} dx={sx} color={pielS} />}<ellipse cx={sx * 70} cy={-96} rx={74} ry={40} fill={pielB} opacity={0.75} transform={`rotate(${sx * -28} ${sx * 70} -96)`} /></g></>;
    const cabeza = <g transform={`translate(${hxx} ${hy}) rotate(${p.ladeo + (vista === "e" ? 0 : Math.sin(f / 41 + sem) * 0.9)} 0 120) scale(${ec})`}>
      {T.oreja !== false && vista === "f" && <>{oreja(-152 + g * 34, g > 0.5 ? 0.8 : 1)}{oreja(152 + g * 34, g < -0.5 ? 0.8 : 1)}</>}{T.oreja !== false && vista === "e" && <>{oreja(-152)}{oreja(152)}</>}
      <path data-cara={vista === "e" ? undefined : T.semilla ?? 1} d={HD} fill={piel} stroke={TINTA} strokeWidth={O * 2} strokeLinejoin="round" />{sombraCab}
      {vista === "f" && <><g opacity={c.rub} data-r=""><ellipse cx={cx - 88 * (1 - 0.2 * Math.max(0, -g))} cy={46} rx={26} ry={16} fill={L("#E8475C")} opacity={0.42} /><ellipse cx={cx + 88 * (1 - 0.2 * Math.max(0, g))} cy={46} rx={26} ry={16} fill={L("#E8475C")} opacity={0.42} /></g>
        {ojo(-1)}{ojo(1)}<path d={`M${cx * 1.32 - 15 * (T.nariz ?? 1)} 34Q${cx * 1.32 + g * 20} ${16 + 34 * (T.nariz ?? 1)} ${cx * 1.32 + 15 * (T.nariz ?? 1)} 34`} fill={pielS} stroke={TINTA} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" />{boca()}</>}
      {vista === "p" && <PerfilCara c={c} id={id} T={T} piel={piel} pielS={pielS} L={L} />}
      {T.cara?.(ctx)}{vista === "p" && T.oreja !== false && oreja(-26, 0.9)}{T.delante?.(ctx)}
      {vista !== "e" && c.got > 0.3 && <path d={pts([[0, -26], [13, 2], [9, 16], [0, 20], [-9, 16], [-13, 2]])} transform={`translate(${118 + cx * 0.3} ${-92 + ((f * 1.3) % 34)}) scale(${lim(c.got) * 1.05})`} fill={L("#9FE3FF")} stroke={TINTA} strokeWidth={6} />}
      {vista === "f" && c.lag > 0.3 && [-1, 1].map((s) => <path key={s} d={pts([[0, -16], [9, 4], [6, 14], [0, 17], [-6, 14], [-9, 4]])} transform={`translate(${cx + s * 74} ${34 + ((f * 2.1 + (s > 0 ? 24 : 0)) % 64)})`} fill="#A6E6FF" stroke={TINTA} strokeWidth={5} />)}
    </g>;
    const torso = <g><defs><clipPath id={id + "c"}><path d={cuerpo} /></clipPath></defs>
      <path d={cuerpo} fill={cam} stroke={TINTA} strokeWidth={O * 2} strokeLinejoin="round" /><path d={cuerpo} fill={camS} /><g clipPath={`url(#${id}c)`}><path d={cuerpo} fill={cam} transform={`translate(${sx * 24} -6)`} />{!simple && <Puntos x0={-sx * an} y0={(y0 + y1) / 2} dx={sx} color={camS} alto={300} />}<g transform={`translate(0 ${dsent})`}>{T.ropa?.(ctx)}</g>{trazo(`M${sx * (an * 0.74 + pz * 0.6)} ${y0 + 78}Q${sx * (an * 0.86 + pz)} ${y0 + 150} ${sx * (an * 0.8 + pz * 0.8)} ${y0 + 205}`, camB, 11, { opacity: 0.8 })}<ellipse cx={0} cy={y0 - 6} rx={120} ry={38} fill="#1A0B38" opacity={0.26} /></g></g>;
    const bi = bz(A1, p.mi, p.ci, p.ri, p.gi, 1, tiene?.i, "bi"), bd = bz(A2, p.md, p.cd, p.rd, p.gd, -1, tiene?.d, "bd"), pr = !sinPiernas && [pierna(vista === "p" ? -8 : -an * 0.42, p.pi, vista === "p" ? 1 : 0.35, "a"), pierna(vista === "p" ? 8 : an * 0.42, p.pd, vista === "p" ? 1 : -0.35, "b")];
    const e = (T.esc ?? 1), ap = p.aplasta + resp * 0.006;
    return <g transform={`translate(${p.dx} ${-p.salto}) scale(${e * (espejo ? -1 : 1)} ${e}) rotate(${p.incl}) scale(${1 - ap * 0.7} ${1 + ap})`}>
      {T.atras && <g transform={`translate(${hxx} ${hy}) rotate(${p.ladeo} 0 120) scale(${ec})`}>{T.atras(ctx)}</g>}{vista === "p" && bi}{vista === "e" && <>{bi}{bd}</>}{pr}{T.falda && <path d={pts([[-an * 0.8, y1 - 60], [an * 0.8, y1 - 60], [an * 1.35, y1 + 60], [an * 0.6 + lag, y1 + 76], [-an * 0.6 + lag, y1 + 76], [-an * 1.35, y1 + 60]])} fill={L(T.falda)} stroke={TINTA} strokeWidth={O} strokeLinejoin="round" />}{torso}{cabeza}{vista !== "e" && <>{vista === "f" && bi}{bd}</>}
    </g>;
  };
/** Transición de sombra en puntos (acabado de diseno-datos). */
const Puntos: React.FC<{ x0: number; y0: number; dx: number; color: string; alto?: number }> = ({ x0, y0, dx, color, alto = 330 }) => { const d = React.useMemo(() => [5.2, 4.1, 3, 1.9].map((r, k) => { let s = ""; for (const j of [0, 1]) for (let y = -alto / 2; y < alto / 2; y += 13) s += `M${(k * 2 + j) * 7.5 + 12} ${y + (j ? 6.5 : 0) + ((k * 2 + j) ** 2) * 0}h.01`; return { r, s }; }), [alto]); return <g transform={`translate(${x0} ${y0}) scale(${dx} 1)`} stroke={color} strokeLinecap="round" fill="none">{d.map((q) => <path key={q.r} d={q.s} strokeWidth={q.r * 2} />)}</g>; };
const PerfilCara: React.FC<{ c: Cara; id: string; T: Tipo; piel: string; pielS: string; L: (c: string) => string }> = ({ c, id, T, pielS, L }) => {
  const X = 84, Y = -10, ab = c.abD, ry = 38 * Math.min(1, 0.4 + ab * 0.6), w = 40, ce = mz(L(mz(T.pelo, TINTA, 0.35)), TINTA, 0.25);
  return <g><ellipse cx={58} cy={48} rx={22} ry={15} fill={L("#E8475C")} opacity={0.4 * c.rub} />
    {ab < 0.16 ? trazo(c.arc > 0.4 ? `M${X - 22} ${Y + 10}Q${X} ${Y - 26} ${X + 20} ${Y + 10}` : `M${X - 22} ${Y + 4}Q${X} ${Y + 18} ${X + 20} ${Y + 4}`, TINTA, 11) : <g><defs><clipPath id={id + "p"}><ellipse cx={X} cy={Y} rx={22} ry={ry} /></clipPath></defs><ellipse cx={X} cy={Y} rx={22} ry={ry} fill="#fff" /><g clipPath={`url(#${id}p)`}><ellipse cx={X + 9 + c.mx * 6} cy={Y + c.my * 12} rx={13 * c.pz} ry={20 * c.pz} fill="#120A1E" /><ellipse cx={X + 6} cy={Y - 7} rx={5} ry={6} fill="#fff" /><path d={`M${X - 40} ${Y - 80}h80V${Y - ry + (1 - Math.min(1, ab)) * ry * 1.3}h-80Z`} fill={pielS} /></g><ellipse cx={X} cy={Y} rx={22} ry={ry} fill="none" stroke={TINTA} strokeWidth={8} /></g>}
    <g transform={`translate(${X + 4} ${-66 - c.cD * 0.9}) rotate(${c.kD})`}>{trazo("M-24 4Q2 -9 26 3", ce, 13)}</g>
    {c.o < 0.07 ? trazo(`M${138} 76Q${120} ${80 + c.c * 0.3} ${138 - w} ${78 - c.c * 0.6}`, TINTA, 9) : <path d={`M140 72Q120 ${72 - c.c * 0.2} ${142 - w} ${74 - c.c * 0.5}Q${108} ${86 + c.o * 40} 132 ${86 + c.o * 26}Z`} fill="#5B1226" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />}
  </g>;
};
export { sacude, vive, FPS };
