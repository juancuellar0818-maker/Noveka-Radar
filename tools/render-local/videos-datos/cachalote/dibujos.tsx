// Ilustraciones de ESTE video (cachalote, Physeter macrocephalus). Dibujadas desde cero en SVG; no se reutilizan en otro.
import React from "react";
import { C, Trama, Vol, azar, lim, mancha, mezcla, mezclaColor, suave, tallo, useId, va, vive } from "@kit/base";
export type P2 = [number, number];
const n1 = (x: number) => x.toFixed(1);

/* ── el cachalote en vertical: cabeza arriba, 1000 de largo sin la cola, centro 0,0; el vientre mira a la derecha ── */
const PERFIL: P2[] = [[-66, -492], [-14, -506], [48, -501], [84, -478], [97, -430], [96, -335], [90, -245], [97, -185], [115, -100], [122, 0], [106, 118], [76, 232], [47, 332], [28, 408], [21, 462], [-19, 462], [-27, 408], [-47, 330], [-66, 258], [-96, 196], [-90, 158], [-108, 60], [-118, -60], [-114, -200], [-109, -330], [-100, -436]];
const CUERPO = suave(PERFIL, true, 0.95);
const ESPALDA = suave([[-46, -494], [0, -504], [46, -494], [72, -440], [80, -330], [84, -230], [104, -110], [112, 10], [96, 130], [68, 240], [42, 336], [25, 410], [20, 462], [-20, 462], [-25, 410], [-42, 336], [-68, 240], [-96, 130], [-112, 10], [-104, -110], [-84, -230], [-80, -330], [-72, -440]], true, 0.95);
const COLA = "M-20 440C-34 486 -96 494 -196 548C-150 566 -78 556 -34 540Q-10 530 0 518Q10 530 34 540C78 556 150 566 196 548C96 494 34 486 20 440Z";
const QUIJADA = suave([[84, -214], [98, -252], [104, -330], [106, -404], [113, -428], [123, -420], [126, -372], [124, -290], [118, -226], [106, -186], [90, -190]], true, 0.95);
const ALETA = "M-24 -18C-6 -30 24 -26 32 2C46 54 40 104 14 138C-10 142 -26 122 -28 88C-30 50 -38 12 -24 -18Z";
/* arrugas de la piel (detrás de la cabeza es corrugada) y cicatrices de calamar en la cabeza */
const ARRUGAS = (() => { const r = azar(9), o: string[] = []; for (let i = 0; i < 30; i++) { const x = -96 + (i % 6) * 36 + r() * 16, y = -140 + Math.floor(i / 6) * 98 + r() * 50, L = 46 + r() * 50, k = 1 - Math.max(0, y) / 520; const p: P2[] = []; for (let j = 0; j < 5; j++) p.push([(x + Math.sin(j * 1.9 + i) * 5) * k, y + (L * j) / 4]); o.push(suave(p, false)); } return o; })();
const CICATRICES = ["M-70 -452Q-40 -430 -34 -396", "M-14 -470Q2 -440 4 -404", "M-84 -380Q-62 -366 -52 -334", "M22 -452Q36 -436 40 -410", "M-20 -352Q-6 -330 -4 -306"];
export const ORIFICIO: P2 = [-46, -497]; // el orificio nasal queda en la punta de la cabeza
export const OJO: P2 = [58, -186];
type PC = { f: number; luz?: number; agua?: string; ojo?: number; mira?: P2; susto?: number; vista?: "lado" | "espalda"; colea?: number; dentro?: React.ReactNode; velo?: number; fase?: number };
export const Cachalote: React.FC<PC> = ({ f, luz = 1, agua = "#1467A8", ojo = 0, mira = [0, 0], susto = 0, vista = "lado", colea = 0, dentro, velo = 0, fase = 0 }) => {
  const id = useId("ca"), c = (x: string) => mezclaColor(agua, x, luz), base = c("#6C7DB4"), som = c("#38437F"), canto = c("#20265A"), claro = c("#A9BCEB"), lado = vista === "lado", d = lado ? CUERPO : ESPALDA;
  const giro = vive(f, 2.2, 110, fase) + colea;
  return <g>
    <g transform={`translate(0 440) rotate(${giro}) skewX(${lado ? -9 : 0}) scale(${lado ? 0.86 : 1.02} ${lado ? 0.9 : 1}) translate(0 -440)`}>
      <path d={COLA} transform="translate(5 13)" fill={canto} /><path d={COLA} fill={base} /><path d="M0 518Q-14 490 -8 456M-22 478Q-70 506 -150 540M22 478Q70 506 150 540" stroke={som} strokeWidth={6} strokeLinecap="round" fill="none" /><path d="M-30 480Q-90 500 -178 543" stroke={claro} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} /></g>
    {!lado && [-1, 1].map((s) => <g key={s} transform={`translate(${s * 98} -150) scale(${s} 1) rotate(${-24 + vive(f, 2, 90, fase)})`}><path d={ALETA} fill={som} stroke={canto} strokeWidth={4} /></g>)}
    <Vol d={d} caja={[-126, -510, 256, 980]} base={base} sombra={som} canto={canto} cantoDx={7} cantoDy={5} ang={8} desde={0.5} hasta={1.08} paso={11}>
      {lado && <><path d={suave([[118, -150], [84, -70], [72, 30], [70, 130], [54, 230], [140, 240], [160, 0]])} fill={c("#8E9DCF")} opacity={0.75} /><path d={suave([[86, 60], [98, 90], [92, 140], [74, 150], [70, 100]])} fill={c("#E8EEFF")} opacity={0.75} /></>}
      {ARRUGAS.map((p, i) => <path key={i} d={p} stroke={i % 3 ? som : claro} strokeWidth={i % 3 ? 5 : 3.5} strokeLinecap="round" fill="none" opacity={i % 3 ? 0.55 : 0.4} />)}
      {CICATRICES.map((p, i) => <path key={i} d={p} stroke={claro} strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.75} />)}
      {[[-60, -300, 9], [-30, -270, 7], [10, -372, 8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={claro} strokeWidth={3} strokeDasharray="4 4" opacity={0.7} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => { const y = -520 + ((i * 190 + f * 1.3 + fase * 60) % 1100), a = vive(f, 12, 60, i); return <path key={"k" + i} d={suave([[-140, y + a], [-80, y - 26 - a], [-20, y + 10 + a], [40, y - 22], [130, y + 16 - a]], false)} stroke={c("#DDF4FF")} strokeWidth={8} fill="none" opacity={0.15 * lim(1 - (y + 300) / 900, 0.25, 1)} />; })}
      <path d={lado ? "M-108 -330Q-116 -190 -112 -60Q-104 60 -88 150" : "M-78 -330Q-100 -110 -106 10"} stroke={claro} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.6} />
      {velo > 0 && <path d={d} fill="#1B2A86" opacity={velo} />}{dentro}
    </Vol>
    {lado && <><path d="M92 -432Q88 -330 84 -216" stroke={canto} strokeWidth={9} strokeLinecap="round" fill="none" /><g transform={`rotate(${susto * 7} 92 -200)`}><path d={QUIJADA} transform="translate(4 5)" fill={canto} /><path d={QUIJADA} fill={c("#8E9DCF")} /><path d="M100 -250Q106 -330 109 -410" stroke={c("#F3F6FF")} strokeWidth={6} strokeLinecap="round" fill="none" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${103 + i * 0.8} ${-268 - i * 25}l-11 -4l11 -7Z`} fill={c("#FFFFFF")} />)}</g>
      <g transform={`translate(66 -128) rotate(${-8 + vive(f, 1.4, 100, fase)})`}><path d={ALETA} transform="translate(5 7)" fill={canto} /><path d={ALETA} fill={base} /><path d="M-6 10Q-4 60 4 108M12 8Q18 56 16 100" stroke={som} strokeWidth={5} strokeLinecap="round" fill="none" /></g>
      <ellipse cx={ORIFICIO[0]} cy={ORIFICIO[1] + 3} rx={13} ry={5} transform={`rotate(-14 ${ORIFICIO[0]} ${ORIFICIO[1]})`} fill={canto} />
      <g transform={`translate(${OJO[0]} ${OJO[1]}) scale(${1 + susto * 0.35})`}><ellipse rx={23} ry={20} fill={som} />
        {ojo > 0.04 && <g><defs><clipPath id={id}><ellipse rx={17} ry={15 * ojo} /></clipPath></defs><g clipPath={`url(#${id})`}><circle r={18} fill={c("#FFF6E6")} /><circle cx={mira[0] * 6} cy={mira[1] * 6} r={mezcla(10.5, 7, susto)} fill="#141433" /><circle cx={mira[0] * 6 - 3} cy={mira[1] * 6 - 4} r={3.4} fill="#fff" /></g></g>}
        {ojo <= 0.5 && <path d={`M-18 ${-1 + 2 * ojo}Q0 ${15 - 4 * ojo} 18 ${-1 + 2 * ojo}`} stroke={canto} strokeWidth={5.5} strokeLinecap="round" fill="none" opacity={1 - ojo} />}<path d="M-20 -13Q0 -25 20 -12" stroke={claro} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} /></g></>}
  </g>;
};

/* ── por dentro: aceite (espermaceti), cráneo, cerebro y pulmones, en las coordenadas del cuerpo ── */
const TANQUE = suave([[-78, -446], [-46, -474], [-4, -474], [22, -440], [26, -370], [14, -300], [-22, -268], [-62, -282], [-82, -340], [-88, -400]]);
export const Aceite: React.FC<{ f: number; k: number; op?: number }> = ({ f, k, op = 1 }) => {
  const id = useId("ac"), y = mezcla(-262, -480, k), ola = suave(Array.from({ length: 9 }, (_, i): P2 => [-100 + i * 18, y + Math.sin(i * 0.9 + f / 5) * 5 * (1 - 0.5 * k)]), false);
  return <g opacity={op}><defs><clipPath id={id}><path d={TANQUE} /></clipPath></defs>
    <path d={TANQUE} fill="#5A3A1E" stroke="#FFE9B0" strokeWidth={7} />
    <g clipPath={`url(#${id})`}><path d={`${ola}L60 -240L-110 -240Z`} fill="#FFC22E" /><Trama caja={[-92, -480, 124, 220]} color="#E8841C" op={k} paso={9} g={{ ang: 60, desde: -330, hasta: -190, max: 0.9 }} />
      {Array.from({ length: 9 }, (_, i) => { const q = ((f * 0.9 + i * 13) % 60) / 60; return <circle key={i} cx={-72 + ((i * 37) % 86) + vive(f, 3, 24, i)} cy={-270 - 200 * q * k} r={4 + (i % 3) * 2.5} fill="#FFE98A" opacity={k * Math.sin(Math.PI * q)} />; })}<path d="M-72 -420Q-66 -452 -40 -458" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.75 * k} /></g>
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={suave([[40, -446 + i * 40], [74, -440 + i * 40], [74, -412 + i * 40], [38, -416 + i * 40]])} fill="#F5D9A0" stroke="#B9803E" strokeWidth={4} opacity={0.35 + 0.65 * k} />)}</g>;
};
export const Pulmones: React.FC<{ f: number; k: number }> = ({ f, k }) => { const s = mezcla(0.62, 1.12, k) + vive(f, 0.02, 22); return <g transform={`translate(-22 -28) scale(${s})`}>
  {[-1, 1].map((q) => <g key={q} transform={`translate(${q * 36} 0) scale(${q} 1)`}><path d={suave([[-22, -84], [4, -104], [26, -70], [34, 0], [30, 74], [8, 104], [-20, 84], [-26, 0]])} fill="#FF7F9A" stroke="#FFE1E8" strokeWidth={6} /><path d="M-18 -60Q6 -40 14 0M-20 -10Q0 10 12 52M-18 34Q-6 50 0 80" stroke="#C93F6B" strokeWidth={5} strokeLinecap="round" fill="none" /></g>)}
  <path d="M0 -200V-96M0 -110Q-6 -80 -20 -66M0 -110Q6 -80 20 -66" stroke="#FFE1E8" strokeWidth={10} strokeLinecap="round" fill="none" /></g>; };
export const Cerebro: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => { const d = mancha(62, 50, 12, 0.07, 4, f / 14); return <g transform={`scale(${s})`}><path d={d} transform="translate(3 9)" fill="#7A1F4E" /><path d={d} fill="#FF9BB0" /><path d="M0 -48Q-10 -20 4 0T-2 46M-44 -18Q-24 -34 -16 -14T-34 14M-46 16Q-28 40 -12 20M18 -34Q40 -32 34 -10T16 10M22 28Q42 26 48 4" stroke="#C93F6B" strokeWidth={6} strokeLinecap="round" fill="none" /><path d="M-36 -32Q-24 -42 -12 -42" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} /></g>; };
export const Craneo: React.FC = () => <path d={suave([[-92, -262], [-40, -270], [30, -262], [88, -300], [96, -240], [60, -208], [10, -172], [-50, -160], [-94, -196]])} fill="#F6EAD2" stroke="#B79E7A" strokeWidth={5} />;

/* ── burbujas ── */
export const Burbuja: React.FC<{ r: number; op?: number }> = ({ r, op = 1 }) => <g opacity={op}><circle r={r} fill="#BFF3FF" opacity={0.28} /><circle r={r} fill="none" stroke="#F2FDFF" strokeWidth={Math.max(3, r * 0.11)} /><path d={`M${-r * 0.62} ${-r * 0.1}A${r * 0.63} ${r * 0.63} 0 0 1 ${-r * 0.08} ${-r * 0.62}`} stroke="#fff" strokeWidth={Math.max(3, r * 0.15)} strokeLinecap="round" fill="none" /><circle cx={r * 0.4} cy={r * 0.42} r={r * 0.09} fill="#fff" /></g>;
/** Una exhalación desde el orificio: burbuja grande que se aplana al subir y un rosario detrás. f = cuadros desde que sale. */
export const Soplo: React.FC<{ f: number; s?: number; dura?: number; alto?: number }> = ({ f, s = 1, dura = 44, alto = 460 }) => { if (f < 0 || f > dura + 14) return null; const q = f / dura; return <g transform={`scale(${s})`}>
  {Array.from({ length: 10 }, (_, i) => { const t = q - i * 0.035; return t <= 0 || t > 1.05 ? null : <g key={i} transform={`translate(${n1(Math.sin(i * 2.2 + f / 7) * (8 + i * 3 + 26 * t))} ${n1(-alto * Math.pow(t, 0.8))})`}><Burbuja r={(i ? 7 + ((i * 5) % 11) : 26) * (0.6 + 0.9 * t)} op={lim((1.05 - t) * 5)} /></g>; })}
  </g>; };

/* ── mar: degradado, rayos que bajan, trama y plancton ── */
export const Mar: React.FC<{ f: number; c: [string, string, string]; t: string; rayos?: string; claro?: number; y0?: number }> = ({ f, c, t, rayos = "#FFFFFF", claro = 0.42, y0 = -60 }) => { const id = useId("mr"); return <g data-fondo={1}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2="1800"><stop offset="0" stopColor={c[0]} /><stop offset=".45" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient><linearGradient id={id + "r"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={rayos} stopOpacity={claro} /><stop offset="1" stopColor={rayos} stopOpacity="0" /></linearGradient></defs>
  <rect x={-500} y={-500} width={2100} height={3000} fill={`url(#${id})`} /><Trama caja={[-60, 700, 1200, 1260]} color={t} op={0.65} paso={14} g={{ ang: 90, desde: 900, hasta: 2000, max: 0.95 }} />
  {[0, 1, 2, 3, 4, 5].map((i) => { const a = -520 + i * 26 + vive(f, 22, 150, i), w = 60 + ((i * 41) % 70); return <path key={i} d={`M${540 + (i - 2.5) * 90 - w / 2} -260L${540 + (i - 2.5) * 90 + w / 2} -260L${540 + (i - 2.5) * 330 + w * 1.9 + a * 0.12} 1500L${540 + (i - 2.5) * 330 - w * 1.9 + a * 0.12} 1500Z`} fill={`url(#${id}r)`} opacity={0.5 + 0.35 * Math.sin(f / 26 + i * 1.7)} />; })}
  {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={((i * 397) % 1240) - 80 + vive(f, 14, 110, i)} cy={(((i * 611) % 1900) - f * (0.5 + (i % 4) * 0.3) + 5700) % 1900} r={2.4 + (i % 4) * 1.6} fill={i % 4 ? "#fff" : "#FFE9A8"} opacity={0.26 + 0.14 * Math.sin(f / 13 + i)} />)}</g>; };

/* ── buzo de lado, nadando a la derecha: 200 de largo ── */
export const Buzo: React.FC<{ f: number }> = ({ f }) => { const p = Math.sin(f / 5) * 9; return <g>
  {[-1, 1].map((s) => <g key={s} transform={`rotate(${p * s} -20 4)`}><path d={tallo([[-18, 4], [-58, 8], [-92, 6]], 21, 13)} fill={s > 0 ? "#2A2F6E" : "#1B1F50"} /><path d="M-88 0L-138 -10L-140 14L-88 12Z" fill={C.lima} /></g>)}
  <path d={suave([[-26, -11], [14, -17], [46, -12], [50, 4], [40, 15], [0, 17], [-26, 14]])} fill="#2A2F6E" /><rect x={-20} y={-35} width={56} height={19} rx={9} fill="#FFC93C" stroke="#7A3A1E" strokeWidth={3} />
  <path d={tallo([[36, 6], [62, 20], [88, 12]], 12, 9)} fill="#3A42A0" /><circle cx={66} cy={-8} r={17} fill="#2A2F6E" /><rect x={68} y={-17} width={17} height={16} rx={5} fill="#8FF3FF" stroke="#10142E" strokeWidth={4} />
  {[0, 1, 2].map((i) => { const q = ((((f + i * 12) % 36) + 36) % 36) / 36; return <circle key={i} cx={76 - 20 * q + i * 6} cy={-24 - q * 90} r={(4 + i * 2) * (0.6 + q)} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - q} />; })}</g>; };

/* ── bus parado de punta: el frente arriba, 860 de largo, 206 de ancho, ruedas a la derecha ── */
export const Bus: React.FC<{ f: number }> = ({ f }) => { const L = 430; return <g>
  {[-250, 250].map((y) => <g key={y} transform={`translate(104 ${y})`}><circle r={49} fill="#15183A" /><circle r={27} fill="#C9D3FF" /><circle r={11} fill="#5A6296" /></g>)}
  <Vol d={suave([[-96, -L + 26], [-70, -L], [60, -L], [98, -L + 40], [103, -200], [103, 200], [100, L - 18], [70, L], [-80, L], [-100, L - 22], [-103, 200], [-103, -200]], true, 0.55)} caja={[-106, -L, 212, 2 * L]} base="#FF7A2F" sombra="#D63C1E" canto="#7A1C2C" cantoDx={8} cantoDy={7} ang={10} desde={0.5} hasta={1.05} paso={11}>
    <rect x={34} y={-L} width={20} height={2 * L} fill="#FFE9C8" /><rect x={62} y={-L} width={9} height={2 * L} fill="#FFC93C" /></Vol>
  <path d={`M-84 ${-L + 20}L-20 ${-L + 8}L-20 ${-L + 78}L-84 ${-L + 92}Z`} fill="#9EE9FF" stroke="#4A1530" strokeWidth={5} />
  {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(-52 ${-L + 165 + i * 112})`}><rect x={-32} y={-44} width={66} height={88} rx={10} fill="#9EE9FF" stroke="#4A1530" strokeWidth={5} /><path d={`M-20 ${20 + vive(f, 5, 50, i)}L16 -26`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.75} /></g>)}
  <rect x={-6} y={-L + 96} width={92} height={70} rx={8} fill="#7FD3F0" stroke="#4A1530" strokeWidth={5} /><path d={`M40 ${-L + 96}v70`} stroke="#4A1530" strokeWidth={5} /><circle cx={64} cy={-L + 12} r={13} fill="#FFF3B0" stroke="#7A1C2C" strokeWidth={4} /><rect x={30} y={L - 14} width={44} height={11} rx={5} fill="#FF3B4E" /></g>; };

/* ── lancha de investigación vista a ras de agua: proa a la izquierda, 560 de largo, línea de agua en y=0 ── */
export const Lancha: React.FC<{ f: number }> = ({ f }) => <g>
  <path d="M-60 -78V-168H92L118 -78Z" fill="#FFF7EA" stroke="#33203F" strokeWidth={6} /><path d="M-42 -150H18V-104H-42ZM34 -150H84L98 -104H34Z" fill="#6FD0FF" /><path d="M-84 -168H110" stroke="#EF3A23" strokeWidth={15} strokeLinecap="round" /><path d="M20 -170V-226" stroke="#33203F" strokeWidth={6} /><path d={`M20 -224Q46 ${-232 + vive(f, 6, 18)} 74 -218V-190Q46 ${-204 + vive(f, 6, 18)} 20 -196Z`} fill="#FFC93C" />
  <g transform="translate(-140 -78)"><path d="M-18 0V-46Q0 -64 18 -46V0Z" fill="#1FB36B" /><circle cy={-66} r={18} fill="#E9A877" /><path d="M-22 -72Q0 -98 22 -72Z" fill="#33203F" /><path d={`M10 -40L-34 ${-30 + vive(f, 3, 20)}`} stroke="#E9A877" strokeWidth={10} strokeLinecap="round" /></g>
  <Vol d="M-292 -92Q-90 -66 262 -76L250 18Q200 62 40 66Q-150 66 -210 22Q-262 -30 -292 -92Z" caja={[-296, -96, 562, 166]} base="#F4F7FF" sombra="#9FB0DA" canto="#33203F" cantoDy={7} ang={80} desde={0.35} hasta={1} paso={11}><path d="M-300 6Q0 24 300 4V90H-300Z" fill="#C4283A" /><path d="M-300 0Q0 18 300 -2" stroke="#33203F" strokeWidth={7} fill="none" /></Vol></g>;

/* ── señales ── */
export const Flecha: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = "#FFC93C" }) => <g transform={`scale(${s})`}><path d="M0 -58L44 -8H19V52H-19V-8H-44Z" transform="translate(4 9)" fill="#141A48" opacity={0.6} /><path d="M0 -58L44 -8H19V52H-19V-8H-44Z" fill={c} stroke="#fff" strokeWidth={5} strokeLinejoin="round" /></g>;
export const Zeta: React.FC<{ s: number; op: number }> = ({ s, op }) => <g transform={`scale(${s})`} opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M-22 -24H22L-22 24H22" stroke="#141A48" strokeWidth={22} opacity={0.5} transform="translate(2 5)" /><path d="M-22 -24H22L-22 24H22" stroke="#FFF3B0" strokeWidth={14} /></g>;
export const Zetas: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{[0, 1, 2].map((i) => { const q = (((f - i * 24) % 72) + 72) % 72 / 72; return f < i * 24 ? null : <g key={i} transform={`translate(${n1(26 + 90 * q + Math.sin(q * 7) * 16)} ${n1(-150 * q)}) rotate(${-14 + 26 * q})`}><Zeta s={0.45 + 0.75 * q} op={Math.sin(Math.PI * q)} /></g>; })}</g>;
export const Onda: React.FC<{ f: number; t0: number; x: number; y: number; c?: string; r?: number }> = ({ f, t0, x, y, c = "#fff", r = 150 }) => { const k = va(f, t0, 18); return f < t0 || k >= 1 ? null : <g transform={`translate(${x} ${y})`} data-qa="deco"><circle r={r * k} fill="none" stroke={c} strokeWidth={12 * (1 - k)} />{Array.from({ length: 10 }, (_, i) => { const a = i * 0.628 + 0.3, q = r * (0.45 + 0.9 * k); return <path key={i} d={`M${n1(Math.cos(a) * q * 0.72)} ${n1(Math.sin(a) * q * 0.72)}L${n1(Math.cos(a) * q)} ${n1(Math.sin(a) * q)}`} stroke={i % 2 ? "#fff" : c} strokeWidth={9 * (1 - k)} strokeLinecap="round" />; })}</g>; };
