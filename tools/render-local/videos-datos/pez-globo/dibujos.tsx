// Ilustraciones de ESTE video (pez globo). Dibujadas desde cero en SVG; no se reutilizan en otro.
import React from "react";
import { C, CURVA, Halo, Trama, Vol, azar, lim, mancha, mezcla, mezclaColor, suave, tallo, useId, va, vive } from "@kit/base";
export type P2 = [number, number];
const n1 = (x: number) => x.toFixed(1);

/* ── el círculo visto desde arriba: 28 crestas (el estudio contó de 24 a 32), centro 0,0 ── */
export const R = 430, NC = 28;
const LUZ: P2 = [-0.6, -0.8];
const petalo = (r: () => number, xs: number[], ws: number[]) => {
  const j = () => 1 + (r() - 0.5) * 0.14, a = xs.map((x, i): P2 => [x * R, -ws[i] * j()]), b = xs.map((x, i): P2 => [x * R, ws[i] * j()]).reverse(), x0 = xs[0] * R - 9, x1 = xs[xs.length - 1] * R + 9, eje = xs.map((x): P2 => [x * R, (r() - 0.5) * 6]);
  return { todo: suave([[x0, 0], ...a, [x1, 0], ...b]), arriba: suave([[x0, 0], ...a, [x1, 0], ...[...eje].reverse()], true, 0.9), abajo: suave([[x0, 0], ...eje, [x1, 0], ...b], true, 0.9), eje: suave([[x0 + 8, 0], ...eje, [x1 - 8, 0]], false) };
};
const CRESTAS = (() => { const r = azar(12); return Array.from({ length: NC }, (_, i) => ({ a: (i / NC) * 360 + (r() - 0.5) * 2.4, o: ((i * 11) % NC) / NC, L: 0.97 + r() * 0.06, fuera: petalo(r, [0.6, 0.69, 0.78, 0.87, 0.95], [15, 23, 27, 36, 33]), dentro: petalo(r, [0.43, 0.49, 0.56, 0.63], [8, 11, 14, 16]), c: [0, 1, 2].map(() => [r(), r(), r()]) })); })();
const LAB = (() => { const r = azar(31), o: string[] = []; for (let i = 0; i < 46; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 46) * 0.36 * R; let x = Math.cos(a) * d, y = Math.sin(a) * d, t = r() * 6.283; const p: P2[] = [[x, y]]; for (let k = 0; k < 4; k++) { t += (r() - 0.5) * 2.2; x += Math.cos(t) * 17; y += Math.sin(t) * 17; if (Math.hypot(x, y) < 0.39 * R) p.push([x, y]); } if (p.length > 2) o.push(suave(p, false)); } return o; })();
export const COLCONCHA = ["#FFF6EC", "#FF9DB0", "#B9A2FF", "#FFD27A", "#FFFFFF"];
export const Conchita: React.FC<{ c?: string; s?: number; rot?: number }> = ({ c = "#FFF6EC", s = 1, rot = 0 }) => <g transform={`rotate(${rot}) scale(${s})`}><path d="M-22 12Q-26 -16 0 -22Q26 -16 22 12Q10 20 0 15Q-10 20 -22 12Z" transform="translate(2 5)" fill="#6B3A3A" opacity={0.55} /><path d="M-22 12Q-26 -16 0 -22Q26 -16 22 12Q10 20 0 15Q-10 20 -22 12Z" fill={c} /><path d="M0 14V-18M-9 14L-14 -14M9 14L14 -14" stroke={mezclaColor(c, "#8A3A5A", 0.4)} strokeWidth={3.5} strokeLinecap="round" fill="none" /></g>;
export const Nido: React.FC<{ f: number; k?: number; centro?: number; conchas?: number; borra?: number; bajo?: (i: number) => number }> = ({ f, k = 1, centro = 1, conchas = 1, borra = 0, bajo }) => {
  const id = useId("ni"), v = 1 - borra, disco = lim(k * 2.2), S = "#C27B4A";
  return <g>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#F9DDA8" /><stop offset=".4" stopColor="#EDBE80" /><stop offset=".62" stopColor={S} /><stop offset=".93" stopColor={S} /><stop offset="1" stopColor={S} stopOpacity="0" /></radialGradient><clipPath id={id + "c"}><circle r={0.98 * R} /></clipPath></defs>
    <circle r={R * 1.07 * mezcla(0.7, 1, disco)} fill={`url(#${id})`} opacity={disco * v} />
    <Trama clip={id + "c"} caja={[-R, -R, 2 * R, 2 * R]} color="#8E4B34" op={0.75 * disco * v} paso={11} g={{ tipo: "radial", cx: 0, cy: 0, desde: 0.4 * R, hasta: 0.72 * R, max: 0.6 }} />
    {CRESTAS.map((c, i) => {
      const g = lim(k * 1.9 - c.o * 0.9), a = (c.a * Math.PI) / 180, lz = -Math.sin(a) * LUZ[0] + Math.cos(a) * LUZ[1], sx = 9 * Math.cos(a) + 13 * Math.sin(a), sy = -9 * Math.sin(a) + 13 * Math.cos(a), q = Math.abs(lz), h = (bajo ? 1 - bajo(i) : 1) * v;
      if (g <= 0 || h <= 0.01) return null;
      const osc = mezclaColor("#F3CC90", "#C9834F", 0.35 + 0.65 * q), cla = mezclaColor("#F3CC90", "#FFF0C8", 0.3 + 0.7 * q);
      return <g key={i} transform={`rotate(${c.a}) translate(${(1 - g) * 60} 0) scale(${c.L} ${mezcla(0.3, 1, g)})`} opacity={lim(g * 1.5) * h}>
        {[c.dentro, c.fuera].map((p, j) => <g key={j}><path d={p.todo} transform={`translate(${n1(sx * (j ? 1 : 0.5) * h)} ${n1(sy * (j ? 1 : 0.5) * h)})`} fill="#7C3F33" opacity={0.62} /><path d={p.arriba} fill={lz < 0 ? cla : osc} /><path d={p.abajo} fill={lz < 0 ? osc : cla} /><path d={p.eje} stroke="#FFF8E0" strokeWidth={j ? 4.5 : 3} strokeLinecap="round" fill="none" opacity={0.85} /></g>)}
        {c.c.map((z, m) => { const kk = lim(conchas * 3.4 - m * 0.8 - c.o); return kk <= 0 ? null : <g key={m} transform={`translate(${(0.72 + m * 0.105) * R} ${(z[0] - 0.5) * 16}) scale(${0.44 * kk})`}><Conchita c={COLCONCHA[(i + m * 2) % 5]} rot={z[1] * 360} /></g>; })}
      </g>;
    })}
    <circle r={0.425 * R} fill="#FBE2B2" opacity={lim(k * 1.6 - 0.5) * v} /><Trama clip={id + "c"} caja={[-0.43 * R, -0.43 * R, 0.86 * R, 0.86 * R]} color="#D79A5C" op={lim(k * 1.6 - 0.5) * v} paso={9} g={{ tipo: "radial", cx: 0, cy: 0, desde: 0.3 * R, hasta: 0.46 * R, max: 0.55 }} />
    {centro > 0 && LAB.map((d, i) => { const q = lim(centro * 2 - i / 46); return q <= 0 ? null : <g key={i} fill="none" strokeLinecap="round" opacity={v} strokeDasharray={1} strokeDashoffset={1 - q}><path d={d} pathLength={1} stroke="#C98D52" strokeWidth={8} transform="translate(2 4)" /><path d={d} pathLength={1} stroke="#FFF6DC" strokeWidth={6} /></g>; })}
  </g>;
};
/** Arena vista desde arriba, con ondas suaves, piedritas y reflejos de la superficie. */
const ONDAS = (() => { const r = azar(77), o: string[] = []; for (let j = 0; j < 40; j++) { const y = -700 + j * 84, x0 = -900 + r() * 500, p: P2[] = []; for (let i = 0; i < 9; i++) p.push([x0 + i * 120, y + Math.sin(i * 1.1 + j) * 18]); o.push(suave(p, false)); const x1 = 500 + r() * 500, q: P2[] = []; for (let i = 0; i < 7; i++) q.push([x1 + i * 120, y + 30 + Math.sin(i * 1.3 + j * 2) * 16]); o.push(suave(q, false)); } return o; })();
export const Arena: React.FC<{ f: number }> = ({ f }) => <g data-fondo={1}>
  <rect x={-1200} y={-1000} width={3600} height={4000} fill="#E5AE6C" /><Trama caja={[-420, -240, 1920, 2400]} color="#C98448" op={0.75} paso={14} g={{ tipo: "radial", cx: 540, cy: 925, desde: 380, hasta: 1300, max: 0.8 }} />
  {ONDAS.map((d, i) => <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke="#C27F48" strokeWidth={9} opacity={0.5} transform="translate(0 8)" /><path d={d} stroke="#F7D399" strokeWidth={8} opacity={0.75} /></g>)}
  {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={-500 + ((i * 397) % 2100)} cy={-300 + ((i * 613) % 2500)} r={3 + (i % 4) * 2} fill={["#A8623E", "#FFF0CF", "#8E5A6E"][i % 3]} opacity={0.7} />)}
</g>;
/** Agua por encima de la vista aérea: reflejos y borde azul. */
export const Agua: React.FC<{ f: number; tinte?: string; op?: number }> = ({ f, tinte = "#0A5FA8", op = 0.72 }) => {
  const id = useId("ag");
  return <g data-qa="deco" pointerEvents="none"><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={540} cy={950} r={1120}><stop offset=".3" stopColor={tinte} stopOpacity={0.05} /><stop offset=".62" stopColor={tinte} stopOpacity={0.42 * op} /><stop offset="1" stopColor={mezclaColor(tinte, "#04113A", 0.35)} stopOpacity={op} /></radialGradient></defs>
    {Array.from({ length: 13 }, (_, i) => { const x = (i * 331) % 1080, y = 420 + ((i * 577) % 1200), a = vive(f, 14, 70, i), b = vive(f, 18, 90, i * 2); return <path key={i} d={suave([[x - 130, y + a], [x - 50, y - 40 + b], [x + 40, y + a * 0.5 + 12], [x + 120, y - 30 - b], [x + 190, y + a]], false)} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.13 + 0.07 * Math.sin(f / 19 + i)} />; })}
    <rect x={-50} y={-50} width={1200} height={2050} fill={`url(#${id})`} /></g>;
};

/* ── el pez de lado: mira a la derecha, 570 de largo, centrado en 0,0 ── */
const CUERPO = suave([[254, 6], [236, -44], [172, -92], [70, -114], [-50, -98], [-150, -58], [-226, -28], [-230, 0], [-226, 26], [-150, 54], [-50, 96], [70, 116], [176, 88], [238, 44]]);
const PANZA = "M262 18Q180 30 90 26Q-60 24 -240 8L-240 140L280 140Z";
const MANCHAS: [number, number, number][] = [[-196, -18, 8], [-160, -30, 11], [-126, -52, 9], [-118, -18, 10], [-84, -66, 12], [-74, -30, 9], [-40, -86, 9], [-34, -48, 13], [-30, -10, 9], [8, -76, 12], [14, -30, 11], [52, -98, 8], [56, -58, 10], [92, -84, 10], [44, 0, 8], [-78, 2, 7], [-150, 0, 7], [102, -20, 7]];
type PP = { f: number; bate?: number; mira?: P2; parpa?: number; pena?: number; hembra?: boolean; boca?: React.ReactNode; abre?: number; luz?: number };
export const Pez: React.FC<PP> = ({ f, bate = 0.4, mira = [0.3, 0], parpa = 1, pena = 0, hembra, boca, abre = 0, luz = 1 }) => {
  const ido = useId("pz"), c = (x: string) => mezclaColor("#0C2350", x, luz), base = c(hembra ? "#E0A07A" : "#C98A3E"), som = c(hembra ? "#A9594F" : "#83502E"), canto = c(hembra ? "#6B2C48" : "#452440"), aleta = c(hembra ? "#FFC09A" : "#FFC45A"), aletaS = c(hembra ? "#D9705E" : "#D9822B");
  const w = Math.sin(f * mezcla(0.22, 0.75, bate)), w2 = Math.sin(f * mezcla(0.22, 0.75, bate) - 1.1), cola = w * mezcla(9, 19, bate);
  const abanico = (n: number, l: number, a0: number, a1: number) => Array.from({ length: n }, (_, i) => { const a = (mezcla(a0, a1, i / (n - 1)) * Math.PI) / 180; return `M0 0L${n1(Math.cos(a) * l)} ${n1(Math.sin(a) * l)}`; }).join("");
  return <g>
    <g transform={`translate(-222 0) rotate(${cola})`}><path d={`M8 -26Q-50 -50 -112 ${-74 + w2 * 8}Q-128 -36 -112 0Q-128 40 -112 ${74 + w2 * 8}Q-50 50 8 26Z`} transform="translate(2 9)" fill={canto} /><path d={`M8 -26Q-50 -50 -112 ${-74 + w2 * 8}Q-128 -36 -112 0Q-128 40 -112 ${74 + w2 * 8}Q-50 50 8 26Z`} fill={aleta} /><path d={abanico(7, 104, 150, 210)} stroke={aletaS} strokeWidth={6} strokeLinecap="round" /></g>
    <g transform={`translate(-112 -68) rotate(${-w * 13 * (0.5 + bate)})`}><path d="M34 14Q10 -62 -46 -84Q-72 -50 -40 20Z" fill={aleta} stroke={canto} strokeWidth={5} /><path d="M10 4Q-6 -40 -40 -66M-8 8Q-26 -26 -52 -44" stroke={aletaS} strokeWidth={6} fill="none" strokeLinecap="round" /></g>
    <g transform={`translate(-112 66) rotate(${w * 16 * (0.5 + bate)})`}><path d="M34 -14Q14 58 -38 78Q-66 46 -40 -20Z" fill={aleta} stroke={canto} strokeWidth={5} /><path d="M10 -4Q-4 36 -34 60M-8 -8Q-24 22 -46 40" stroke={aletaS} strokeWidth={6} fill="none" strokeLinecap="round" /></g>
    <Vol d={CUERPO} caja={[-236, -120, 496, 242]} base={base} sombra={som} canto={canto} cantoDx={2} cantoDy={12} ang={-62} desde={0.62} hasta={1.15} paso={10}>
      <path d={PANZA} fill={c("#FFF4E2")} /><Trama caja={[-236, 10, 496, 120]} color={c("#C9A7C0")} paso={10} g={{ ang: 90, desde: 46, hasta: 128, max: 0.85 }} />
      <path d="M262 14Q180 28 90 24Q-60 22 -240 6" stroke={c("#FFD66B")} strokeWidth={13} fill="none" />{MANCHAS.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.86} fill={c("#FFF1D6")} />)}
      <path d="M200 -78Q90 -122 -60 -92" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.35 * luz} />{hembra && <ellipse cx={176} cy={36} rx={26} ry={15} fill="#FF7F92" opacity={0.6} />}
    </Vol>
    <g transform="translate(246 16)"><path d={`M-22 -24Q16 -28 22 -8Q24 ${2 - abre * 4} 8 ${2 - abre * 5}Q-8 2 -24 0Z`} fill={c("#FF9A86")} stroke={canto} strokeWidth={4} /><path d={`M-24 2Q-8 4 8 ${4 + abre * 12}Q22 ${8 + abre * 14} 14 ${20 + abre * 12}Q-6 30 -26 20Z`} fill={c("#F27E70")} stroke={canto} strokeWidth={4} />{boca && <g transform="translate(26 4)">{boca}</g>}</g>
    <g transform="translate(150 -40)"><defs><clipPath id={ido}><circle r={42} /></clipPath></defs><circle r={45} fill={canto} /><circle r={39} fill={c("#FFD25A")} /><circle r={39} fill="none" stroke={c("#FF9A2E")} strokeWidth={7} /><g transform={`translate(${mira[0] * 13} ${mira[1] * 13})`}><circle r={23} fill={c("#10142E")} /><circle cx={-8} cy={-9} r={8.5} fill="#fff" opacity={luz} /><circle cx={8} cy={8} r={4} fill="#fff" opacity={0.8 * luz} /></g>
      <path d={`M-46 -46H46V${mezcla(46, -46, parpa) - 2}Q0 ${mezcla(58, -52 + pena * 14, parpa)} -46 ${mezcla(46, -46 + pena * 52, parpa) - 2}Z`} fill={som} stroke={canto} strokeWidth={pena > 0.05 || parpa < 0.6 ? 7 : 0} clipPath={`url(#${ido})`} /></g>
    <g transform={`translate(58 22) rotate(${24 + w * mezcla(16, 40, bate)}) scale(1 ${1 - 0.2 * Math.abs(w2)})`}><path d="M10 -28Q-60 -62 -104 -34Q-120 4 -96 40Q-48 52 10 26Q22 0 10 -28Z" transform="translate(2 8)" fill={canto} opacity={0.6} /><path d="M10 -28Q-60 -62 -104 -34Q-120 4 -96 40Q-48 52 10 26Q22 0 10 -28Z" fill={aleta} /><path d="M0 -14L-86 -30M0 -4L-98 -6M0 6L-96 16M0 14L-80 34" stroke={aletaS} strokeWidth={6} strokeLinecap="round" /></g>
  </g>;
};
/** El pez visto desde arriba: mira a la derecha, 200 de largo. */
export const PezArriba: React.FC<{ f: number; bate?: number; hembra?: boolean; sombra?: number }> = ({ f, bate = 0.6, hembra, sombra = 1 }) => {
  const w = Math.sin(f * mezcla(0.25, 0.8, bate)), b = hembra ? "#E0A07A" : "#C98A3E", so = hembra ? "#A9594F" : "#83502E", al = hembra ? "#FFC09A" : "#FFC45A", cu = "M100 0Q98 -20 76 -30Q40 -44 0 -36Q-46 -24 -76 -8L-76 8Q-46 24 0 36Q40 44 76 30Q98 20 100 0Z";
  return <g><path d={cu} transform={`translate(${12 * sombra} ${22 * sombra})`} fill="#5A2A33" opacity={0.42} />
    {[-1, 1].map((s) => <path key={s} d="M44 0Q26 -40 -14 -44Q-22 -18 8 0Z" transform={`translate(4 ${s * 30}) scale(1 ${s}) rotate(${-w * 24 * s - 10})`} fill={al} stroke={so} strokeWidth={4} />).map((e, i) => <g key={i} transform={i ? "scale(1 1)" : ""}>{e}</g>)}
    <path d={`M-70 -7Q-100 ${w * 16 - 8} -128 ${w * 34 - 9}L-128 ${w * 34 + 9}Q-100 ${w * 16 + 8} -70 7Z`} fill={al} stroke={so} strokeWidth={4} />
    <path d={cu} fill={b} stroke="#452440" strokeWidth={5} /><path d="M92 14Q60 36 0 30Q-40 22 -72 6Q-40 12 0 14Q60 20 92 14Z" fill={so} opacity={0.6} />
    {[[50, 0, 7], [24, -14, 7], [22, 14, 6], [0, 0, 7], [-22, -12, 6], [-24, 10, 5], [-46, 0, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#FFF1D6" />)}
    {[-1, 1].map((s) => <g key={s} transform={`translate(66 ${s * 27})`}><circle r={12} fill="#FFD25A" stroke="#452440" strokeWidth={4} /><circle cx={2} cy={s * 2} r={6} fill="#10142E" /></g>)}</g>;
};
export const Corazon: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = "#FF4D6D" }) => <g transform={`scale(${s})`}><path d="M0 34Q-50 -2 -40 -30Q-24 -54 0 -24Q24 -54 40 -30Q50 -2 0 34Z" transform="translate(2 6)" fill="#6B1238" opacity={0.7} /><path d="M0 34Q-50 -2 -40 -30Q-24 -54 0 -24Q24 -54 40 -30Q50 -2 0 34Z" fill={c} /><path d="M-26 -24Q-18 -34 -10 -26" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" /></g>;

/* ── buzo acostado visto desde arriba: 570 de cabeza a talón ── */
export const Buzo: React.FC<{ f: number }> = ({ f }) => {
  const p = Math.sin(f / 7) * 10, traje = "#2B3FC4", s = "#16207A", b = (d: string, k: string) => <><path d={d} transform="translate(14 20)" fill="#5A2A33" opacity={0.35} /><path d={d} fill={k} /></>;
  return <g>
    {[-1, 1].map((q) => <g key={q}>{b(tallo([[q * 34, 30], [q * 44, 160 + p * q * 0.4], [q * 40, 288]], 66, 38), traje)}<g transform={`translate(${q * 40} 284) rotate(${q * p * 0.7})`}>{b("M-20 -8L20 -8L40 128Q0 150 -40 128Z", C.lima)}<path d="M-12 14L-20 118M12 14L20 118M0 14V126" stroke="#7FA81E" strokeWidth={6} strokeLinecap="round" /></g></g>)}
    {[-1, 1].map((q) => <g key={q}>{b(tallo([[q * 70, -150], [q * 118, -70], [q * 96 + p * 0.5, 34]], 46, 32), traje)}<circle cx={q * 95 + p * 0.5} cy={42} r={19} fill="#E9A877" /></g>)}
    <Vol d={suave([[-66, -196], [0, -204], [66, -196], [88, -150], [72, -40], [66, 50], [0, 66], [-66, 50], [-72, -40], [-88, -150]])} caja={[-92, -210, 184, 282]} base={traje} sombra={s} canto={s} cantoDy={9} paso={11} />
    <Vol d="M-34 -150Q-34 -178 0 -178Q34 -178 34 -150L34 22Q34 42 0 42Q-34 42 -34 22Z" caja={[-36, -180, 72, 224]} base="#FFC93C" sombra="#E0762A" canto="#7A3A1E" cantoDy={7} paso={10} ang={10} /><path d="M-18 -148V6" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.7} /><rect x={-13} y={-198} width={26} height={26} rx={6} fill="#C9D3FF" />
    <circle cx={4} cy={-232} r={52} fill="#16207A" /><circle cy={-238} r={50} fill="#33241F" /><path d="M-34 -262Q-10 -286 24 -274M-40 -236Q-34 -254 -20 -260" stroke="#7A5540" strokeWidth={8} strokeLinecap="round" fill="none" /><path d="M-50 -238Q0 -222 50 -238" stroke="#FF5A3C" strokeWidth={13} fill="none" />
    {[0, 1, 2].map((i) => { const q = ((f + i * 14) % 42) / 42; return <circle key={i} cx={40 + i * 16} cy={-250 - q * 90} r={(8 + i * 3) * (0.5 + q)} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - q} />; })}
  </g>;
};

/* ── mar de lado ── */
export const Mar: React.FC<{ f: number; c: [string, string, string]; t: string; rayos?: string }> = ({ f, c, t, rayos = "#FFFFFF" }) => { const id = useId("ma"); return <g data-fondo={1}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset=".5" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient><linearGradient id={id + "r"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={rayos} stopOpacity=".34" /><stop offset="1" stopColor={rayos} stopOpacity="0" /></linearGradient></defs>
  <rect x={-600} y={-600} width={2300} height={3200} fill={`url(#${id})`} /><Trama caja={[-120, 0, 1320, 1500]} color={t} op={0.6} paso={14} g={{ tipo: "radial", cx: 540, cy: 860, ry: 1.2, desde: 420, hasta: 1000, max: 0.9 }} />
  {[0, 1, 2, 3, 4].map((i) => { const x = 40 + i * 250 + vive(f, 26, 130, i); return <path key={i} d={`M${x} -200L${x + 90 + i * 12} -200L${x - 90} 1300L${x - 330} 1300Z`} fill={`url(#${id}r)`} opacity={0.55 + 0.3 * Math.sin(f / 24 + i * 1.7)} />; })}
  {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={((i * 397) % 1300) - 100 + vive(f, 12, 100, i)} cy={(((i * 611) % 1500) - f * (0.4 + (i % 4) * 0.25) + 3000) % 1500} r={3 + (i % 4) * 2} fill={i % 3 ? "#fff" : "none"} stroke="#fff" strokeWidth={2} opacity={0.25 + 0.12 * Math.sin(f / 14 + i)} />)}</g>; };
/** Loma de arena de lado con cresta viva. */
export const Loma: React.FC<{ p: P2[]; base?: string; sombra?: string; canto?: string; hondo?: number; luz?: string }> = ({ p, base = "#F0C384", sombra = "#C47F4A", canto = "#8A4A3C", hondo = 900, luz = "#FFF1CC" }) => { const l = suave(p, false), x0 = p[0][0], x1 = p[p.length - 1][0], y = Math.min(...p.map((q) => q[1])); return <g><Vol d={`${l}L${x1} ${y + hondo}L${x0} ${y + hondo}Z`} caja={[Math.max(-260, x0), y - 6, Math.min(1700, x1 - x0), Math.min(hondo, 760)]} base={base} sombra={sombra} canto={canto} cantoDy={-7} ang={78} desde={0.1} hasta={0.75} paso={13} /><path d={l} transform="translate(0 9)" stroke={luz} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.85} /></g>; };
/** Fila de crestas vistas de frente: montículos con concha arriba. */
export const cima = (x0: number, paso: number, y: number, alto: number, n: number): P2[] => { const p: P2[] = []; for (let i = 0; i < n; i++) { const x = x0 + i * paso, h = alto * (0.86 + 0.28 * Math.abs(Math.sin(i * 2.3 + x0))); p.push([x - paso * 0.5, y], [x - paso * 0.24, y - h * 0.66], [x, y - h], [x + paso * 0.24, y - h * 0.62]); } p.push([x0 + (n - 0.5) * paso, y]); return p; };
export const Nube: React.FC<{ f: number; x: number; y: number; k: number; n?: number; s?: number; c?: string; dir?: number }> = ({ f, x, y, k, n = 11, s = 1, c = "#FFE2AE", dir = -1 }) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s})`} opacity={lim(k)}>{Array.from({ length: n }, (_, i) => { const q = ((f * 0.9 + i * (46 / n)) % 46) / 46, r = 22 + 58 * q; return <path key={i} d={mancha(r, r * 0.8, 9, 0.12, i + 1, f / 9)} transform={`translate(${n1(dir * (30 + 270 * q) + Math.sin(i * 2.1) * 26)} ${n1(-120 * q * (0.4 + ((i * 7) % 5) / 5) + 10)})`} fill={i % 3 ? c : "#D99C5E"} opacity={0.72 * (1 - q) * Math.min(1, q * 6)} />; })}{Array.from({ length: 16 }, (_, i) => { const q = ((f * 1.4 + i * 3) % 40) / 40; return <circle key={"g" + i} cx={dir * (20 + 330 * q)} cy={-190 * q * (0.3 + ((i * 5) % 7) / 7) + 180 * q * q} r={5 + (i % 3) * 2} fill={i % 2 ? "#FFF3D2" : "#B96F42"} opacity={1 - q} />; })}</g>;
export const Huevos: React.FC<{ f: number; k: number; n?: number; plano?: number }> = ({ f, k, n = 30, plano = 0.42 }) => <g>{Array.from({ length: n }, (_, i) => { const a = i * 2.4, d = 24 * Math.sqrt(i), g = lim(k * 2 - i / n); return { i, x: Math.cos(a) * d * 1.25, y: Math.sin(a) * d * plano * 1.25, g }; }).sort((p, q) => p.y - q.y).map(({ i, x, y, g }) => g <= 0 ? null : <g key={i} transform={`translate(${n1(x)} ${n1(y + vive(f, 1.5, 50, i))}) scale(${g})`}><circle r={17} cy={3} fill="#8A4A6E" opacity={0.5} /><circle r={16} fill="#FFE3F0" /><circle r={16} fill="none" stroke="#FF9EC2" strokeWidth={3} /><circle cx={2} cy={3} r={7} fill="#FF7FA8" /><circle cx={-5} cy={-6} r={4} fill="#fff" /></g>)}</g>;
export const Estalla: React.FC<{ f: number; t0: number; x: number; y: number; color: string; n?: number; r?: number }> = ({ f, t0, x, y, color, n = 11, r = 120 }) => { const k = va(f, t0, 16); if (f < t0 || k >= 1) return null; return <g transform={`translate(${x} ${y})`} data-qa="deco"><circle r={r * k} fill="none" stroke={color} strokeWidth={11 * (1 - k)} />{Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + 0.2, d = r * (0.45 + k); return <path key={i} d={`M${Math.cos(a) * d * 0.7} ${Math.sin(a) * d * 0.7}L${Math.cos(a) * d} ${Math.sin(a) * d}`} stroke={i % 2 ? "#fff" : color} strokeWidth={9 * (1 - k)} strokeLinecap="round" />; })}</g>; };
void Halo; void CURVA;
