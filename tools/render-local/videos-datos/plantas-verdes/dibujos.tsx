// Ilustraciones de ESTE video (no se reutilizan en otro). Dibujadas desde cero en SVG.
import React from "react";
import { Brillo, C, Halo, Trama, Vol, anticipa, brinca, lim, mancha, sacude, mezcla, mezclaColor, suave, tallo, useId, va, vive } from "@kit/base";
type P2 = [number, number];

/* ── hoja: silueta ovada con punta, mitad en sombra, nervios y trama ── */
export const perfil = (t: number) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.72))), 0.86) * (1 - 0.12 * t);
export const bordeHoja = (L: number, A: number, curva: number, onda = 0): { izq: P2[]; der: P2[]; eje: P2[] } => {
  const izq: P2[] = [], der: P2[] = [], eje: P2[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, x = curva * t * t, y = -L * t, w = A * perfil(t) * (1 + 0.008 * Math.sin(i * 0.9 + onda)), ang = Math.atan2(2 * curva * t, L);
    eje.push([x, y]); izq.push([x - w * Math.cos(ang), y - w * Math.sin(ang)]); der.push([x + w * Math.cos(ang), y + w * Math.sin(ang)]);
  }
  return { izq, der, eje };
};
export type Tono = { base: string; sombra: string; hondo: string; luz: string; nervio: string };
export const VERDE: Tono = { base: "#22B866", sombra: "#0F8A5C", hondo: "#07503F", luz: "#7FE36C", nervio: "#B9F28A" };
export const VERDE2: Tono = { base: "#16A06A", sombra: "#0B7358", hondo: "#053F3B", luz: "#4FD07A", nervio: "#86E39A" };
export const VERDE3: Tono = { base: "#0F8468", sombra: "#096054", hondo: "#04343A", luz: "#2FB082", nervio: "#4FC596" };
export const Hoja: React.FC<{ L: number; A: number; curva?: number; tono?: Tono; onda?: number; paso?: number; nervios?: number; brillo?: boolean; canto?: number }> = ({ L, A, curva = 0, tono = VERDE, onda = 0, paso = 11, nervios = 7, brillo = true, canto = 9 }) => {
  const id = useId("ho"), { izq, der, eje } = bordeHoja(L, A, curva, onda);
  const vuelta = der.slice(0, -1).reverse(), todo = suave([...izq, ...vuelta], true, 0.95), mitad = suave([...eje, ...vuelta], true, 0.95);
  const q = (t: number): P2 => [curva * t * t, -L * t], W = A + Math.abs(curva) + 20;
  return (
    <g>
      <defs><clipPath id={id}><path d={todo} /></clipPath><clipPath id={id + "m"}><path d={mitad} /></clipPath></defs>
      {canto > 0 && <path d={todo} transform={`translate(${canto * 0.5} ${canto})`} fill={tono.hondo} />}
      <path d={todo} fill={tono.base} />
      <path d={mitad} fill={tono.sombra} />
      <Trama clip={id + "m"} caja={[-W, -L - 20, 2 * W, L + 40]} color={tono.hondo} paso={paso} g={{ ang: 28, desde: -L * 0.42, hasta: A * 1.05, max: 0.85, gama: 1.1 }} />
      <Trama clip={id} caja={[-W, -L * 0.36, 2 * W, L * 0.4]} color={tono.hondo} paso={paso} g={{ ang: 90, desde: -L * 0.32, hasta: L * 0.06, max: 0.8 }} />
      <Trama clip={id} caja={[-W, -L - 20, W, L]} color={tono.luz} paso={paso} g={{ ang: 200, desde: A * 0.18, hasta: A * 1.25 + L * 0.2, max: 0.75 }} />
      <g clipPath={`url(#${id})`} fill="none" stroke={tono.nervio} strokeLinecap="round">
        {Array.from({ length: nervios }, (_, i) => {
          const t = 0.1 + (i / nervios) * 0.78, [x, y] = q(t), w = A * perfil(Math.min(1, t + 0.13)) * 0.9, dy = L * 0.13;
          return <g key={i} strokeWidth={Math.max(2.2, A * 0.026)} opacity={0.75}><path d={`M${x} ${y}Q${x - w * 0.5} ${y - dy * 0.25} ${x - w} ${y - dy}`} /><path d={`M${x} ${y}Q${x + w * 0.5} ${y - dy * 0.25} ${x + w} ${y - dy}`} opacity={0.7} /></g>;
        })}
      </g>
      <path d={tallo(eje.filter((_, i) => i % 4 === 0), Math.max(5, A * 0.085), 2)} fill={tono.nervio} />
      {brillo && <g transform={`translate(${curva * 0.36 - A * 0.52} ${-L * 0.6}) rotate(-14)`} fill="#F4FFE2" opacity={0.75}><ellipse rx={A * 0.09} ry={L * 0.085} /><ellipse cy={L * 0.13} cx={-A * 0.02} rx={A * 0.05} ry={L * 0.022} /></g>}
    </g>
  );
};

/* ── mata protagonista ── */
const HOJAS: { r: number; L: number; A: number; c: number; h: number; t: Tono }[] = [
  { r: -64, L: 330, A: 92, c: -60, h: 150, t: VERDE3 }, { r: 66, L: 340, A: 94, c: 60, h: 160, t: VERDE3 }, { r: -20, L: 330, A: 90, c: -20, h: 420, t: VERDE3 }, { r: 24, L: 330, A: 90, c: 24, h: 410, t: VERDE3 },
  { r: -88, L: 300, A: 90, c: -76, h: 70, t: VERDE2 }, { r: 90, L: 300, A: 90, c: 76, h: 84, t: VERDE2 }, { r: -44, L: 370, A: 108, c: -50, h: 270, t: VERDE2 }, { r: 46, L: 370, A: 108, c: 50, h: 262, t: VERDE2 },
  { r: 2, L: 400, A: 122, c: 14, h: 330, t: VERDE },
];
export const Mata: React.FC<{ f: number; ilumina?: number; golpes?: [number, number][] }> = ({ f, ilumina = 0, golpes = [] }) => (
  <g transform={`scale(${1 + golpes.reduce((s, [t, a]) => s + sacude(f, t, a * 0.004, 12, 7), 0)} ${1 - golpes.reduce((s, [t, a]) => s + sacude(f, t, a * 0.007, 12, 7), 0)})`}>
    <path d={tallo([[0, 20], [-8, -140], [6, -280], [0, -440]], 34, 16)} fill="#0B6B57" /><path d={tallo([[-6, 20], [-14, -140], [0, -280], [-3, -430]], 12, 5)} fill="#4FD07A" opacity={0.7} />
    {HOJAS.map((q, i) => (
      <g key={i} transform={`translate(${Math.sin(q.h / 90) * 5} ${-q.h}) rotate(${q.r + vive(f, 3.4, 84 + i * 7, i * 1.3) + golpes.reduce((s, [t, a]) => s + sacude(f, t + ((i * 5) % 9) * 1.2, (q.r < 0 ? -a : a) * 1.1, 14, 11), 0)}) scale(${1 + 0.02 * Math.sin(f / 21 + i)})`}>
        <path d={tallo([[0, 4], [q.c * 0.02, -30], [0, -62]], 14, 9)} fill={q.t.sombra} />
        <g transform="translate(0 -52)"><Hoja L={q.L} A={q.A} curva={q.c} tono={ilumina ? { ...q.t, base: mezclaColor(q.t.base, "#4BEF6E", ilumina * 0.75), sombra: mezclaColor(q.t.sombra, "#22C765", ilumina * 0.6) } : q.t} onda={f / 26 + i} /></g>
      </g>
    ))}
  </g>
);

export const Retono: React.FC<{ f: number; t0: number; s?: number; tipo?: number }> = ({ f, t0, s = 1, tipo = 0 }) => {
  const k = f < t0 - 5 ? 0 : Math.max(0, anticipa(f, t0)); if (k <= 0.01) return null;
  return (
    <g transform={`scale(${s * k})`}><g transform={`rotate(${vive(f, 3, 80 + tipo * 9, tipo)})`}>
      <path d={tallo([[0, 8], [-4, -50], [2, -110]], 12, 7)} fill="#0E7C5A" />
      {(tipo % 3 === 0 ? [-58, 58, 2] : tipo % 3 === 1 ? [-70, 40, -14, 76] : [-40, 44]).map((r, i) => <g key={i} transform={`translate(0 ${-60 - (i % 3) * 24}) rotate(${r})`}><Hoja L={130 + (i % 2) * 24} A={40 + (i % 2) * 8} curva={r * 0.3} tono={[VERDE2, VERDE, VERDE3][(tipo + i) % 3]} nervios={5} paso={9} canto={5} /></g>)}
      {tipo % 3 === 2 && <g transform="translate(2 -128)">{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`rotate(${i * 72 + f * 0.25})`}><path d={mancha(20, 30, 8, 0.03, 3)} transform="translate(0 -30)" fill={i % 2 ? "#FF6F5E" : "#EF3A23"} /></g>)}<circle r={16} fill={C.amarillo} /><circle r={16} cx={3} cy={3} fill="#E88A1A" opacity={0.35} /></g>}
    </g></g>
  );
};

/* ── mariquita ── */
const CAPARAZON = "M-48 10Q-50 -52 2 -54Q46 -52 46 10Q0 20 -48 10Z";
export const Mariquita: React.FC<{ f: number; x: number; y: number; rot?: number; s?: number; vuela?: number; mira?: number }> = ({ f, x, y, rot = 0, s = 1, vuela = 0, mira = 0 }) => {
  const id = useId("mq"), paso = Math.sin(f / 2.2) * (vuela ? 0 : 1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {[-1, 0, 1].map((i) => <path key={i} stroke="#171126" strokeWidth={6} strokeLinecap="round" fill="none" d={`M${i * 18} 4q-6 ${20 + paso * 4 * (i ? 1 : -1)} ${i * 4 - 8 + paso * 5} 32`} />)}
      {vuela > 0 && <g opacity={0.75} fill="#D9E9FF"><ellipse cx={-30} cy={-62} rx={19} ry={48} transform={`rotate(${-40 + 30 * Math.sin(f * 1.9)} -10 -40)`} /><ellipse cx={6} cy={-68} rx={17} ry={46} transform={`rotate(${10 + 30 * Math.sin(f * 1.9)} 0 -40)`} /></g>}
      <circle cx={46} cy={-6} r={24} fill="#1A1430" /><path d="M52 -28q10 -22 24 -22M42 -30q2 -20 16 -30" stroke="#1A1430" strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={54} cy={-12} r={10} fill="#fff" /><circle cx={57 + mira * 2} cy={-12} r={5} fill="#120D22" /><path d="M54 6q8 5 14 -1" stroke="#FF9FA8" strokeWidth={4} fill="none" strokeLinecap="round" />
      <defs><clipPath id={id}><path d={CAPARAZON} /></clipPath></defs>
      <path d={CAPARAZON} fill={C.rojo} />
      <g clipPath={`url(#${id})`}><Trama caja={[-52, -58, 104, 80]} color={C.rojo_sombra} paso={8} g={{ ang: 70, desde: -34, hasta: 18, max: 0.95 }} /><g fill="#1A1430"><circle cx={-20} cy={-26} r={11} /><circle cx={14} cy={-32} r={9} /><circle cx={-4} cy={-4} r={11} /><circle cx={28} cy={-6} r={9} /></g></g>
      <Brillo x={-4} y={-43} r={9} />
    </g>
  );
};

/* ── sol ── */
export const Sol: React.FC<{ f: number; x: number; y: number; r: number; rayos?: number }> = ({ f, x, y, r, rayos = 14 }) => (
  <g transform={`translate(${x} ${y})`}>
    <Halo x={0} y={0} r={r * 2.7} color="#FFD98A" op={0.55} />
    <g transform={`rotate(${f * 0.35})`}>{Array.from({ length: rayos }, (_, i) => { const l = r * (0.24 + 0.07 * Math.sin(f / 9 + i * 1.7)); return <path key={i} transform={`rotate(${(i * 360) / rayos})`} d={`M${-r * 0.07} ${-r * 1.18}Q0 ${-r * 1.18 - l * 1.7} ${r * 0.07} ${-r * 1.18}Q0 ${-r * 1.12} ${-r * 0.07} ${-r * 1.18}Z`} fill={i % 2 ? "#FFC93C" : "#FFF3D2"} />; })}</g>
    <Vol d={mancha(r, r, 14, 0.004, 2)} caja={[-r, -r, 2 * r, 2 * r]} base="#FFEFC4" sombra="#FFB02E" ang={50} desde={0.34} hasta={0.98} paso={12} max={1} />
    <Brillo x={-r * 0.4} y={-r * 0.5} r={r * 0.13} />
  </g>
);

/* ── paquete de luz: onda que viaja con cabeza brillante ── */
export const Luz: React.FC<{ de: P2; a: P2; k: number; color: string; f: number; largo?: number; amp?: number; ancho?: number; op?: number; onda?: number }> = ({ de, a, k, color, f, largo = 210, amp = 17, ancho = 13, op = 1, onda = 62 }) => {
  if (k <= 0 || op <= 0.01) return null;
  const dx = a[0] - de[0], dy = a[1] - de[1], D = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI, h = D * k, c = Math.max(0, h - largo), p: P2[] = [];
  for (let x = c; x <= h; x += 7) p.push([x, amp * Math.sin((x / onda) * 6.283 - f * 0.5) * lim((x - c) / 40) * lim((h - x) / 26)]);
  if (p.length < 2) p.push([h, 0], [h + 0.1, 0]);
  const s = suave(p, false);
  return <g transform={`translate(${de[0]} ${de[1]}) rotate(${ang})`} opacity={op} fill="none" strokeLinecap="round"><path d={s} stroke={color} strokeWidth={ancho * 2.6} opacity={0.22} /><path d={s} stroke={color} strokeWidth={ancho} /><path d={s} stroke="#fff" strokeWidth={ancho * 0.32} opacity={0.7} /><circle cx={h} r={ancho * 1.35} fill={color} /><circle cx={h} r={ancho * 0.62} fill="#fff" /></g>;
};
export const Chispa: React.FC<{ f: number; t0: number; x: number; y: number; color: string; n?: number; r?: number }> = ({ f, t0, x, y, color, n = 9, r = 90 }) => {
  const k = va(f, t0, 15); if (f < t0 || k >= 1) return null;
  return <g transform={`translate(${x} ${y})`}><circle r={r * k} fill="none" stroke={color} strokeWidth={9 * (1 - k)} />{Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + 0.4, d = r * (0.35 + 0.95 * k); return <line key={i} x1={Math.cos(a) * d * 0.72} y1={Math.sin(a) * d * 0.72} x2={Math.cos(a) * d} y2={Math.sin(a) * d} stroke={i % 2 ? "#fff" : color} strokeWidth={7 * (1 - k)} strokeLinecap="round" />; })}</g>;
};

/* ── cloroplasto pequeño (para células) ── */
export const CloroMini: React.FC<{ f: number; s?: number; i?: number }> = ({ f, s = 1, i = 0 }) => (
  <g transform={`scale(${s}) rotate(${vive(f, 8, 110, i)})`}>
    <Vol d={mancha(34, 21, 10, 0.03, 4)} caja={[-36, -24, 72, 48]} base="#35C95F" sombra="#0B6B45" canto="#075038" cantoDy={5} paso={7} desde={0.35} />
    <g fill="#0B7A4B">{[-15, 0, 15].map((x) => [-7, 0, 7].map((y) => <rect key={`${x}${y}`} x={x - 6} y={y - 2.5} width={12} height={5} rx={2.5} />))}</g>
    <ellipse cx={-14} cy={-13} rx={8} ry={3} fill="#E4FFC4" opacity={0.85} transform="rotate(-18 -14 -13)" />
  </g>
);

/* ── clorofila: anillo de cuatro pentágonos unidos por puentes, magnesio al centro y cola en zigzag que la ancla ── */
const PENTA: P2[] = [0, 1, 2, 3, 4].map((i) => { const a = Math.PI / 2 + (i * 2 * Math.PI) / 5; return [Math.cos(a) * 30, Math.sin(a) * 30]; });
const COLA: P2[] = [[-52, 62], [-30, 92], [-48, 118], [-20, 142], [-36, 170], [-8, 196], [-22, 226]];
export const Clorofila: React.FC<{ f: number; enc: number; color?: string; i?: number }> = ({ f, enc, color = "#7FE36C", i = 0 }) => {
  const b = mezclaColor("#23B868", color, enc), o = mezclaColor("#0A5A45", mezclaColor(color, "#0A2A55", 0.5), enc), l = mezclaColor("#8DEB8E", "#FFFFFF", enc * 0.75), v = vive(f, 6, 60, i);
  const zig = "M" + COLA.map(([x, y], j) => `${x + v * (j / 6) * (1 - j / 6) * 4} ${y}`).join("L"), pent = "M" + PENTA.map((p) => p.join(" ")).join("L") + "Z";
  const puente = [0, 90, 180, 270].map((r) => `rotate(${r + 45})`);
  return (
    <g transform={`rotate(${vive(f, 4, 84, i * 1.4)})`}>
      <path d={zig} transform="translate(3 5)" stroke="#06463C" strokeWidth={13} fill="none" strokeLinejoin="round" strokeLinecap="round" /><path d={zig} stroke="#3CCB84" strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />{COLA.slice(1).map(([x, y], j) => <circle key={j} cx={x + v * ((j + 1) / 6) * (1 - (j + 1) / 6) * 4} cy={y} r={9} fill="#A8F2B4" />)}
      {enc > 0.02 && <Halo x={0} y={0} r={230} color={color} op={0.8 * enc} />}
      {[[5, o, 17], [0, b, 12]].map(([dy, c, w], q) => <g key={q} transform={`translate(${(dy as number) * 0.6} ${dy})`} stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {puente.map((t, j) => <path key={j} transform={t} d="M-34 -64Q0 -96 34 -64" />)}
        {[0, 90, 180, 270].map((r) => <g key={r} transform={`rotate(${r}) translate(0 -62)`}><path d={pent} fill={c as string} fillOpacity={q ? 0.28 : 0.6} /><path d="M0 30L0 44" strokeWidth={6} /></g>)}
      </g>)}
      {[0, 90, 180, 270].map((r) => <g key={r} transform={`rotate(${r}) translate(0 -62)`} fill={l}>{PENTA.map(([x, y], j) => <circle key={j} cx={x} cy={y} r={j ? 7.5 : 10} fill={j ? l : "#6EA8FF"} />)}</g>)}
      <circle r={25} cx={2} cy={4} fill={o} /><circle r={23} fill={mezclaColor("#D7DEF5", "#FFFFFF", enc)} /><text textAnchor="middle" y={7.5} fontFamily="JetBrains Mono" fontWeight={800} fontSize={21} fill="#1B2984">Mg</text>
    </g>
  );
};
export { brinca, mezcla };
