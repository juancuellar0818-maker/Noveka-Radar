// Ilustraciones de ESTE video (gato). Dibujadas desde cero en SVG; no se reutilizan en otro.
import React from "react";
import { C, CURVA, Halo, Trama, Vol, azar, brinca, lim, mancha, mezcla, mezclaColor, suave, tallo, useId, va, vive } from "@kit/base";
export type P2 = [number, number];

/* ── la gata: cabeza de frente, 520 de ancho, centrada en 0,0 ── */
const CARA = suave([[0, -188], [104, -190], [196, -138], [250, -30], [262, 62], [196, 152], [96, 204], [0, 214], [-96, 204], [-196, 152], [-262, 62], [-250, -30], [-196, -138], [-104, -190]]);
const OREJA = "M-232 -84Q-268 -262 -226 -366Q-214 -388 -190 -372Q-104 -312 -62 -188Z", OREJA2 = "M-206 -130Q-226 -254 -204 -318Q-142 -266 -104 -196Z";
const OJO = "M-76 14Q-54 -54 6 -60Q58 -58 76 -10Q52 54 -8 58Q-56 54 -76 14Z";
const BIG: [number, number, number, number][] = [[-70, 84, -330, 28], [-76, 104, -350, 112], [-68, 122, -316, 196]];
export const pupila = (w: number, h: number, k: number) => { const y = h * mezcla(0.35, 1, lim(k)); return `M0 ${-h}C${1.333 * w} ${-y} ${1.333 * w} ${y} 0 ${h}C${-1.333 * w} ${y} ${-1.333 * w} ${-y} 0 ${-h}Z`; };
type G = { f: number; luz?: number; pup?: number; brillo?: number; parpa?: number; mira?: P2; orejas?: P2; tiembla?: number; noche?: string };
export const Cabeza: React.FC<G> = ({ f, luz = 1, pup = 0.5, brillo = 0, parpa = 1, mira = [0, 0], orejas = [0, 0], tiembla = 0, noche = "#0C1238" }) => {
  const id = useId("ga"), c = (x: string) => mezclaColor(noche, x, luz), pelo = c("#8390BE"), so = c("#4E588F"), ca = c("#2A3064"), claro = c("#F3F1FF"), raya = c("#454E86"), rosa = c("#FF93A6");
  return <g>
    {[0, 1].map((s) => <g key={s} transform={`scale(${s ? -1 : 1} 1) rotate(${(s ? -1 : 1) * orejas[s] + vive(f, 1.2, 71, s)} -150 -150)`}><Vol d={OREJA} caja={[-280, -400, 230, 330]} base={pelo} sombra={so} canto={ca} cantoDx={3} cantoDy={9} ang={70} desde={0.5} paso={11} /><path d={OREJA2} fill={c("#FFB3BE")} /><path d="M-206 -130Q-226 -254 -204 -318Q-178 -240 -150 -170Z" fill={c("#D96F8A")} opacity={0.55} /><path d="M-150 -168Q-168 -218 -176 -250M-132 -172Q-140 -208 -152 -232" stroke={claro} strokeWidth={9} strokeLinecap="round" fill="none" /></g>)}
    <Vol d={CARA} caja={[-268, -196, 536, 416]} base={pelo} sombra={so} canto={ca} cantoDx={4} cantoDy={14} ang={48} desde={0.5} paso={11}>
      <path d="M0 -60Q34 0 60 40Q150 70 124 158Q70 226 0 226Q-70 226 -124 158Q-150 70 -60 40Q-34 0 0 -60Z" fill={claro} /><Trama caja={[-150, 40, 300, 190]} color={c("#B9BCE4")} paso={11} g={{ ang: 60, desde: 90, hasta: 260, max: 0.7 }} />
      {["M0 -196L0 -108", "M-48 -194Q-46 -150 -34 -116", "M48 -194Q46 -150 34 -116", "M-262 20Q-214 26 -190 44", "M262 20Q214 26 190 44", "M-250 84Q-214 82 -184 90", "M250 84Q214 82 184 90"].map((d) => <path key={d} d={d} stroke={raya} strokeWidth={21} strokeLinecap="round" fill="none" />)}
    </Vol>
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 112} -8)`}>
      {brillo > 0 && <Halo x={0} y={0} r={mezcla(80, 230, brillo)} color="#9CFF7A" op={0.75 * brillo} />}
      <g transform={`scale(${s} ${Math.max(0.05, parpa)})`}><path d={OJO} transform="scale(1.13)" fill={c("#1C2150")} /><defs><clipPath id={id + s}><path d={OJO} /></clipPath></defs><path d={OJO} fill={mezclaColor(mezclaColor(noche, "#B7E03C", Math.max(luz, 0.0)), "#C9FF7A", brillo)} />
        <g clipPath={`url(#${id}${s})`}><Trama caja={[-80, -64, 160, 128]} color={mezclaColor(c("#4E9A2E"), "#4FE08A", brillo)} paso={9} g={{ tipo: "radial", cx: 0, cy: 0, desde: 26, hasta: 84, max: 0.95 }} />
          <g transform={`translate(${s * mira[0] * 14} ${mira[1] * 12})`}><path d={pupila(mezcla(9, 45, pup), mezcla(50, 48, pup), pup)} fill={brillo > 0 ? mezclaColor("#0B0D26", "#E6FFC9", brillo) : c("#0B0D26")} />{brillo > 0.3 && <circle r={24 * brillo} fill="#fff" opacity={0.8} />}</g></g>
        <g opacity={Math.max(luz, brillo)}><circle cx={-24 * s} cy={-26} r={12} fill="#fff" /><circle cx={16 * s} cy={26} r={6} fill="#fff" opacity={0.8} /></g></g>
    </g>)}
    <path d="M-28 62Q0 50 28 62Q22 84 0 94Q-22 84 -28 62Z" fill={rosa} /><path d="M-14 66Q-4 61 6 63" stroke={c("#FFD6DD")} strokeWidth={6} strokeLinecap="round" fill="none" /><path d="M0 94L0 116Q-8 142 -46 134M0 116Q8 142 46 134" stroke={c("#3A3F70")} strokeWidth={8} strokeLinecap="round" fill="none" />
    <g fill={c("#A7AAD6")}>{[[-66, 92], [-82, 112], [-60, 118], [66, 92], [82, 112], [60, 118]].map(([x, y]) => <circle key={x + "" + y} cx={x} cy={y} r={5} />)}</g>
    <g stroke={mezclaColor(noche, "#FFFFFF", Math.max(luz, 0.16))} strokeWidth={5} strokeLinecap="round" fill="none">{[-1, 1].map((s) => BIG.map(([x, y, u, v], i) => <path key={s + "" + i} d={`M${-s * x} ${y}Q${-s * (x + u) / 2} ${(y + v) / 2 - 18} ${-s * u} ${v + vive(f, 5, 47, i + s) + tiembla * 14 * Math.sin(f * 1.6 + i)}`} />))}</g>
  </g>;
};
/** Gata sentada de frente. La cabeza va en 0,0 y las patas llegan a y=640. */
export const Gata: React.FC<G & { cola?: number }> = (p) => {
  const { f, luz = 1, noche = "#0C1238", cola = 1 } = p, c = (x: string) => mezclaColor(noche, x, luz), pelo = c("#8390BE"), so = c("#4E588F"), ca = c("#2A3064"), m = 34 * cola;
  const cu = tallo([[170, 600], [330, 610], [410, 520 + vive(f, m * 0.4, 80)], [360 + vive(f, m, 80, 1), 410], [404 + vive(f, m * 1.6, 80, 1.6), 330]], 74, 46);
  return <g>
    <path d={cu} transform="translate(4 12)" fill={ca} /><path d={cu} fill={pelo} /><circle cx={404 + vive(f, m * 1.6, 80, 1.6)} cy={330} r={23} fill={c("#454E86")} />
    <Vol d="M-150 150Q-262 300 -266 520Q-272 632 -190 640L190 640Q272 632 266 520Q262 300 150 150Z" caja={[-280, 140, 560, 510]} base={pelo} sombra={so} canto={ca} cantoDy={12} ang={40} desde={0.5} paso={12}><path d="M-104 170Q-120 340 0 420Q120 340 104 170Z" fill={c("#F3F1FF")} /><path d="M-90 440Q-104 540 -98 650M90 440Q104 540 98 650M0 430L0 650" stroke={ca} strokeWidth={8} fill="none" opacity={0.6} />{[-1, 1].map((s) => [330, 400, 470].map((y) => <path key={s + "" + y} d={`M${s * 270} ${y}Q${s * 226} ${y + 4} ${s * 196} ${y + 24}`} stroke={c("#454E86")} strokeWidth={22} strokeLinecap="round" fill="none" />))}</Vol>
    {[-54, 54].map((x) => <g key={x}><path d={`M${x - 56} 640Q${x - 60} 584 ${x} 582Q${x + 60} 584 ${x + 56} 640Z`} fill={c("#F3F1FF")} /><path d={`M${x - 18} 612V638M${x + 18} 612V638`} stroke={c("#8A8FC4")} strokeWidth={6} strokeLinecap="round" /></g>)}
    <Cabeza {...p} />
  </g>;
};
/** La misma gata solo en líneas, para la oscuridad total. */
export const Lineas: React.FC<{ f: number; k: number; oreja: number; toca: number; oye: number; lima?: string }> = ({ f, k, oreja, toca, oye, lima = C.lima }) => {
  const tr = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - k } as const, az = "#7C93FF";
  return <g fill="none" stroke={az} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
    <g transform={`rotate(${vive(f, 2, 60)} -150 -150)`}><path d={OREJA} {...tr} fill="#111A55" /></g>
    <g transform={`scale(-1 1) rotate(${oreja} -150 -150)`}><path d={OREJA} {...tr} fill="#111A55" stroke={mezclaColor(az, lima, oye)} strokeWidth={8 + 6 * oye} /><path d={OREJA2} {...tr} stroke={mezclaColor(az, lima, oye)} strokeWidth={5} /></g>
    <path d={CARA} {...tr} fill="#111A55" />
    <path d="M0 -190L0 -112M-48 -190Q-46 -150 -34 -116M48 -190Q46 -150 34 -116" {...tr} strokeWidth={6} opacity={0.7} />
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 112} -8) scale(${s} 1)`}><path d={OJO} {...tr} fill="#0A1038" /><path d={pupila(46, 48, 1)} fill="#050820" stroke="#4A5FCC" strokeWidth={5} opacity={k} /></g>)}
    <path d="M-28 62Q0 50 28 62Q22 84 0 94Q-22 84 -28 62ZM0 94L0 116Q-8 142 -46 134M0 116Q8 142 46 134" {...tr} />
    <g stroke={mezclaColor("#B9C6FF", lima, toca)} strokeWidth={6 + 5 * toca}>{[-1, 1].map((s) => BIG.map(([x, y, u, v], i) => <path key={s + "" + i} {...tr} d={`M${-s * x} ${y}Q${-s * (x + u) / 2} ${(y + v) / 2 - 18} ${-s * u * (s < 0 ? 1 : 1)} ${v + vive(f, 5, 47, i) + toca * 12 * Math.sin(f * 1.5 + i)}`} />))}</g>
  </g>;
};

/* ── ojo enorme de frente ── */
export const OjoGigante: React.FC<{ f: number; pup: number; noche: number }> = ({ f, pup, noche }) => {
  const id = useId("og"), al = suave([[-430, 40], [-330, -150], [-150, -268], [60, -286], [260, -206], [430, -30], [330, 150], [150, 258], [-60, 276], [-270, 200]]), R = 262;
  const pel = React.useMemo(() => { const r = azar(9), o: string[] = ["", "", ""]; for (let i = 0; i < 230; i++) { const a = r() * 6.283, d = 1.16 + r() * 1.25, x = Math.cos(a) * 440 * d, y = Math.sin(a) * 300 * d * 1.25, l = 50 + r() * 60; o[i % 3] += `M${x.toFixed(0)} ${y.toFixed(0)}q${(Math.cos(a) * l * 0.4 - 10).toFixed(0)} ${(Math.sin(a) * l * 0.4).toFixed(0)} ${(Math.cos(a) * l).toFixed(0)} ${(Math.sin(a) * l + 14).toFixed(0)}`; } return o; }, []);
  const c = (a: string, b: string) => mezclaColor(a, b, noche);
  return <g>
    {pel.map((d, i) => <path key={i} d={d} stroke={[c("#A5B0DA", "#5A66A8"), c("#6C78B0", "#2C3576"), c("#D5DCF6", "#7F8ACB")][i]} strokeWidth={10 - i * 2} strokeLinecap="round" fill="none" opacity={0.75} />)}
    <path d={al} transform="scale(1.12)" fill={c("#2E3568", "#0E1440")} /><path d={al} fill={c("#F4F1FF", "#A9B4E8")} /><defs><clipPath id={id}><path d={al} /></clipPath></defs>
    <g clipPath={`url(#${id})`}><circle r={R + 48} fill={c("#5E9A1E", "#1F6E4C")} /><circle r={R + 36} fill={c("#C6E23E", "#7FD65A")} /><defs><clipPath id={id + "i"}><circle r={R + 46} /></clipPath></defs>
      <Trama clip={id + "i"} caja={[-310, -310, 620, 620]} color={c("#6FA81F", "#2A9A58")} g={{ tipo: "radial", cx: 0, cy: 0, desde: 170, hasta: 310, max: 1 }} />
      {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.283 + 0.02 * Math.sin(f / 20 + i), r0 = 96 + (i % 3) * 22 + pup * 70, r1 = 226 + (i % 4) * 18; return <path key={i} d={`M${Math.cos(a) * r0} ${Math.sin(a) * r0}L${Math.cos(a + 0.03) * r1} ${Math.sin(a + 0.03) * r1}`} stroke={i % 2 ? c("#F4F7A0", "#CFFFA0") : c("#8DBB25", "#3FAE5E")} strokeWidth={7} strokeLinecap="round" opacity={0.75} />; })}
      <path d={pupila(mezcla(20, 206, pup) + vive(f, 2.5, 34), mezcla(236, 212, pup), pup)} fill={c("#FFC93C", "#5CF2C8")} opacity={0.5} transform="scale(1.06)" /><path d={pupila(mezcla(20, 206, pup) + vive(f, 2.5, 34), mezcla(236, 212, pup), pup)} fill="#080A20" />
      <path d="M-430 40Q-330 -200 60 -300Q330 -250 430 -30L430 -330L-430 -330Z" fill="#0A0F35" opacity={0.28} transform="translate(0 34)" /></g>
    <ellipse cx={-116} cy={-120} rx={52} ry={38} fill="#fff" transform="rotate(-28 -116 -120)" /><circle cx={-34} cy={-158} r={15} fill="#fff" /><path d="M150 150Q200 116 222 58" stroke="#fff" strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.6} />
  </g>;
};

/* ── ojo en corte (la luz entra por la izquierda) ── */
export const OX = 560, OY = 900, OR = 318;
export const OjoCorte: React.FC<{ f: number; abre: number; lente: number; ret: number }> = ({ f, abre, lente, ret }) => {
  const id = useId("oc"), g = 92 + 62 * abre, arco = (r: number, a0: number, a1: number) => `M${OX + Math.cos(a0) * r} ${OY + Math.sin(a0) * r}A${r} ${r} 0 0 1 ${OX + Math.cos(a1) * r} ${OY + Math.sin(a1) * r}`;
  return <g><defs><clipPath id={id}><circle cx={OX} cy={OY} r={OR - 26} /></clipPath><clipPath id={id + "e"}><circle cx={OX} cy={OY} r={OR} /></clipPath><clipPath id={id + "l"}><ellipse rx={90} ry={158} /></clipPath></defs>
    <path d={tallo([[OX + 290, OY + 70], [OX + 400, OY + 110], [OX + 560, OY + 130]], 96, 80)} fill="#C98AA8" /><path d={tallo([[OX + 290, OY + 62], [OX + 400, OY + 100], [OX + 560, OY + 118]], 50, 40)} fill="#FFD0B0" />
    <circle cx={OX + 6} cy={OY + 16} r={OR} fill="#5E3A78" /><circle cx={OX} cy={OY} r={OR} fill="#F6EAF2" /><Trama clip={id + "e"} caja={[OX - OR, OY - OR, 2 * OR, 2 * OR]} color="#D59AB9" g={{ tipo: "radial", cx: OX, cy: OY, desde: OR - 34, hasta: OR + 6, max: 0.5 }} />
    <circle cx={OX} cy={OY} r={OR - 26} fill="#35357F" /><circle cx={OX} cy={OY} r={OR - 34} fill="#5B7BE8" /><Trama clip={id} caja={[OX - OR, OY - OR, 2 * OR, 2 * OR]} color="#3646B4" g={{ ang: 60, desde: 950, hasta: 1420, max: 0.95 }} />
    <path d={arco(OR - 30, -1.35, 1.35)} stroke="#2FD6B0" strokeWidth={20} fill="none" /><path d={arco(OR - 50, -1.5, 1.5)} stroke={mezclaColor("#FF8A5C", "#FFE08A", ret)} strokeWidth={24} fill="none" />
    {Array.from({ length: 23 }, (_, i) => { const a = -1.42 + (i / 22) * 2.84; return <path key={i} d={`M${OX + Math.cos(a) * (OR - 60)} ${OY + Math.sin(a) * (OR - 60)}L${OX + Math.cos(a) * (OR - 41)} ${OY + Math.sin(a) * (OR - 41)}`} stroke="#B9472E" strokeWidth={5} />; })}
    <path d={`M${OX - 262} ${OY - 186}Q${OX - 460} ${OY} ${OX - 262} ${OY + 186}Z`} fill="#BFE8FF" opacity={0.75} /><path d={`M${OX - 262} ${OY - 186}Q${OX - 460} ${OY} ${OX - 262} ${OY + 186}`} stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" />
    {[-1, 1].map((s) => <path key={s} d={`M${OX - 268} ${OY + s * 196}Q${OX - 220} ${OY + s * (g + 60)} ${OX - 236} ${OY + s * g}Q${OX - 262} ${OY + s * (g + 40)} ${OX - 290} ${OY + s * 180}Z`} fill="#9BE04A" stroke="#3E7F22" strokeWidth={6} />)}
    <g transform={`translate(${OX - 138} ${OY}) scale(${1 + 0.05 * lente * Math.sin(f / 5)})`}><ellipse rx={90} ry={158} cx={4} cy={9} fill="#2B3A9A" /><ellipse rx={90} ry={158} fill="#DDF4FF" /><Trama clip={id + "l"} caja={[-90, -158, 180, 316]} color="#8CC4F4" paso={10} g={{ tipo: "radial", cx: -20, cy: -20, ry: 1.7, desde: 30, hasta: 96, max: 0.55 }} /><ellipse rx={90} ry={158} fill="none" stroke={mezclaColor("#FFFFFF", C.lima, lente)} strokeWidth={8 + 5 * lente} /><path d="M-48 -72Q-62 -14 -50 38" stroke="#fff" strokeWidth={15} strokeLinecap="round" fill="none" /></g>
  </g>;
};

/* ── retina de cerca: bastones y espejo ── */
export const RX = (i: number) => 45 + i * 90, TOPE = 1236; // centro de cada bastón y altura del espejo
export const Foton: React.FC<{ f: number; x: number; y: number; dx?: number; dy?: number; s?: number }> = ({ f, x, y, dx = 0, dy = -1, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><Halo x={0} y={0} r={96} color="#FFE36B" op={0.95} />{[1, 2, 3, 4, 5].map((i) => <circle key={i} cx={dx * i * 23} cy={dy * i * 23} r={21 - i * 3.3} fill="#FFD23C" opacity={0.65 - i * 0.1} />)}<circle r={26 + 2 * Math.sin(f)} fill="#FFC21E" /><circle r={18} fill="#FFF3B0" /><circle cx={-7} cy={-7} r={6} fill="#fff" /></g>;
export const Baston: React.FC<{ f: number; i: number; k?: number; on?: number }> = ({ f, i, k = 1, on = 0 }) => {
  if (k <= 0) return null; const w = 25, b = vive(f, 4, 70, i * 0.8), cu = mezclaColor("#C45BE0", "#FFE36B", on), os = mezclaColor("#7A2FB0", "#F29A1E", on);
  return <g transform={`translate(${RX(i) + b} ${mezcla(1700, 0, k)})`}>
    {on > 0 && <Halo x={0} y={980} r={210} color="#FFE36B" op={0.7 * on} />}
    <path d="M0 560Q-6 610 0 660" stroke="#8E7BE8" strokeWidth={11} fill="none" strokeLinecap="round" /><circle cy={556} r={15} fill="#8E7BE8" />
    <g transform="translate(0 706)"><Vol d={mancha(37, 47, 10, 0.05, i + 3)} caja={[-44, -52, 88, 104]} base={mezclaColor("#8E7BE8", "#FFD98A", on)} sombra="#4B3DB4" canto="#2A1F78" paso={8} cantoDy={6} /><circle r={16} cy={2} fill="#3A2A9A" /><circle r={5} cx={-5} cy={-4} fill="#C9BEFF" /></g>
    <path d="M-10 750L10 750L14 800L-14 800Z" fill="#6E5AD8" />
    <rect x={-w + 4} y={802} width={2 * w} height={374} rx={w} fill="#36105E" /><rect x={-w} y={794} width={2 * w} height={374} rx={w} fill={cu} />
    {Array.from({ length: 15 }, (_, j) => <path key={j} d={`M${-w + 5} ${820 + j * 23}Q0 ${829 + j * 23} ${w - 5} ${820 + j * 23}`} stroke={os} strokeWidth={8} fill="none" strokeLinecap="round" />)}
    <path d={`M${-w + 11} 822V1120`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
  </g>;
};
export const Espejo: React.FC<{ f: number; k: number; golpe: number; x: number }> = ({ f, k, golpe, x }) => k <= 0 ? null : <g opacity={lim(k * 1.4)} transform={`translate(0 ${60 * (1 - k)})`}>
  <rect x={-500} y={TOPE + 4} width={2100} height={900} fill="#0B3F5C" />
  {Array.from({ length: 13 }, (_, j) => Array.from({ length: 17 }, (_, i) => { const px = -130 + i * 86 + (j % 2) * 43, q = 0.5 + 0.5 * Math.sin(f / 9 + i * 0.9 + j * 1.7), o = golpe < 0 ? 0 : Math.exp(-Math.pow((Math.hypot(px + 38 - x, j * 60) - golpe * 26) / 90, 2)) * Math.exp(-golpe / 30); return <g key={i + "-" + j}><rect x={px} y={TOPE + 4 + j * 52} width={80} height={46} rx={13} fill={mezclaColor(mezclaColor(["#1FB8A6", "#35D6A0", "#2C9ED0"][(i + j) % 3], "#8DFFD0", q * 0.45), "#FFFFFF", o)} opacity={Math.max(0.12, 1 - j * 0.13)} /><path d={`M${px + 14} ${TOPE + 16 + j * 52}h${26 + 14 * q}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={Math.max(0, 0.75 - j * 0.13)} /></g>; }))}
  <rect x={-500} y={TOPE - 4} width={2100} height={9} rx={4} fill="#D8FFF0" />
</g>;

/* ── vela, bombillo, linterna, persona, ratón ── */
export const Vela: React.FC<{ f: number; k: number; i?: number }> = ({ f, k, i = 0 }) => { const m = k * (1 + 0.1 * Math.sin(f / 2.6 + i * 2)), t = 5 * Math.sin(f / 4 + i); return <g>{k > 0 && <Halo x={0} y={-140} r={150 * k} color="#FFC24A" op={0.8} />}<path d="M-25 -88Q-14 -98 0 -92Q14 -98 25 -88L25 26Q0 36 -25 26Z" fill="#F7E6CE" /><path d="M6 -92Q16 -96 25 -88L25 26Q16 32 6 32Z" fill="#D9A97A" /><path d="M-25 -88Q-24 -60 -18 -54Q-12 -60 -12 -82" fill="#fff" /><path d="M0 -92V-108" stroke="#3A2A2A" strokeWidth={6} /><ellipse cy={32} rx={42} ry={13} fill="#7A4FB0" />{k > 0 && <g transform={`translate(0 -100) scale(${m})`}><path d={`M0 6Q-30 -14 ${-6 + t} -54Q${t} -72 ${2 + t} -84Q34 -34 20 -6Q12 8 0 6Z`} fill="#FF9A1E" /><path d={`M0 2Q-14 -10 ${t * 0.6} -46Q18 -18 10 -4Q6 4 0 2Z`} fill="#FFF0A8" /></g>}</g>; };
export const Bombillo: React.FC<{ on: number }> = ({ on }) => <g><path d="M0 -900V-70" stroke="#1A1F55" strokeWidth={9} />{on > 0.02 && <Halo x={0} y={20} r={520} color="#FFD36B" op={0.85 * on} />}<path d="M-120 -4Q-112 -84 -34 -98L34 -98Q112 -84 120 -4Z" fill={mezclaColor("#1B2158", "#EF3A23", 0.25 + 0.75 * on)} /><path d="M20 -98L34 -98Q112 -84 120 -4L66 -4Q66 -70 20 -98Z" fill="#0A0F35" opacity={0.3} /><path d="M-44 -2Q-48 48 0 66Q48 48 44 -2Z" fill={mezclaColor("#2A3270", "#FFF3B8", on)} /><path d="M-18 6Q-8 34 0 10Q8 34 18 6" stroke={mezclaColor("#4A5390", "#FF9A1E", on)} strokeWidth={6} fill="none" /></g>;
export const Persona: React.FC<{ f: number; luz: number }> = ({ f, luz }) => {
  const c = (x: string) => mezclaColor("#1C1440", x, luz), par = (f + 30) % 71 > 67 ? 0.1 : 1, R = [[-150, -70], [-170, 20], [-120, -150], [-50, -196], [40, -200], [118, -156], [166, -76], [172, 14], [-160, 96], [164, 92]];
  return <g><Vol d="M-270 1000L-250 620Q-250 300 -80 250L80 250Q250 300 250 620L270 1000Z" caja={[-280, 240, 560, 770]} base={c("#FF6A3D")} sombra={c("#B8322E")} paso={12} /><path d={tallo([[0, 150], [0, 210], [0, 280]], 100, 112)} fill={c("#8A4E30")} />
    <g transform={`translate(0 ${vive(f, 3, 66)})`}>{R.map(([x, y], i) => <Vol key={i} d={mancha(74, 74, 11, 0.07, i + 40, f / 30)} caja={[-84, -84, 168, 168]} base={c("#4A2340")} sombra={c("#22102A")} paso={11} ang={50} />).map((e, i) => <g key={i} transform={`translate(${R[i][0]} ${R[i][1]})`}>{e}</g>)}
      <Vol d={suave([[0, -160], [88, -142], [138, -60], [136, 50], [92, 140], [0, 180], [-92, 140], [-136, 50], [-138, -60], [-88, -142]])} caja={[-140, -164, 280, 348]} base={c("#C07A4C")} sombra={c("#92512F")} canto={c("#5E2D1C")} cantoDy={9} desde={0.55} paso={11} />
      <path d="M-134 -66Q-90 -150 0 -146Q90 -150 134 -66Q110 -190 0 -196Q-110 -190 -134 -66Z" fill={c("#4A2340")} />
      {[-56, 56].map((x) => <g key={x} transform={`translate(${x} -8) scale(1 ${par})`}><ellipse rx={32} ry={34} fill={c("#FFFFFF")} /><circle r={18} fill={c("#3A1E12")} /><circle cx={-6} cy={-7} r={6} fill={c("#FFFFFF")} /></g>)}<path d="M-88 -62Q-56 -80 -26 -64M26 -64Q56 -80 88 -62" stroke={c("#2A1220")} strokeWidth={10} strokeLinecap="round" fill="none" /><path d="M-8 44Q2 56 12 46" stroke={c("#7A3E26")} strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M-40 92Q0 130 42 90Q0 106 -40 92Z" fill={c("#FFF4EC")} stroke={c("#7A2A2A")} strokeWidth={6} strokeLinejoin="round" /></g></g>;
};
export const Linterna: React.FC = () => <g><path d="M-52 -120L52 -120L40 -40L-40 -40Z" fill="#FFC93C" /><path d="M10 -120L52 -120L40 -40L10 -40Z" fill="#D9781B" /><ellipse cy={-120} rx={52} ry={15} fill="#FFF6D0" /><rect x={-34} y={-42} width={68} height={260} rx={14} fill="#2E3A8E" /><rect x={8} y={-42} width={26} height={260} rx={12} fill="#1A2260" /><rect x={-14} y={0} width={28} height={44} rx={12} fill={C.lima} />{[80, 104, 128].map((y) => <path key={y} d={`M-30 ${y}H30`} stroke="#7F8CE8" strokeWidth={6} />)}</g>;
export const Raton: React.FC<{ f: number; k: number }> = ({ f, k }) => <g fill="#111A55" stroke="#7C93FF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={k}><path d={`M84 30Q150 40 160 ${-10 + vive(f, 12, 26)}Q170 -40 200 -30`} fill="none" /><path d="M-96 34Q-70 -40 10 -44Q92 -40 92 34Q0 46 -96 34Z" /><circle cx={-22} cy={-46} r={26} /><circle cx={-60} cy={6} r={6} fill="#B9C6FF" stroke="none" /><circle cx={-98} cy={32} r={7} fill={C.lima} stroke="none" /><path d={`M-88 22L-126 ${10 + vive(f, 4, 9)}M-88 30L-128 ${34 + vive(f, 4, 9, 1)}`} strokeWidth={4} /></g>;
export const Ondas: React.FC<{ f: number; t0: number; x: number; y: number; r?: number; color?: string; n?: number; a0?: number; a1?: number; w?: number }> = ({ f, t0, x, y, r = 380, color = C.lima, n = 3, a0 = 0, a1 = 6.28, w = 12 }) => <g fill="none">{Array.from({ length: n }, (_, i) => { const q = f - t0 - i * 9; if (q < 0) return null; const k = (q % (n * 9)) / (n * 9), R = 40 + (r - 40) * k; return <path key={i} d={`M${x + Math.cos(a0) * R} ${y + Math.sin(a0) * R}A${R} ${R} 0 ${a1 - a0 > 3.14 ? 1 : 0} 1 ${x + Math.cos(a1) * R} ${y + Math.sin(a1) * R}`} stroke={color} strokeWidth={w * (1 - k) + 2} opacity={1 - k} strokeLinecap="round" />; })}</g>;
export const Estalla: React.FC<{ f: number; t0: number; x: number; y: number; color: string; n?: number; r?: number }> = ({ f, t0, x, y, color, n = 11, r = 120 }) => { const k = va(f, t0, 16); if (f < t0 || k >= 1) return null; return <g transform={`translate(${x} ${y})`}><circle r={r * k} fill="none" stroke={color} strokeWidth={11 * (1 - k)} />{Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + 0.2, d = r * (0.45 + k); return <path key={i} d={`M${Math.cos(a) * d * 0.7} ${Math.sin(a) * d * 0.7}L${Math.cos(a) * d} ${Math.sin(a) * d}`} stroke={i % 2 ? "#fff" : color} strokeWidth={9 * (1 - k)} strokeLinecap="round" />; })}</g>; };
export const Fondo: React.FC<{ id: string; c: [string, string, string]; t: string; cy?: number }> = ({ id, c, t, cy = 900 }) => <g data-fondo={1}><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={540} cy={cy} r={1050}><stop offset="0" stopColor={c[0]} /><stop offset=".55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /><Trama caja={[-10, 0, 1100, 1930]} color={t} op={0.7} g={{ tipo: "radial", cx: 540, cy, desde: 380, hasta: 1100, max: 0.95 }} /></g>;
export { CURVA, brinca };
