// Ilustraciones de ESTE video (crispetas). Dibujadas desde cero en SVG; no se reutilizan en otro.
import React from "react";
import { C, Halo, Trama, Vol, azar, brinca, lim, mancha, mezcla, mezclaColor, suave, tallo, useId, va, vive } from "@kit/base";
export type P2 = [number, number];

/* ── grano: diente de maíz, hombros anchos y punta clara donde iba pegado a la mazorca ── */
const SIL: P2[] = [[0, -352], [118, -372], [228, -312], [284, -186], [280, -40], [240, 106], [180, 236], [112, 326], [0, 362], [-112, 326], [-180, 236], [-240, 106], [-280, -40], [-284, -186], [-228, -312], [-118, -372]];
export const silueta = (s = 1, infla = 0, f = 0, tiembla = 0): string => suave(SIL.map(([x, y], i) => { const b = 1 + infla * (0.09 + 0.05 * Math.sin(i * 1.9 + f / 3)) + tiembla * 0.012 * Math.sin(f * 1.7 + i * 2.3); return [x * s * b, y * s * (1 + (b - 1) * 0.7)] as P2; }), true, 0.95);
const CAJA: [number, number, number, number] = [-330, -420, 660, 840];
const GRIETA: P2[] = [[-30, -380], [28, -292], [-34, -222], [48, -140], [-22, -60], [40, 26], [-8, 104]];
export const Grano: React.FC<{ f: number; calor?: number; infla?: number; tiembla?: number; grieta?: number; paso?: number }> = ({ f, calor = 0, infla = 0, tiembla = 0, grieta = 0, paso = 13 }) => {
  const id = useId("gr"), d = silueta(1, infla, f, tiembla), n = Math.max(2, Math.ceil(grieta * GRIETA.length)), g = GRIETA.slice(0, n), ab = 26 * grieta;
  return <g>
    <Vol d={d} caja={CAJA} base={mezclaColor("#FFB42E", "#FF8A2A", calor)} sombra={mezclaColor("#DB6F14", "#C6281B", calor)} canto={mezclaColor("#7D3410", "#6B1212", calor)} cantoDx={8} cantoDy={22} ang={40} desde={0.4} paso={paso}>
      <path d="M-150 420Q-120 236 0 214Q120 236 150 420Z" fill="#FFE9B8" /><defs><clipPath id={id + "p"}><path d="M-150 420Q-120 236 0 214Q120 236 150 420Z" /></clipPath></defs><Trama clip={id + "p"} caja={[-150, 210, 300, 180]} color="#D99A4A" paso={paso} g={{ ang: 60, desde: 100, hasta: 330, max: 0.8 }} /><path d="M-150 420Q-120 236 0 214Q120 236 150 420" fill="none" stroke="#F08C1E" strokeWidth={8} />
      <path d="M-196 -40Q-206 -196 -120 -286" stroke="#FFF2C4" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.9} /><path d="M-190 26Q-186 60 -172 96" stroke="#FFF2C4" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.65} />
      <path d="M210 -230Q262 -60 176 150" stroke="#FFD774" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
    </Vol>
    {grieta > 0.02 && <><defs><clipPath id={id}><path d={d} /></clipPath></defs><g clipPath={`url(#${id})`}>
      <path d={"M" + g.map(([x, y], i) => `${x - ab * (1 - i / n) - 9} ${y}`).join("L") + "L" + [...g].reverse().map(([x, y], i) => `${x + ab * (1 - (n - 1 - i) / n) + 9} ${y}`).join("L") + "Z"} fill="#FFF8DF" stroke="#7D3410" strokeWidth={9} strokeLinejoin="round" />
      {grieta > 0.45 && [[[48, -140], [120, -176], [186, -140]], [[-22, -60], [-104, -30], [-150, 30]], [[40, 26], [110, 60], [128, 118]]].map((r, i) => <path key={i} d={"M" + r.slice(0, 1 + Math.ceil(lim((grieta - 0.45) * 3 - i * 0.3) * 2)).map((p) => p.join(" ")).join("L")} stroke="#7D3410" strokeWidth={11} fill="none" strokeLinejoin="round" strokeLinecap="round" />)}
    </g></>}
  </g>;
};

/* ── el grano en corte: cáscara, almidón duro, almidón blando con gránulos, germen y agua ── */
const BLANDO: P2[] = [[0, -250], [98, -262], [168, -196], [188, -80], [158, 30], [96, 112], [0, 138], [-96, 112], [-158, 30], [-188, -80], [-168, -196], [-98, -262]];
const GRANULOS = (() => { const r = azar(31), o: { x: number; y: number; r: number; t: number }[] = []; for (let j = 0; j < 13; j++) for (let i = 0; i < 12; i++) { const x = -190 + i * 35 + (j % 2) * 17 + (r() - 0.5) * 9, y = -262 + j * 32 + (r() - 0.5) * 8; if (Math.pow(x / 172, 2) + Math.pow((y + 66) / 186, 2) < 1) o.push({ x, y, r: 13 + r() * 5, t: r() }); } return o; })();
export const Gota: React.FC<{ f: number; s?: number; hierve?: number }> = ({ f, s = 1, hierve = 0 }) => {
  const id = useId("go"), w = vive(f, 3, 26), d = suave([[0, -118 + w], [34, -58], [66, 0], [70 + w, 46], [40, 92], [0, 104 - w], [-40, 92], [-70 - w, 46], [-66, 0], [-34, -58]], true, 0.95);
  return <g transform={`scale(${s})`}><defs><clipPath id={id}><path d={d} /></clipPath></defs><path d={d} transform="translate(5 9)" fill="#1B3FA8" /><path d={d} fill="#39A9FF" /><Trama clip={id} caja={[-84, -130, 168, 250]} color="#1A5BE0" paso={9} g={{ ang: 55, desde: -10, hasta: 110, max: 0.95 }} />
    <g clipPath={`url(#${id})`}>{hierve > 0 && Array.from({ length: 9 }, (_, i) => { const k = (f * 0.05 + i * 0.37) % 1; return <circle key={i} cx={-46 + ((i * 41) % 94)} cy={96 - k * 170} r={(6 + (i % 3) * 5) * hierve} fill="#D8F2FF" opacity={0.85} />; })}</g>
    <path d="M-40 34Q-46 2 -22 -36" stroke="#E9F8FF" strokeWidth={13} strokeLinecap="round" fill="none" /><circle cx={-34} cy={58} r={7} fill="#E9F8FF" /></g>;
};
export const Corte: React.FC<{ f: number; infla?: number; tiembla?: number; calor?: number; gel?: number; golpe?: number; children?: React.ReactNode }> = ({ f, infla = 0, tiembla = 0, calor = 0, gel = 0, golpe = 0, children }) => {
  const id = useId("co"), dE = silueta(1, infla, f, tiembla), dI = silueta(0.915, infla, f, tiembla), dB = suave(BLANDO.map(([x, y], i) => [x * (1 + infla * 0.1) + vive(f, 3, 60, i), y * (1 + infla * 0.08)] as P2));
  return <g>
    <path d={dE} transform="translate(8 22)" fill="#5E2310" /><path d={dE} fill={mezclaColor("#E8871B", "#FF5A2A", Math.max(calor * 0.6, golpe))} /><path d={dE} fill="none" stroke={mezclaColor("#FFD27A", "#FFF3C9", golpe)} strokeWidth={8 + golpe * 9} />
    <defs><clipPath id={id}><path d={dI} /></clipPath><clipPath id={id + "b"}><path d={dB} /></clipPath></defs>
    <path d={dI} fill={mezclaColor("#FFD069", "#FFB04A", calor)} /><Trama clip={id} caja={CAJA} color={mezclaColor("#E98F22", "#E0521B", calor)} paso={13} g={{ ang: 50, desde: -120, hasta: 420, max: 0.95 }} />
    <g clipPath={`url(#${id})`}><path d="M-104 372Q-118 206 -58 164Q0 136 58 164Q118 206 104 372Z" fill="#F7DFA2" /><path d="M-60 372Q-66 250 -28 214Q0 196 28 214Q66 250 60 372Z" fill="#E7B65C" /><path d="M-104 372Q-118 206 -58 164Q0 136 58 164Q118 206 104 372" fill="none" stroke="#C9812C" strokeWidth={6} /></g>
    <path d={dB} fill="#FFF3D6" /><Trama clip={id + "b"} caja={[-210, -280, 420, 440]} color="#EBC183" paso={12} g={{ ang: 50, desde: -60, hasta: 260, max: 0.8 }} />
    <g clipPath={`url(#${id}b)`}>{GRANULOS.map((g, i) => <g key={i} transform={`translate(${g.x + vive(f, 2 + gel * 5, 34 + (i % 7) * 3, i)} ${g.y + vive(f, 2 + gel * 4, 40, i * 2)}) scale(${1 + gel * 0.28})`}><circle r={g.r} cx={2} cy={3} fill="#E2B373" opacity={0.7} /><circle r={g.r} fill={mezclaColor(g.t > 0.5 ? "#FFFDF3" : "#FFEFC9", "#FFE3A6", gel * 0.6)} /><circle r={g.r * 0.26} cx={-g.r * 0.3} cy={-g.r * 0.34} fill="#fff" /></g>)}</g>
    {children}
    <path d="M-236 -60Q-246 -196 -168 -280" stroke="#FFF6D6" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.85} />
  </g>;
};

/* ── crispeta: lóbulos de espuma irregulares con restos de cáscara en el centro ── */
const LOB: [number, number, number][] = [[-112, 6, 82], [112, -8, 80], [-74, -108, 80], [66, -118, 86], [96, 86, 72], [-88, 100, 74], [0, 122, 66], [2, -22, 100]];
const bulto = (s: number, r: number, fase = 0): string => { const z = azar(s), n = 5 + Math.floor(z() * 2), g = z() * 6.283, ex = 0.9 + z() * 0.2, N = 48, p: P2[] = []; for (let i = 0; i < N; i++) { const a = (i / N) * 6.283, k = (0.83 + 0.25 * Math.pow(Math.abs(Math.sin((n * (a + g)) / 2)), 0.55)) * (1 + (ex - 1) * Math.cos(a - g)) + 0.01 * Math.sin(fase + a * 3); p.push([Math.cos(a) * r * k, Math.sin(a) * r * k]); } return suave(p); };
const CASC = "M-46 8Q-30 -30 10 -28Q42 -24 50 6Q24 -8 0 0Q-24 8 -46 8Z";
export const Crispeta: React.FC<{ f: number; k?: number | ((i: number) => number); semilla?: number; frio?: number; pata?: number; paso?: number }> = ({ f, k = 1, semilla = 5, frio = 1, pata = 0, paso = 10 }) => {
  const cr = (i: number) => (typeof k === "function" ? k(i) : k), base = mezclaColor("#FFE7A8", "#FFFAEC", frio), so = mezclaColor("#F5A53A", "#EBBF7C", frio), ca = mezclaColor("#C96A1E", "#B98349", frio);
  return <g>
    {pata > 0 && <Vol d={suave([[-34, 60], [36, 60], [40, 130], [48, 130 + 96 * pata], [22, 150 + 104 * pata], [-24, 150 + 104 * pata], [-46, 130 + 96 * pata], [-36, 130]])} caja={[-60, 50, 120, 230]} base={base} sombra={so} canto={ca} paso={paso} cantoDy={8} />}
    {LOB.map(([x, y, r], i) => { const q = cr(i); if (q <= 0.02) return null; const j = mezcla(0.35, 1, lim(q)); return <g key={i} transform={`translate(${x * j} ${y * j}) scale(${q})`}><Vol d={bulto(semilla * 13 + i, r, f / 14)} caja={[-r * 1.2, -r * 1.2, r * 2.4, r * 2.4]} base={base} sombra={so} canto={ca} cantoDx={4} cantoDy={9} ang={52} desde={0.5} hasta={1.1} paso={paso} max={0.85} />
      <path d={`M${-r * 0.56} ${-r * 0.02}Q${-r * 0.55} ${-r * 0.5} ${-r * 0.08} ${-r * 0.62}`} stroke="#fff" strokeWidth={r * 0.13} fill="none" strokeLinecap="round" /><path d={`M${r * 0.1} ${r * 0.34}Q${r * 0.4} ${r * 0.3} ${r * 0.46} ${r * 0.02}`} stroke={ca} strokeWidth={r * 0.06} fill="none" strokeLinecap="round" opacity={0.55} /></g>; })}
    <g opacity={lim(cr(7) * 1.5)} transform={`scale(${lim(cr(7), 0.3, 1.1)})`}>{[[-26, 34, -20, 1], [34, 12, 40, 0.8], [2, -36, 100, 0.62]].map(([x, y, r, s], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d={CASC} transform="translate(3 6)" fill="#6B2A0C" /><path d={CASC} fill="#E98A1C" /><path d="M-26 -8Q-8 -22 16 -19" stroke="#FFD98A" strokeWidth={6} fill="none" strokeLinecap="round" /></g>)}</g>
  </g>;
};
export const CrispiMini: React.FC<{ s?: number; r?: number; i?: number }> = ({ s = 1, r = 0, i = 0 }) => <g transform={`scale(${s}) rotate(${r})`}>
  <path d={bulto(80 + (i % 5), 31)} transform={`translate(4 7) rotate(${i * 30})`} fill="#C98A45" />{[[-17, 4, 21], [15, -8, 22], [10, 16, 19], [-8, -17, 20]].map(([x, y, q], j) => <g key={j}><circle cx={x + 2} cy={y + 3} r={q} fill="#EBBF7C" /><circle cx={x} cy={y} r={q * 0.95} fill={j % 2 ? "#FFFAEC" : "#FFF1CE"} /><circle cx={x - q * 0.35} cy={y - q * 0.4} r={q * 0.24} fill="#fff" /></g>)}<path d="M-10 4Q0 -10 14 0Q4 2 -2 10Z" fill="#E98A1C" /></g>;
const GM = "M-19 -14Q-16 -27 0 -26Q16 -27 19 -14Q20 8 7 23Q0 29 -7 23Q-20 8 -19 -14Z";
export const GranoMini: React.FC<{ s?: number; r?: number }> = ({ s = 1, r = 0 }) => <g transform={`rotate(${r}) scale(${s})`}><path d={GM} transform="translate(2 5)" fill="#7D3410" /><path d={GM} fill="#FFB42E" /><path d="M4 -24Q19 -22 18 -8Q17 10 6 22Q12 0 4 -24Z" fill="#E07C18" /><path d="M-8 20Q0 8 8 20Q4 27 0 27Q-4 27 -8 20Z" fill="#FFE9B8" /><ellipse cx={-8} cy={-14} rx={4} ry={7} fill="#FFF2C4" /></g>;

/* ── fuego, vapor, chispas y sonido ── */
export const Llama: React.FC<{ f: number; x: number; y: number; h: number; i?: number; caliente?: number }> = ({ f, x, y, h, i = 0, caliente = 0 }) => {
  if (h < 2) return null; const m = h * (0.86 + 0.16 * Math.sin(f / 2.7 + i * 1.9)), v = h * 0.12 * Math.sin(f / 4 + i * 2.4), w = h * 0.3, p = (k: number, q: number) => `M${-w * q} 0Q${-w * 1.25 * q} ${-m * 0.42 * k} ${v * k} ${-m * k}Q${w * 1.25 * q} ${-m * 0.42 * k} ${w * q} 0Q0 ${m * 0.12} ${-w * q} 0Z`;
  return <g transform={`translate(${x} ${y})`}><path d={p(1, 1)} fill={mezclaColor("#2F7BFF", "#FF5A1F", caliente)} /><path d={p(0.72, 0.68)} fill={mezclaColor("#6FD0FF", "#FFA92E", caliente)} /><path d={p(0.4, 0.4)} fill={mezclaColor("#EAF8FF", "#FFF0B0", caliente)} /></g>;
};
export const Vaho: React.FC<{ s?: number; op?: number; i?: number; color?: string }> = ({ s = 1, op = 0.9, i = 0, color = "#EAF6FF" }) => { const d = mancha(34, 26, 9, 0.12, 60 + (i % 6)); return <g transform={`scale(${s}) rotate(${i * 50})`} opacity={op}><path d={d} fill="#9CC9F2" transform="translate(3 5)" /><path d={d} fill={color} /><path d="M-14 2Q-12 -12 2 -11Q13 -8 9 2Q5 8 0 4" stroke="#7FB4E8" strokeWidth={4.5} fill="none" strokeLinecap="round" /></g>; };
export const Estalla: React.FC<{ f: number; t0: number; x: number; y: number; color: string; n?: number; r?: number }> = ({ f, t0, x, y, color, n = 11, r = 120 }) => {
  const k = va(f, t0, 16); if (f < t0 || k >= 1) return null;
  return <g transform={`translate(${x} ${y})`}><circle r={r * k} fill="none" stroke={color} strokeWidth={11 * (1 - k)} />{Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + 0.2, d = r * (0.45 + k); return <path key={i} d={`M${Math.cos(a) * d * 0.7} ${Math.sin(a) * d * 0.7}L${Math.cos(a) * d} ${Math.sin(a) * d}`} stroke={i % 2 ? "#fff" : color} strokeWidth={9 * (1 - k)} strokeLinecap="round" />; })}</g>;
};
export const Ondas: React.FC<{ f: number; t0: number; x: number; y: number; r?: number; color?: string; n?: number; t1?: number }> = ({ f, t0, x, y, r = 420, color = C.lima, n = 3, t1 = 1e9 }) => <g transform={`translate(${x} ${y})`} fill="none">{Array.from({ length: n }, (_, i) => { const q = f - t0 - i * 8; if (q < 0) return null; const c = Math.floor(q / (n * 8)), k = (q % (n * 8)) / (n * 8); if (t0 + i * 8 + c * n * 8 > t1) return null; return <circle key={i} r={60 + (r - 60) * k} stroke={color} strokeWidth={13 * (1 - k) + 1} opacity={0.9 * (1 - k)} />; })}</g>;

/* ── llanta de carro ── */
export const Llanta: React.FC<{ rot?: number; r?: number }> = ({ rot = 0, r = 96 }) => <g><circle r={r} cx={4} cy={10} fill="#05060E" /><Vol d={mancha(r, r, 18, 0, 1)} caja={[-r, -r, 2 * r, 2 * r]} base="#3A4266" sombra="#151A33" ang={50} desde={0.3} paso={8} />
  <g transform={`rotate(${rot})`}>{Array.from({ length: 18 }, (_, i) => <rect key={i} x={-r * 0.045} y={-r} width={r * 0.09} height={r * 0.17} rx={3} fill="#151A33" transform={`rotate(${i * 20})`} />)}<circle r={r * 0.6} fill="#8E9BD0" /><circle r={r * 0.6} fill="none" stroke="#D7DEF5" strokeWidth={r * 0.06} /><circle r={r * 0.44} fill="#1B2350" />{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d={`M${-r * 0.09} 0L${-r * 0.13} ${-r * 0.56}L${r * 0.13} ${-r * 0.56}L${r * 0.09} 0Z`} fill="#D7DEF5" />)}<circle r={r * 0.17} fill="#F4EBDD" /><circle r={r * 0.07} fill="#8E9BD0" /></g><path d={`M${-r * 0.72} ${-r * 0.4}Q${-r * 0.5} ${-r * 0.72} ${-r * 0.12} ${-r * 0.8}`} stroke="#AEB9EC" strokeWidth={r * 0.06} fill="none" strokeLinecap="round" /></g>;

/* ── el pelao que oye la olla ── */
const CARA: P2[] = [[-178, -60], [-150, -168], [-60, -214], [60, -214], [150, -168], [178, -60], [172, 60], [128, 158], [44, 206], [-44, 206], [-128, 158], [-172, 60]];
const OREJA = "M-14 -46Q34 -70 46 -18Q52 34 8 50Q-10 52 -18 34Z", BOCA = "M-40 -10Q0 -24 40 -10Q38 46 0 50Q-38 46 -40 -10Z";
export const Nino: React.FC<{ f: number; mira?: P2; susto?: number; boca?: number; ladea?: number }> = ({ f, mira = [-1, 0], susto = 0, boca = 0, ladea = 0 }) => {
  const id = useId("ni"), par = (f + 400) % 83 > 79 && susto < 0.3 ? 0.1 : 1;
  return <g>
    <Vol d="M-290 700Q-300 330 -96 262Q0 300 96 262Q300 330 290 700Z" caja={[-300, 250, 600, 460]} base="#16A374" sombra="#0A6152" canto="#063B3A" paso={12} /><path d="M-96 262Q0 344 96 262" stroke="#8DEB6E" strokeWidth={16} fill="none" strokeLinecap="round" />
    <g transform={`translate(0 210) rotate(${ladea + vive(f, 1.4, 88)}) translate(0 -210)`}>
      <path d={tallo([[0, 160], [0, 230], [0, 286]], 116, 132)} fill="#A9643C" />
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 180} 6) scale(${s * (1 + susto * 0.14)} ${1 + susto * 0.14})`}><path d={OREJA} fill="#8A4A2C" transform="translate(2 7)" /><path d={OREJA} fill="#CC8252" /><path d="M2 -26Q28 -28 24 4Q20 24 6 26" stroke="#8A4A2C" strokeWidth={8} fill="none" strokeLinecap="round" /></g>)}
      <Vol d={suave(CARA)} caja={[-182, -218, 364, 428]} base="#D98F5C" sombra="#AF5F36" canto="#74371F" cantoDx={4} cantoDy={12} ang={40} desde={0.52} paso={11} />
      <g fill="#FF6A5C" opacity={0.42}><ellipse cx={-116} cy={84} rx={34} ry={20} /><ellipse cx={116} cy={84} rx={34} ry={20} /></g>
      <Vol d="M-196 -10Q-226 -250 -40 -286Q30 -306 96 -276Q232 -236 196 -10Q176 -40 168 -104Q120 -84 92 -132Q50 -84 4 -128Q-40 -82 -84 -130Q-120 -84 -166 -102Q-176 -40 -196 -10Z" caja={[-220, -304, 440, 300]} base="#2B2560" sombra="#120E33" canto="#0B0824" cantoDy={8} paso={11} desde={0.35} /><path d="M-128 -214Q-70 -262 6 -258" stroke="#7F78D8" strokeWidth={15} fill="none" strokeLinecap="round" /><path d="M-10 -288Q0 -336 40 -338M22 -288Q44 -322 80 -314" stroke="#2B2560" strokeWidth={14} fill="none" strokeLinecap="round" />
      {[-76, 76].map((x) => <g key={x} transform={`translate(${x} -8)`}><g transform={`scale(1 ${par})`}><ellipse rx={50 + susto * 7} ry={52 + susto * 11} fill="#fff" /><g transform={`translate(${mira[0] * 17} ${mira[1] * 17})`}><circle r={29 - susto * 4} fill="#4A2413" /><circle r={16 - susto * 2} fill="#150A14" /><circle cx={-9} cy={-11} r={8} fill="#fff" /></g></g><circle r={67} fill="#BFE6FF" opacity={0.13} /><circle r={67} fill="none" stroke="#EF3A23" strokeWidth={14} /><path d="M-40 -34Q-26 -50 -6 -52" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g>)}
      <path d="M-12 -14Q0 -22 12 -14M-143 -14L-172 -22M143 -14L172 -22" stroke="#EF3A23" strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d={`M-118 ${-88 - susto * 14}Q-78 ${-112 - susto * 16} -36 ${-90 - susto * 12}M36 ${-90 - susto * 12}Q78 ${-112 - susto * 16} 118 ${-88 - susto * 14}`} stroke="#1A143F" strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d="M-10 62Q2 78 16 64" stroke="#8A4A2C" strokeWidth={8} fill="none" strokeLinecap="round" />
      {boca > 0.12 ? <g transform={`translate(0 126) scale(${0.6 + boca * 0.4} ${boca})`}><defs><clipPath id={id}><path d={BOCA} /></clipPath></defs><path d={BOCA} fill="#5E1430" /><g clipPath={`url(#${id})`}><rect x={-40} y={-26} width={80} height={20} fill="#fff" /><ellipse cy={48} rx={26} ry={20} fill="#FF6F7E" /></g></g> : <path d="M-30 122Q0 142 32 120" stroke="#74251F" strokeWidth={9} fill="none" strokeLinecap="round" />}
    </g>
  </g>;
};
export const Fondo: React.FC<{ id: string; c: [string, string, string]; t: string; cy?: number }> = ({ id, c, t, cy = 900 }) => <g data-fondo={1}><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={540} cy={cy} r={1050}><stop offset="0" stopColor={c[0]} /><stop offset=".55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /><Trama caja={[-10, 0, 1100, 1930]} color={t} op={0.7} g={{ tipo: "radial", cx: 540, cy, desde: 380, hasta: 1100, max: 0.95 }} /></g>;
export { Halo, brinca };
