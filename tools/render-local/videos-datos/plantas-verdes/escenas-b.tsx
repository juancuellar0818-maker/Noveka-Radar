// Escenas 6 a 10: cloroplasto, trampa, azúcar, rebote y hoja vieja.
import React from "react";
import { Brillo, C, CURVA, Capa, Halo, Lienzo, Trama, Vol, aPantalla, brinca, camaraEn, crece, lim, sacude, mancha, mezcla, mezclaColor, suave, superficie, tallo, useId, va, vive } from "@kit/base";
import { Contador, Etiqueta, Foco, Lupa, SombraTitulo } from "@kit/interfaz";
import { Chispa, Clorofila, Hoja, Luz, Mariquita, Tono, VERDE, VERDE2, bordeHoja, perfil } from "./dibujos";
type E = { f: number; d: number; a: Record<string, number> };
type P2 = [number, number];
const AZUL = "#3D8BFF", ROJA = "#FF4A3D", VLUZ = "#6CFF5E";

/* ═════════ cloroplasto en corte ═════════ */
const PILAS: [number, number, number][] = [[-300, 40, 5], [-190, -70, 6], [-180, 110, 5], [-60, 20, 8], [70, -96, 6], [72, 110, 6], [200, 10, 7], [318, 40, 5]];
const Disco: React.FC<{ enc: number }> = ({ enc }) => <><rect x={-52} y={-11} width={104} height={24} rx={12} fill="#075038" /><rect x={-52} y={-14} width={104} height={22} rx={11} fill={mezclaColor("#25B565", "#9BFF6B", enc)} /><rect x={-42} y={-11} width={48} height={5} rx={2.5} fill="#D8FFB8" opacity={0.75} /></>;
export const Cloroplasto: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 0.98, x: 540, y: 925 }, { t: a.clorofila, z: 1.08, x: 535, y: 915, curva: "lineal" }, { t: a.trampa - 6, z: 1.3, x: 520, y: 890, curva: "viaje" }, { t: d + 2, z: 4.6, x: 482, y: 822, curva: "sale" }]);
  const id = useId("cl"), bg = useId("cb"), en = brinca(f, 0, "suave"), enc = va(f, a.clorofila - 2, 10), ext = mancha(470, 318, 16, 0.02, 7, f / 30), int = mancha(424, 272, 16, 0.02, 7, f / 30);
  return <Lienzo>
    <defs><radialGradient id={bg} gradientUnits="userSpaceOnUse" cx={540} cy={900} r={1000}><stop offset="0" stopColor="#1F62B8" /><stop offset=".6" stopColor="#173C93" /><stop offset="1" stopColor="#0E1C5C" /></radialGradient><clipPath id={id}><path d={int} /></clipPath></defs>
    <rect data-fondo={1} width={1080} height={1920} fill={`url(#${bg})`} /><Trama caja={[-10, 0, 1100, 1930]} color="#0C1650" op={0.8} g={{ tipo: "radial", cx: 540, cy: 900, desde: 420, hasta: 1150, max: 0.95 }} />
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={((i * 211) % 1080) + vive(f, 10, 100, i)} cy={((i * 377) % 1500) + 300 - f * 0.6} r={5 + (i % 4) * 3} fill="none" stroke="#8FC8FF" strokeWidth={3} opacity={0.4} />)}
    <Capa cam={cam}><g transform={`translate(540 900) rotate(${-8 + vive(f, 1.2, 90)}) scale(${0.86 + 0.14 * en})`}>
      <Vol d={ext} caja={[-490, -335, 980, 670]} base="#3FD06A" sombra="#0E7F50" canto="#064A3C" cantoDx={8} cantoDy={24} ang={55} desde={0.45} paso={13} /><path d={mancha(446, 294, 16, 0.02, 7, f / 30)} fill="#0C6B4C" /><path d={int} fill="#0B4F5C" />
      <g clipPath={`url(#${id})`}><Trama caja={[-440, -290, 880, 580]} color="#06303F" g={{ ang: 60, desde: -60, hasta: 420, max: 0.95 }} />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-400 + ((i * 137) % 800)} cy={-230 + ((i * 83) % 460) + vive(f, 6, 90, i)} r={3 + (i % 3) * 2} fill="#3FC8B0" opacity={0.5} />)}
        <g stroke="#168A5C" strokeWidth={9} fill="none" strokeLinecap="round">{PILAS.slice(0, -1).map(([x, y], i) => { const q = PILAS[i + 1]; return <path key={i} d={`M${x} ${y}C${x + 60} ${y + 10} ${q[0] - 60} ${q[1] - 10} ${q[0]} ${q[1]}`} strokeDasharray={400} strokeDashoffset={400 * (1 - va(f, 2 + i * 2, 14))} />; })}</g>
        {PILAS.map(([x, y, n], i) => <g key={i} transform={`translate(${x} ${y})`}>{Array.from({ length: n }, (_, j) => { const t = -2 + i * 2 + j * 3, k = brinca(f, t); return k <= 0 ? null : <g key={j} transform={`translate(0 ${(n / 2 - j) * 23 - 60 * (1 - va(f, t, 6))}) scale(${k})`}><Disco enc={enc * (0.45 + 0.4 * Math.sin(f / 6 + i + j))} /></g>; })}</g>)}
        {f > a.clorofila - 4 && PILAS.flatMap(([x, y, n], i) => Array.from({ length: 5 }, (_, j) => <g key={`${i}-${j}`} transform={`translate(${x - 38 + j * 19} ${y + (n / 2 - ((j * 2 + i) % n)) * 23 - 3}) scale(${brinca(f, a.clorofila - 2 + ((i * 5 + j * 3) % 14))})`}><circle r={11} fill={C.lima} opacity={0.3} /><circle r={6} fill={C.lima} /></g>))}
      </g>
      <path d="M-392 -120Q-330 -240 -190 -276" stroke="#EFFFD8" strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.85} /><circle cx={-150} cy={-284} r={8} fill="#EFFFD8" opacity={0.85} />
    </g></Capa><SombraTitulo color="#0C1650" />
    <Etiqueta f={f} t0={a.vive - 2} t1={a.clorofila - 5} texto="CLOROPLASTO" x={590} y={1270} a={aPantalla(cam, 700, 1170)} />
    <Etiqueta f={f} t0={a.clorofila + 1} t1={d - 8} texto="CLOROFILA" x={150} y={1240} a={aPantalla(cam, 482, 905)} />
  </Lienzo>;
};

/* ═════════ la trampa ═════════ */
export const Trampa: React.FC<E> = ({ f, d, a }) => {
  const X = [-170, 85, 340, 595, 850, 1105, 1360], Y = 985, bg = useId("tr"), i1 = 2, i2 = 4, c1 = Math.max(a.a1 + 9, a.azul - 2), c2 = Math.max(a.a2 + 9, a.roja - 2);
  const cam = camaraEn(f, [{ t: 0, z: 1.12, x: 470, y: 930 }, { t: c1 + 2, z: 1.3, x: 420, y: 925, curva: "camara" }, { t: Math.max(c1 + 4, a.a2 - 2), z: 1.3, x: 430, y: 925, curva: "lineal" }, { t: c2 + 2, z: 1.3, x: 780, y: 925, curva: "camara" }, { t: d + 4, z: 1.18, x: 740, y: 930, curva: "lineal" }]);
  const e1 = va(f, c1, 5) * (1 - 0.35 * va(f, c1 + 20, 40)), e2 = va(f, c2, 5), sq = (c: number) => { const q = lim((f - c) / 10); return f < c ? 0 : Math.sin(q * Math.PI * 2) * (1 - q) * 0.24; };
  return <Lienzo>
    <defs><linearGradient id={bg} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1650" /><stop offset=".45" stopColor="#1B4FA8" /><stop offset=".7" stopColor="#0E6E86" /></linearGradient></defs><rect data-fondo={1} width={1080} height={1920} fill={`url(#${bg})`} /><Trama caja={[-10, 0, 1100, 1300]} color="#0C1650" op={0.8} g={{ ang: 90, desde: 900, hasta: 150, max: 0.95 }} />
    {[0, 1, 2, 3].map((i) => { const v = vive(f, 20, 140, i); return <path key={i} d={`M${i * 340 - 60 + v} -20L${i * 340 + 90 + v} -20L${i * 340 - 340} 1500L${i * 340 - 560} 1500Z`} fill="#9FD8FF" opacity={0.08} />; })}
    <Capa cam={cam} p={0.6} fondo>{Array.from({ length: 20 }, (_, i) => <circle key={i} cx={-200 + ((i * 263) % 1500)} cy={520 + ((i * 137) % 420) + vive(f, 14, 110, i)} r={8 + (i % 4) * 5} fill="#4FB4DA" opacity={0.28} />)}</Capa>
    <Capa cam={cam}>
      <rect x={-500} y={1150} width={2100} height={900} fill="#053A44" /><Trama caja={[-400, 1290, 2000, 900]} color="#03202E" g={{ ang: 90, desde: 1290, hasta: 1640, max: 1 }} />
      {[1150, 1268].map((y, q) => Array.from({ length: 36 }, (_, i) => { const x = -420 + i * 52 + q * 26, yy = y + vive(f, 5, 80, i * 0.5), s = q ? -1 : 1; return <g key={`${q}-${i}`}><path d={`M${x - 8} ${yy}q${vive(f, 7, 50, i)} ${30 * s} -2 ${56 * s}M${x + 8} ${yy}q${vive(f, 7, 50, i + 1)} ${30 * s} 2 ${56 * s}`} stroke="#2FA88A" strokeWidth={6} fill="none" strokeLinecap="round" /><circle cx={x + 2} cy={yy + 4} r={26} fill="#0A5A58" /><circle cx={x} cy={yy} r={25} fill={q ? "#1D9A80" : "#43D29A"} /><circle cx={x - 8} cy={yy - 9} r={7} fill="#DFFFE0" opacity={0.75} /></g>; }))}
      {X.map((x, i) => { const on = i === i1 ? e1 : i === i2 ? e2 : 0, s = i === i1 ? sq(c1) : i === i2 ? sq(c2) : 0; return <g key={i} transform={`translate(${x} ${Y}) scale(${1.12 * (1 + s)} ${1.12 * (1 - s)})`}><Clorofila f={f} enc={on} color={i === i2 ? "#FF6A4D" : "#5AA2FF"} i={i} /></g>; })}
      <Luz f={f} de={[60, 330]} a={[X[i1], Y - 30]} k={va(f, c1 - 13, 13, CURVA.lineal)} color={AZUL} ancho={22} amp={30} largo={330} onda={74} op={1 - va(f, c1, 4)} /><Chispa f={f} t0={c1} x={X[i1]} y={Y} color="#7FB8FF" r={210} n={12} />
      <Luz f={f} de={[1120, 330]} a={[X[i2], Y - 30]} k={va(f, c2 - 13, 13, CURVA.lineal)} color={ROJA} ancho={22} amp={30} largo={330} onda={120} op={1 - va(f, c2, 4)} /><Chispa f={f} t0={c2} x={X[i2]} y={Y} color="#FF8A6B" r={210} n={12} />
      {[[c1, i1, "#9CC8FF", 3], [c2, i2, "#FFB09A", -3]].map(([c, i, col, v]) => f > (c as number) + 6 && <circle key={i} cx={X[i as number]} cy={Y} r={128 + vive(f, 5, 20)} fill="none" stroke={col as string} strokeWidth={5} strokeDasharray="16 14" transform={`rotate(${f * (v as number)} ${X[i as number]} ${Y})`} />)}
    </Capa><SombraTitulo color="#0C1650" />
    <Etiqueta f={f} t0={Math.max(0, c1 - 6)} t1={a.a2 - 8} texto="AZUL: ATRAPADA" x={440} y={560} color="#8FC4FF" a={aPantalla(cam, X[i1], Y - 70)} />
    <Etiqueta f={f} t0={c2 + 2} texto="ROJA: ATRAPADA" x={150} y={560} color="#FF9A86" a={aPantalla(cam, X[i2], Y - 70)} />
  </Lienzo>;
};

/* ═════════ azúcar ═════════ */
const Cristal: React.FC<{ r?: number }> = ({ r = 0 }) => <g transform={`rotate(${r})`}><path d="M0 -20L17 -10L17 10L0 20L-17 10L-17 -10Z" fill="#fff" /><path d="M0 0L17 -10L17 10L0 20Z" fill="#CFC3F5" /><path d="M0 0L-17 -10L-17 10L0 20Z" fill="#EDE6FF" /></g>;
const RAMA: P2[] = [[330, 1330], [350, 1080], [440, 860], [600, 800], [720, 860]];
const HOJAS_AZ: number[][] = [[372, 990, -72, 330, 104], [430, 870, -34, 350, 112], [560, 800, 18, 320, 104]];
const enCamino = (p: P2[], t: number): P2 => { const n = p.length - 1, s = lim(t) * n, i = Math.min(n - 1, Math.floor(s)), u = s - i; return [mezcla(p[i][0], p[i + 1][0], u), mezcla(p[i][1], p[i + 1][1], u)]; };
export const Azucar: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.3, x: 420, y: 760 }, { t: a.fabrica - 4, z: 1.24, x: 440, y: 790, curva: "lineal" }, { t: a.azucar + 4, z: 1.1, x: 570, y: 860, curva: "camara" }, { t: d + 4, z: 1.14, x: 590, y: 872, curva: "lineal" }]);
  const R = mezcla(92, 172, crece(f, a.azucar - 6)), rojo = va(f, a.fabrica + 4, a.azucar - a.fabrica + 4);
  return <Lienzo><Foco f={f} cy={880} centro="#16284A" /><Capa cam={cam}>
    <Halo x={720} y={1040} r={430} color="#FF7A4D" op={0.35 * rojo} />
    <path d={tallo(RAMA, 40, 20)} fill="#0C6B57" /><path d={tallo(RAMA.map(([x, y]) => [x - 7, y - 3] as P2), 11, 6)} fill="#53D98C" opacity={0.75} />
    {HOJAS_AZ.map(([x, y, r, L, A], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r + vive(f, 3, 80, i) + sacude(f, a.fabrica - 6 + i * 3, 7, 13, 10)})`}><Hoja L={L} A={A} curva={r * 0.5} onda={f / 25 + i} tono={i === 1 ? VERDE : VERDE2} />
      {Array.from({ length: 7 }, (_, j) => { const t = 0.2 + j * 0.1, x0 = (j % 2 ? 1 : -1) * A * 0.4 + r * 0.5 * t * t, p = 0.5 + 0.5 * Math.sin(f / 5 + j + i * 2); return <g key={j}><circle cx={x0} cy={-L * t} r={16 + 6 * p} fill={C.lima} opacity={0.22} /><circle cx={x0} cy={-L * t} r={8} fill={C.lima} /></g>; })}</g>)}
    <path d={tallo([[716, 856], [752, 850], [760, 890], [752, 930]], 18, 13)} fill="#0C6B57" />
    <g transform={`translate(750 ${930 + R * 0.9}) rotate(${vive(f, 2.5, 60)})`}>
      <Vol d={mancha(R * 1.06, R * 0.94, 12, 0.02, 12)} caja={[-R * 1.1, -R, R * 2.2, R * 2]} base={mezclaColor("#6FD85E", C.rojo, rojo)} sombra={mezclaColor("#1F8A4F", C.rojo_sombra, rojo)} canto={mezclaColor("#0E5A3A", "#6E0F1E", rojo)} cantoDy={12} ang={50} desde={0.38} paso={12} />
      <Brillo x={-R * 0.42} y={-R * 0.46} r={R * 0.16} /><path d={`M${-R * 0.75} ${R * 0.1}Q${-R * 0.72} ${-R * 0.2} ${-R * 0.6} ${-R * 0.35}`} stroke="#fff" strokeWidth={7} opacity={0.6} fill="none" strokeLinecap="round" />
      <g transform={`translate(0 ${-R * 0.88})`} fill="#1FA35B">{[-74, -36, 0, 38, 76].map((r) => <path key={r} transform={`rotate(${r + 180})`} d={`M-11 0Q-16 ${-R * 0.35} 0 ${-R * 0.62}Q16 ${-R * 0.35} 11 0Z`} />)}<circle r={16} fill="#0C6B57" /></g></g>
    {Array.from({ length: 22 }, (_, i) => {
      const h = HOJAS_AZ[i % 3], k = va(f, a.fabrica - 6 + i * 3.1, 34, CURVA.viaje); if (k <= 0 || k >= 1) return null;
      const an = ((h[2] - 90) * Math.PI) / 180, ini: P2 = [h[0] + Math.cos(an) * h[3] * 0.55, h[1] + Math.sin(an) * h[3] * 0.55], medio: P2[] = i % 3 === 0 ? [[440, 860], [600, 800]] : i % 3 === 1 ? [[600, 800]] : [], [x, y] = enCamino([ini, [h[0], h[1]], ...medio, [720, 860], [752, 950]], k);
      return <g key={i} transform={`translate(${x} ${y + vive(f, 5, 20, i)}) scale(${1.25 * Math.min(1, k * 6, (1 - k) * 8)})`}><circle r={30} fill="#fff" opacity={0.18} /><Cristal r={f * 4 + i * 40} /></g>;
    })}
    <Chispa f={f} t0={a.azucar} x={750} y={1080} color="#FFD0B8" r={270} n={14} />
  </Capa><SombraTitulo color={C.foco} op={0.5} />
    <Etiqueta f={f} t0={Math.max(0, a.energia - 8)} t1={a.azucar - 8} texto="ENERGÍA" x={86} y={490} a={aPantalla(cam, 318, 660)} />
    <Etiqueta f={f} t0={a.azucar - 1} texto="AZÚCAR" x={130} y={1310} color={C.crema} a={aPantalla(cam, 660, 1090)} />
  </Lienzo>;
};

/* ═════════ el verde rebota y llega a los ojos ═════════ */
const RIZOS: number[][] = [[-250, -150, 96], [-205, -262, 104], [-100, -340, 110], [30, -366, 112], [160, -322, 108], [250, -220, 104], [288, -90, 98], [296, 50, 92], [280, 180, 84], [-282, -30, 84]];
const CARA: P2[] = [[-240, -120], [-190, -250], [0, -300], [190, -250], [248, -110], [244, 60], [190, 200], [70, 282], [-50, 282], [-170, 210], [-238, 70]];
const Nina: React.FC<{ f: number; abre: number; verde: number; mira: P2 }> = ({ f, abre, verde, mira }) => {
  const par = f % 74 > 69 && abre < 0.2 ? 0.12 : 1, id = useId("ni"), boca = "M-62 -18Q0 -30 62 -18Q54 56 0 58Q-54 56 -62 -18Z";
  return <g>
    {RIZOS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#2A1650" transform={`rotate(${vive(f, 1, 80, i)})`} />)}
    <path d={tallo([[10, 240], [14, 330], [20, 440]], 170, 210)} fill="#C77F52" /><Vol d="M-370 1100Q-370 440 -80 400Q20 460 120 400Q400 440 400 1100Z" caja={[-380, 390, 790, 720]} base={C.amarillo} sombra="#E0801E" canto="#A34A12" />
    <Vol d={suave(CARA)} caja={[-250, -305, 505, 595]} base="#EFA873" sombra="#C9683F" canto="#8F4430" cantoDx={6} cantoDy={14} ang={35} desde={0.52} paso={13} />
    {RIZOS.slice(0, 7).map(([x, y, r], i) => <g key={i} transform={`translate(${x * 0.88} ${y * 0.84 - 26}) rotate(${vive(f, 3, 80, i)})`}><Vol d={mancha(r * 0.86, r * 0.8, 10, 0.05, 30 + i)} caja={[-r, -r, 2 * r, 2 * r]} base="#472A86" sombra="#22104A" paso={11} desde={0.35} /><path d={`M${-r * 0.4} ${-r * 0.2}Q${-r * 0.2} ${-r * 0.56} ${r * 0.2} ${-r * 0.5}`} stroke="#9C7BEA" strokeWidth={9} fill="none" strokeLinecap="round" /></g>)}
    <g opacity={0.55} fill="#FF6A5C"><ellipse cx={-158} cy={104} rx={46} ry={28} /><ellipse cx={152} cy={104} rx={46} ry={28} /></g>
    {[-98, 96].map((x, i) => { const r = 76 * (1 + abre * 0.16); return <g key={i} transform={`translate(${x} 0) scale(1 ${par})`}><circle cy={6} r={r + 7} fill="#7A3527" opacity={0.6} /><circle r={r} fill="#fff" /><g transform={`translate(${mira[0] * 24} ${mira[1] * 20})`}><circle r={46} fill={mezclaColor("#8A4A25", "#36E060", verde)} /><circle r={46} fill="none" stroke={mezclaColor("#4E2412", "#0B7A3C", verde)} strokeWidth={7} /><circle r={mezcla(22, 27, abre)} fill="#170B22" /><circle cx={-14} cy={-16} r={11} fill="#fff" /><circle cx={15} cy={15} r={5} fill="#fff" opacity={0.8} /></g>{verde > 0 && <circle r={r} fill={VLUZ} opacity={0.05 * verde} />}</g>; })}
    <g stroke="#2A1650" strokeWidth={17} fill="none" strokeLinecap="round"><path d={`M-160 ${-108 - abre * 28}Q-100 ${-146 - abre * 34} -44 ${-112 - abre * 26}`} /><path d={`M44 ${-112 - abre * 26}Q100 ${-146 - abre * 34} 160 ${-108 - abre * 28}`} /></g>
    <path d="M-12 74Q4 104 26 82" stroke="#A84E33" strokeWidth={10} fill="none" strokeLinecap="round" />
    {abre > 0.3 ? <g transform={`translate(2 172) scale(${abre})`}><defs><clipPath id={id}><path d={boca} /></clipPath></defs><path d={boca} fill="#5E1430" /><g clipPath={`url(#${id})`}><rect x={-60} y={-34} width={120} height={24} fill="#fff" /><ellipse cy={56} rx={40} ry={26} fill="#FF6F7E" /></g></g> : <path d="M-42 166Q2 194 46 164" stroke="#7A2437" strokeWidth={11} fill="none" strokeLinecap="round" />}
  </g>;
};
/** Fotón que viaja por un arco (Bézier), con contorno oscuro para que se lea sobre verde. */
const Arco: React.FC<{ f: number; de: P2; c: P2; a: P2; k: number }> = ({ f, de, c, a, k }) => {
  if (k <= 0) return null; const p: P2[] = [], N = 34, k0 = Math.max(0, k - 0.3);
  for (let i = 0; i <= N; i++) { const t = mezcla(k0, k, i / N), m = 1 - t, dx = 2 * m * (c[0] - de[0]) + 2 * t * (a[0] - c[0]), dy = 2 * m * (c[1] - de[1]) + 2 * t * (a[1] - c[1]), l = Math.hypot(dx, dy), w = 26 * Math.sin(t * 62 - f * 0.5) * lim(i / 8) * lim((N - i) / 5); p.push([m * m * de[0] + 2 * m * t * c[0] + t * t * a[0] - (dy / l) * w, m * m * de[1] + 2 * m * t * c[1] + t * t * a[1] + (dx / l) * w]); }
  const s = suave(p, false), h = p[N]; return <g fill="none" strokeLinecap="round"><path d={s} stroke="#053F2B" strokeWidth={36} opacity={0.75} /><path d={s} stroke={VLUZ} strokeWidth={23} /><path d={s} stroke="#fff" strokeWidth={7} opacity={0.7} /><circle cx={h[0]} cy={h[1]} r={37} fill="#053F2B" /><circle cx={h[0]} cy={h[1]} r={31} fill={VLUZ} /><circle cx={h[0]} cy={h[1]} r={15} fill="#fff" /></g>;
};
export const Rebote: React.FC<E> = ({ f, d, a }) => {
  const H0: P2 = [390, 960], OJ: P2 = [1500, 730], t1 = a.verde - 2, hit = Math.max(t1 + 14, a.casi + 4), sal = a.rebota - 2, lleg = Math.max(sal + 16, a.ojos - 2), id = useId("re");
  const cam = camaraEn(f, [{ t: 0, z: 1.18, x: 470, y: 900 }, { t: sal, z: 1.3, x: 450, y: 900, curva: "lineal" }, { t: lleg + 2, z: 1.06, x: 1500, y: 860, curva: "viaje" }, { t: d + 6, z: 1.24, x: 1496, y: 830, curva: "lineal" }]);
  const ab = brinca(f, lleg), q = f >= hit && f < sal, bote = Math.max(1, (sal - hit) / Math.max(1, Math.round((sal - hit) / 13))), u = q ? ((f - hit) % bote) / bote : 0, salto = q ? 105 * Math.sin(Math.PI * u) : 0; // rebota sobre la hoja: cae, la hunde y vuelve a subir
  const golpe = f < hit ? 0 : q ? 4.2 * Math.exp(-u * 4) * Math.cos(u * 9) : sacude(f, sal, 6, 13, 10);
  return <Lienzo>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16247C" /><stop offset=".45" stopColor="#3A6BE0" /><stop offset=".72" stopColor="#7FD0F0" /></linearGradient></defs><rect data-fondo={1} width={1080} height={1920} fill={`url(#${id})`} /><Trama caja={[-10, 0, 1100, 1300]} color="#16247C" op={0.75} g={{ ang: 90, desde: 1050, hasta: 200, max: 0.9 }} />
    <Capa cam={cam} p={0.35} fondo>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${i * 330 - 40 + f * 0.5} ${640 + ((i * 97) % 260)}) scale(${0.9 + (i % 2) * 0.4})`} d="M-120 22Q-128 -6 -84 -8Q-74 -44 -30 -36Q6 -66 44 -34Q92 -34 90 -4Q132 0 122 22Z" fill="#DDF1FF" opacity={0.7} />)}
      <path d={superficie(1160, 40, 700, 2, 2300, -700, 2300).area} fill="#2A8F9A" /><path d={superficie(1240, 30, 520, 0.4, 2300, -700, 2300).area} fill="#17746E" /><Trama caja={[-500, 1230, 2500, 1100]} color="#0C4A58" g={{ ang: 90, desde: 1260, hasta: 1640, max: 1 }} /></Capa>
    <Capa cam={cam}>
      <g transform={`translate(1500 ${880 + vive(f, 6, 80)})`}><Nina f={f} abre={ab} verde={va(f, lleg, 7)} mira={[mezcla(-1, -0.75, ab), mezcla(0.6, 0.1, ab)]} /></g>
      <path d={tallo([[-120, 1720], [40, 1500], [120, 1380], [210, 1290]], 60, 34)} fill="#0C6B57" />
      <g transform={`translate(150 1350) rotate(${58 + vive(f, 1.6, 70) + golpe})`}><Hoja L={900} A={290} curva={-70} onda={f / 26} paso={14} nervios={8} canto={20} /></g>
      <g transform={`translate(40 1500) rotate(${8 + vive(f, 2, 90)})`}><Hoja L={520} A={150} curva={-50} tono={VERDE2} onda={f / 20} /></g>
      <Mariquita f={f} x={640} y={1010} rot={-30} s={1.05} mira={q ? -2 : 1} />
      {f < hit ? <Luz f={f} de={[-60, 330]} a={H0} k={va(f, t1, hit - t1, CURVA.lineal)} color={VLUZ} ancho={22} amp={28} largo={330} onda={95} />
        : f < sal ? <g transform={`translate(${H0[0]} ${H0[1] - salto})`}><ellipse cy={salto + 8} rx={34 - salto * 0.12} ry={9} fill="#04343A" opacity={0.4} /><circle r={52} fill={VLUZ} opacity={0.3} /><circle r={31} fill="#053F2B" /><circle r={27} fill={VLUZ} /><circle r={13} fill="#fff" /></g>
          : f < lleg + 2 ? <Arco f={f} de={H0} c={[850, 210]} a={OJ} k={va(f, sal, lleg - sal, CURVA.lineal)} /> : null}
      <Chispa f={f} t0={hit} x={H0[0]} y={H0[1]} color={VLUZ} r={170} /><Chispa f={f} t0={sal} x={H0[0]} y={H0[1]} color="#E9FFC8" r={230} n={12} />
      {f >= lleg && <><Halo x={1500} y={880} r={620} color="#8CFF7A" op={0.13 * va(f, lleg, 6)} />{[0, 1, 2].map((j) => { const k = ((f - lleg) / 34 + j / 3) % 1; return <circle key={j} cx={1500} cy={880} r={330 + k * 330} fill="none" stroke={VLUZ} strokeWidth={9 * (1 - k)} opacity={0.75 * (1 - k)} />; })}<Chispa f={f} t0={lleg} x={1500} y={880} color={VLUZ} r={420} n={16} /></>}
    </Capa><SombraTitulo color="#101B62" />
    <Etiqueta f={f} t0={hit + 2} t1={sal - 1} texto="CASI NO LA ATRAPA" x={440} y={1230} a={aPantalla(cam, H0[0], H0[1])} />
    <Etiqueta f={f} t0={lleg + 4} texto="LUZ VERDE" x={150} y={1290} a={aPantalla(cam, 1402, 890)} />
  </Lienzo>;
};

/* ═════════ la hoja envejece ═════════ */
const AMAR: Tono = { base: "#FFC62E", sombra: "#F09A1C", hondo: "#B4561A", luz: "#FFE98A", nervio: "#FFF2B8" };
const HL = 700, HA = 262, HC = -40, HP = 24;
const CELDAS = (() => { const o: { x: number; y: number; t: number; der: boolean }[] = []; let j = 0; for (let y = -HL - 10; y < 14; y += HP * 0.866, j++) for (let x = -HA - 60; x < HA + 20; x += HP) { const xx = x + (j % 2 ? HP / 2 : 0), t = lim(-y / HL, 0.02, 0.98), cx = HC * t * t, u = Math.abs(xx - cx) / (HA * perfil(t) + 1); o.push({ x: xx, y, der: xx > cx, t: lim(1 - Math.max(u, Math.abs(t - 0.45) * 1.5) + 0.12 * Math.sin(o.length * 7.3)) }); } return o; })();
export const Vieja: React.FC<E> = ({ f, d, a }) => {
  const id = useId("vi"), ini = a.des - 10, fin = a.amarillo + 2, D = fin - ini, k = va(f, ini, D, CURVA.viaje), { izq, der } = bordeHoja(HL, HA, HC, 0.4), borde = suave([...izq, ...der.slice(0, -1).reverse()], true, 0.95);
  const cam = camaraEn(f, [{ t: 0, z: 1.75, x: 500, y: 800 }, { t: a.envejece + 8, z: 0.98, x: 540, y: 915, curva: "camara" }, { t: Math.max(ini, a.envejece + 10), z: 1, x: 540, y: 905, curva: "lineal" }, { t: a.siempre, z: 1.12, x: 545, y: 890, curva: "viaje" }, { t: d + 4, z: 1.16, x: 548, y: 885, curva: "lineal" }]);
  return <Lienzo><Foco f={f} cy={880} centro={mezclaColor("#123A48", "#4A2C1C", k)} />
    <Capa cam={cam}><Halo x={540} y={880} r={620} color={mezclaColor("#1FB36B", "#FFB02E", k)} op={0.32} />
      <g transform={`translate(570 1200) rotate(${-10 + vive(f, 2.4, 100) + 5 * va(f, ini, 60, CURVA.viaje)})`}><path d={tallo([[0, -26], [6, 60], [32, 128]], 26, 17)} fill={mezclaColor("#0F8A5C", "#C9731C", k)} />
        <Hoja L={HL} A={HA} curva={HC} tono={{ ...AMAR, hondo: mezclaColor("#07503F", AMAR.hondo, k) }} onda={0.4} paso={13} nervios={8} canto={16} />
        <defs><clipPath id={id}>{k <= 0 ? <path d={borde} /> : <path d={CELDAS.map((c) => { const r = HP * 0.66 * Math.sqrt(1 - va(f, ini + c.t * D * 0.62, D * 0.38, CURVA.viaje)); return r < 0.6 ? "" : `M${(c.x - r).toFixed(1)} ${c.y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`; }).join("") || "M0 0h.1"} />}</clipPath></defs>
        {k < 1 && <g clipPath={`url(#${id})`}><Hoja L={HL} A={HA} curva={HC} tono={VERDE} onda={0.4} paso={13} nervios={8} canto={0} /></g>}
        {k > 0 && k < 1 && Array.from({ length: 34 }, (_, i) => { const u = va(f, ini + (i * D) / 40, 30, CURVA.lineal); if (u <= 0 || u >= 1) return null; const t = 0.12 + ((i * 0.37) % 0.76), s = i % 2 ? 1 : -1, x = s * HA * perfil(t) * (0.5 + ((i * 0.23) % 0.45)); return <circle key={i} cx={x + s * u * 170} cy={-HL * t - u * 90 + u * u * 160} r={13 * (1 - u)} fill="#4BE07A" />; })}
      </g></Capa><SombraTitulo color={C.foco} op={0.5} />
    {/* vistazo al pasado: el amarillo ya estaba debajo del verde */}
    <Lupa x={760} y={760} r={190 * crece(f, a.siempre - 3)}><rect x={560} y={560} width={400} height={400} fill="#0B5A44" />{Array.from({ length: 10 }, (_, j) => Array.from({ length: 10 }, (_, i) => { const x = 566 + i * 44 + (j % 2) * 22, y = 566 + j * 40, s = (i * 5 + j * 3) % 7; return <g key={`${i}-${j}`}><circle cx={x} cy={y} r={17} fill="#FFC62E" /><circle cx={x - 3} cy={y - 4} r={3.5} fill="#FFF2B8" /><circle cx={x + vive(f, 2, 40, s)} cy={y} r={23 * (mezcla(1, 0.2, va(f, a.siempre + 7 + (i + j) * 0.6, 9)) + 0.05 * Math.sin(f / 5 + i + j))} fill={s % 2 ? "#1DA863" : "#26BE6C"} opacity={0.88} /></g>; }))}</Lupa>
    <Etiqueta f={f} t0={a.siempre + 1} texto="ANTES: YA ESTABA" x={500} y={1010} color={C.amarillo} a={[760, 850]} />
    <Contador f={f} t0={ini} t1={fin} desde={100} hasta={0} x={330} y={1395} rotulo={["CLOROFILA"]} formato={(n) => (n > 66 ? "MUCHA" : n > 8 ? "POCA " : "CASI 0")} unidades={12} pasoU={22} ancho={560} cuerpo={38} color={mezclaColor("#7FE36C", "#FFC93C", k)} Unidad={({ i }) => <rect x={-8} y={-14} width={16} height={32} rx={4} fill={i < 12 * (1 - k) + (k >= 1 ? 0 : 0.5) ? "#7FE36C" : "#2B3348"} />} />
    <Etiqueta f={f} t0={a.amarillo + 2} t1={a.siempre - 6} texto="CAROTENOS" x={600} y={1235} color={C.amarillo} a={aPantalla(cam, 600, 1010)} />
  </Lienzo>;
};
