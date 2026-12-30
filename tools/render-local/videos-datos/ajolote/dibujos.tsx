// Ilustraciones de ESTE video (ajolote, Ambystoma mexicanum). Dibujadas desde cero en SVG; no se reutilizan en otro.
import React from "react";
import { C, Trama, Vol, azar, brinca, lim, mancha, mezcla, mezclaColor, suave, tallo, useId, va, vive } from "@kit/base";
export type P2 = [number, number];
const n1 = (x: number) => x.toFixed(1);

/* ── piel: rosado de laboratorio (leucístico) y oscuro silvestre ── */
export type Piel = { base: string; som: string; canto: string; claro: string; br: string; brS: string; aro: string; pinta: string };
export const ROSADO: Piel = { base: "#FFBCD0", som: "#F07FA8", canto: "#A5346C", claro: "#FFE9F0", br: "#EE2F5E", brS: "#8F1245", aro: "#FFE9F0", pinta: "#FFD9E4" };
export const SILVESTRE: Piel = { base: "#7C7440", som: "#45472A", canto: "#1F2618", claro: "#C9BB6C", br: "#B8405C", brS: "#4E1A30", aro: "#F0C64A", pinta: "#D8C25A" };
const pintas = (n: number, s: number, rx: number, ry: number) => { const r = azar(s); return Array.from({ length: n }, () => { const a = r() * 6.283, q = Math.sqrt(r()); return [Math.cos(a) * q * rx, Math.sin(a) * q * ry, 3 + r() * 6] as const; }); };

/* ── branquia externa: un tallo con filamentos a lado y lado. Sale de 0,0 hacia la derecha, `l` de largo ── */
export const Branquia: React.FC<{ f: number; l?: number; p: Piel; fase?: number; pulso?: number }> = ({ f, l = 200, p, fase = 0, pulso = 0 }) => {
  const b = vive(f, 16, 64, fase), eje = (t: number): P2 => [l * t, -l * 0.17 * Math.sin(t * 2.6) + b * t * t];
  const N = 13, fil = (s: number) => Array.from({ length: N }, (_, i) => { const t = 0.16 + (0.82 * i) / (N - 1), [x, y] = eje(t), L = l * 0.31 * Math.sin(Math.PI * (0.16 + 0.74 * t)), o = vive(f, 5, 40, fase + i * 0.6); return `M${n1(x)} ${n1(y)}Q${n1(x + L * 0.3)} ${n1(y + s * L * 0.62)} ${n1(x + L * 0.62 + o)} ${n1(y + s * L)}`; }).join("");
  return <g><path d={fil(1) + fil(-1)} transform="translate(2 6)" stroke={p.brS} strokeWidth={l * 0.056} strokeLinecap="round" fill="none" /><path d={fil(1) + fil(-1)} stroke={p.br} strokeWidth={l * 0.05} strokeLinecap="round" fill="none" />
    <path d={fil(-1)} stroke={mezclaColor(p.br, "#FFFFFF", 0.42)} strokeWidth={l * 0.016} strokeLinecap="round" fill="none" />
    <path d={tallo([eje(0), eje(0.35), eje(0.7), eje(1)], l * 0.17, l * 0.05)} fill={mezclaColor(p.base, p.br, 0.35)} stroke={p.canto} strokeWidth={3} />
    {pulso > 0 && [0, 1, 2].map((i) => { const t = ((f * 0.03 + i / 3) % 1), [x, y] = eje(t); return <circle key={i} cx={x} cy={y} r={l * 0.034} fill="#FFF3B0" opacity={pulso * Math.sin(Math.PI * t)} />; })}</g>;
};

/* ── mano de 4 dedos (adelante tiene 4, atrás 5). Muñeca en 0,0, dedos hacia abajo ── */
export const Mano: React.FC<{ p: Piel; n?: number; s?: number; k?: number }> = ({ p, n = 4, s = 1, k = 1 }) => <g transform={`scale(${s})`}>
  {[1, 0].map((o) => <g key={o} transform={o ? "translate(3 5)" : undefined} fill={o ? p.canto : p.base}>{Array.from({ length: n }, (_, i) => { const a = (i - (n - 1) / 2) * 0.42, L = (50 - Math.abs(i - (n - 1) / 2) * 7) * k; return <path key={i} d={tallo([[Math.sin(a) * 8, 8], [Math.sin(a) * (16 + L * 0.5), 14 + L * 0.5], [Math.sin(a) * (20 + L), 14 + L]], 17, 9)} />; })}<ellipse cy={10} rx={21} ry={19} /></g>)}</g>;

/* ── cerebro visto desde arriba: bulbos y hemisferios adelante, tallo atrás. `falta` 0–1 quita el hemisferio derecho; `brota` lo devuelve ── */
export const Cerebro: React.FC<{ f: number; falta?: number; brota?: number }> = ({ f, falta = 0, brota = 0 }) => {
  const H = suave([[8, -76], [38, -82], [62, -50], [64, -4], [44, 26], [12, 26], [6, -20]]), der = 1 - falta;
  const pliegue = "M24 -56Q44 -44 38 -22T26 8";
  return <g><path d={suave([[-36, 26], [0, 16], [36, 26], [42, 56], [26, 84], [14, 116], [-14, 116], [-26, 84], [-42, 56]])} fill="#F58BA8" stroke="#A02C5C" strokeWidth={5} /><path d="M0 24V108" stroke="#C93F6B" strokeWidth={5} />
    <g transform="scale(-1 1)"><path d={H} transform="translate(0 7)" fill="#8B1F52" /><path d={H} fill="#FF9BB0" stroke="#A02C5C" strokeWidth={5} /><path d={pliegue} stroke="#C93F6B" strokeWidth={6} strokeLinecap="round" fill="none" /><path d="M46 -62Q56 -48 54 -30" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} /></g>
    {falta > 0 && <path d={H} fill="#5E1240" stroke="#FFF3B0" strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-f} />}
    {der > 0.01 && <g transform={`translate(${falta * 150} ${-falta * 190}) rotate(${falta * 50} 36 -26)`} opacity={lim(der * 2)}><path d={H} transform="translate(0 7)" fill="#8B1F52" /><path d={H} fill="#FF9BB0" stroke="#A02C5C" strokeWidth={5} /><path d={pliegue} stroke="#C93F6B" strokeWidth={6} strokeLinecap="round" fill="none" /></g>}
    {brota > 0 && <g><g transform={`translate(12 20) scale(${brota}) translate(-12 -20)`}><path d={H} fill={mezclaColor("#D9F942", "#FF9BB0", va(brota, 0.75, 0.3, (x) => x))} stroke="#A02C5C" strokeWidth={5} /><path d={pliegue} stroke="#C93F6B" strokeWidth={6} strokeLinecap="round" fill="none" /></g>
      {brota < 0.995 && Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 10 + (i % 5) * 9; return <circle key={i} cx={34 + Math.cos(a) * r * (0.5 + 0.7 * brota)} cy={-26 + Math.sin(a) * r * 1.25} r={7 * Math.abs(Math.sin(f / 5 + i))} fill="#D9F942" stroke="#5B7A10" strokeWidth={2} />; })}</g>}</g>;
};

/* ── corazón (tres cámaras: dos aurículas y un ventrículo) ── */
export const Corazon: React.FC<{ f: number; s?: number; herida?: number; vivo?: number }> = ({ f, s = 1, herida = 0, vivo = 1 }) => {
  const g = f % 26, b = 1 + vivo * (0.13 * Math.exp(-Math.pow((g - 4) / 2.6, 2)) + 0.07 * Math.exp(-Math.pow((g - 11) / 3, 2))), V = suave([[-46, -8], [-14, -22], [26, -20], [50, 2], [38, 46], [6, 78], [-26, 56]]);
  return <g transform={`scale(${s * b})`}><path d="M-6 -20C-10 -58 -34 -70 -58 -72M10 -22C14 -58 34 -74 60 -72" stroke="#7E1640" strokeWidth={15} strokeLinecap="round" fill="none" /><ellipse cx={-28} cy={-26} rx={29} ry={24} fill="#D8385E" stroke="#7E1640" strokeWidth={5} /><ellipse cx={26} cy={-28} rx={27} ry={23} fill="#C22A52" stroke="#7E1640" strokeWidth={5} />
    <path d={V} transform="translate(2 7)" fill="#7E1640" /><path d={V} fill="#FF4B6E" /><path d="M-32 6Q-28 30 -10 50" stroke="#FFC2CE" strokeWidth={9} strokeLinecap="round" fill="none" />
    {herida > 0 && <path d={suave([[14, 78], [44, 60], [56, 16], [30, 26], [16, 48]])} fill="#5E1230" stroke="#FFF3B0" strokeWidth={4} strokeDasharray="8 6" opacity={herida} />}</g>;
};

/* ── el ajolote de frente: cabeza ancha, ojos sin párpados y tres branquias por lado. Cabeza 460 × 300 en 0,0 ── */
const CABEZA = suave([[-232, 4], [-204, -84], [-120, -138], [0, -152], [120, -138], [204, -84], [232, 4], [206, 86], [118, 136], [0, 150], [-118, 136], [-206, 86]]);
const PC = pintas(30, 5, 200, 120);
export const Cara: React.FC<{ f: number; p?: Piel; mira?: P2; triste?: number; abre?: number; cerebro?: { falta: number; brota: number }; corazon?: number; fase?: number; pulso?: number }> = ({ f, p = ROSADO, mira = [0, 0], triste = 0, abre = 0, cerebro, corazon = 0, fase = 0, pulso = 0 }) => {
  const y = 52, sm = mezcla(116, 26, triste);
  return <g>
    <g transform={`translate(0 120) rotate(${vive(f, 1.5, 90, fase)})`}>
      <path d={tallo([[0, 380], [96, 470 + vive(f, 10, 50, fase)], [230, 470], [330, 380 + vive(f, 22, 50, fase)]], 150, 16)} fill={mezclaColor(p.base, p.claro, 0.45)} stroke={p.som} strokeWidth={5} opacity={0.85} /><path d={tallo([[0, 380], [96, 468 + vive(f, 10, 50, fase)], [220, 466], [300, 400 + vive(f, 22, 50, fase)]], 96, 10)} fill={p.som} />
      {[-1, 1].map((s) => <g key={"t" + s} transform={`translate(${s * 88} 330) scale(${s} 1) rotate(${-34 + vive(f, 5, 58, s * 2 + fase)})`}><path d={tallo([[-20, -10], [44, 34], [50, 92]], 66, 34)} transform="translate(4 6)" fill={p.canto} /><path d={tallo([[-20, -10], [44, 34], [50, 92]], 66, 34)} fill={p.base} /><g transform="translate(50 90) rotate(6)"><Mano p={p} n={5} s={1.08} /></g></g>)}
      <path d={suave([[-96, 20], [100, 20], [128, 160], [112, 330], [60, 440], [-60, 440], [-112, 330], [-128, 160]])} transform="translate(5 10)" fill={p.canto} />
      <Vol d={suave([[-96, 20], [100, 20], [128, 160], [112, 330], [60, 440], [-60, 440], [-112, 330], [-128, 160]])} caja={[-130, 0, 260, 450]} base={p.base} sombra={p.som} ang={20} desde={0.35} hasta={1}><path d={suave([[-50, 60], [50, 60], [66, 200], [40, 400], [-40, 400], [-66, 200]])} fill={p.claro} opacity={0.55} /></Vol>
      {corazon > 0 && <g transform="translate(0 128)" opacity={corazon}><circle r={92} fill="#FF4B6E" opacity={0.28} /><Corazon f={f} s={0.98} /></g>}
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 104} 96) scale(${s} 1) rotate(${-30 + vive(f, 6, 52, s + fase)})`}><path d={tallo([[0, 0], [38, 52], [40, 118]], 70, 40)} transform="translate(4 6)" fill={p.canto} /><path d={tallo([[0, 0], [38, 52], [40, 118]], 70, 40)} fill={p.base} /><g transform="translate(40 116) rotate(12)"><Mano p={p} s={1.12} /></g></g>)}</g>
    {[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}>{[[186, -88, -52], [218, -26, -20], [206, 50, 12]].map(([x, yy, r], i) => <g key={i} transform={`translate(${x} ${yy}) rotate(${r + vive(f, 4, 70, i + s + fase)})`}><Branquia f={f} p={p} l={[215, 232, 190][i]} fase={i * 1.3 + s + fase} pulso={pulso} /></g>)}</g>)}
    <Vol d={CABEZA} caja={[-234, -154, 468, 306]} base={p.base} sombra={p.som} canto={p.canto} cantoDy={12} cantoDx={3} ang={78} desde={0.5} hasta={1.1}>
      {PC.map(([x, yy, r], i) => <circle key={i} cx={x} cy={yy} r={r} fill={i % 2 ? p.pinta : p.som} opacity={0.6} />)}<path d="M-150 -98Q-60 -138 40 -134" stroke={p.claro} strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.9} />
      <ellipse cx={-150} cy={48} rx={36} ry={20} fill={p.br} opacity={0.28} /><ellipse cx={150} cy={48} rx={36} ry={20} fill={p.br} opacity={0.28} /></Vol>
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 152} -22)`}><circle r={31} fill={p.aro} stroke={p.canto} strokeWidth={4} /><circle cx={mira[0] * 5} cy={mira[1] * 5} r={23} fill="#1A1230" /><circle cx={-8 + mira[0] * 6} cy={-9 + mira[1] * 6} r={8} fill="#fff" /><circle cx={9 + mira[0] * 6} cy={9} r={3.6} fill="#fff" opacity={0.8} /></g>)}
    <path d={`M-126 ${y - 6 + triste * 22}Q0 ${y - 4 + sm * 0.92 - triste * 46} 126 ${y - 6 + triste * 22}`} stroke={p.canto} strokeWidth={9} strokeLinecap="round" fill="none" /><path d="M-20 14v7M20 14v7" stroke={p.canto} strokeWidth={7} strokeLinecap="round" />
    {abre > 0 && cerebro && <g opacity={abre} transform={`translate(0 -84) scale(${0.7 + 0.3 * abre})`}><path d={suave([[-96, -62], [0, -92], [96, -62], [108, 10], [70, 92], [0, 112], [-70, 92], [-108, 10]])} fill="#3A0F3C" stroke="#FFF3B0" strokeWidth={6} /><g transform="translate(0 -4) scale(.84)"><Cerebro f={f} {...cerebro} /></g></g>}
  </g>;
};

/* ── el ajolote de lado: mira a la derecha, 960 de largo, centro 0,0 ── */
const LADO = suave([[436, -4], [414, -58], [340, -92], [246, -96], [176, -74], [80, -84], [-50, -80], [-170, -58], [-300, -36], [-420, -16], [-492, 2], [-420, 22], [-300, 42], [-180, 62], [-50, 86], [80, 92], [180, 76], [256, 74], [344, 66], [412, 40]], true, 0.95);
const ALETA = suave([[70, -78], [-40, -112], [-170, -128], [-310, -126], [-430, -86], [-524, 4], [-440, 74], [-320, 100], [-200, 88], [-130, 60], [-60, 0]], true, 0.95);
const PL = pintas(46, 11, 420, 74);
export const Pata: React.FC<{ p: Piel; giro?: number; n?: number; s?: number; k?: number }> = ({ p, giro = 0, n = 4, s = 1, k = 1 }) => <g transform={`rotate(${giro}) scale(${s})`}><path d={tallo([[0, -10], [12, 44], [2, 84]], 54, 34)} transform="translate(4 6)" fill={p.canto} /><path d={tallo([[0, -10], [12, 44], [2, 84]], 54, 34)} fill={p.base} /><g transform={`translate(2 78) scale(${k})`}><path d={tallo([[0, 0], [-8, 30], [2, 58]], 34, 26)} fill={p.base} stroke={p.canto} strokeWidth={3} /><g transform="translate(2 54) rotate(-16)"><Mano p={p} n={n} s={0.9} /></g></g>{k < 0.98 && <circle cx={2} cy={86} r={17} fill="#D9F942" stroke={p.canto} strokeWidth={4} />}</g>;
export const Lado: React.FC<{ f: number; p?: Piel; fase?: number; pulso?: number; rayos?: number; dentro?: React.ReactNode; mira?: P2; quieto?: boolean; bebe?: boolean }> = ({ f, p = ROSADO, fase = 0, pulso = 0, rayos = 0, dentro, mira = [0, 0], bebe }) => {
  const q = vive(f, 1, 46, fase), id = useId("al"), osc = { ...p, base: p.som, som: p.canto };
  return <g>
    {!bebe && <><g transform={`translate(176 44) rotate(${14 + 9 * q})`}><Pata p={osc} giro={-20} s={0.92} /></g><g transform={`translate(-128 40) rotate(${12 - 10 * q})`}><Pata p={osc} n={5} s={0.92} /></g></>}
    {[[-150, -34], [-172, -8]].map(([r, y], i) => <g key={i} transform={`translate(214 ${-62 + y * 0.4}) rotate(${r + 22 + vive(f, 5, 66, i + fase)})`} opacity={0.85}><Branquia f={f} p={{ ...p, br: p.brS, base: p.som }} l={150} fase={i + fase} /></g>)}
    <g style={{ transformOrigin: "60px 0px" }} transform={`skewY(${2.4 * q})`}><path d={ALETA} fill={mezclaColor(p.base, p.claro, 0.45)} opacity={0.72} stroke={p.som} strokeWidth={4} />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${-60 - i * 40} ${-70 + i * 3}L${-84 - i * 40} ${-104 + Math.max(0, i - 6) * 14}M${-150 - i * 30} ${58 - i * 2}L${-170 - i * 30} ${84 - Math.max(0, i - 6) * 8}`} stroke={p.som} strokeWidth={3.5} strokeLinecap="round" opacity={0.6} />)}
      <Vol d={LADO} caja={[-500, -100, 940, 196]} base={p.base} sombra={p.som} canto={p.canto} cantoDy={9} ang={86} desde={0.42} hasta={1.1}>
        {PL.map(([x, y, r], i) => <circle key={i} cx={x - 20} cy={y - 6} r={r} fill={i % 2 ? p.pinta : p.som} opacity={0.7} />)}{Array.from({ length: 9 }, (_, i) => <path key={"c" + i} d={`M${110 - i * 34} -52Q${98 - i * 34} 0 ${112 - i * 34} 46`} stroke={p.som} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.55} />)}
        <path d="M390 -62Q300 -92 180 -62Q60 -72 -80 -66" stroke={p.claro} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.85} />
        {rayos > 0 && <path d={LADO} fill="#2A1147" opacity={0.72 * rayos} />}</Vol>
      {dentro}</g>
    <path d="M432 10Q372 48 292 24" stroke={p.canto} strokeWidth={8} strokeLinecap="round" fill="none" opacity={1 - rayos * 0.6} />
    <g transform="translate(350 -38)"><circle r={24} fill={p.aro} stroke={p.canto} strokeWidth={4} /><circle cx={2 + mira[0] * 4} cy={mira[1] * 4} r={17} fill="#1A1230" /><circle cx={-4} cy={-7} r={6} fill="#fff" /></g>
    {[[-128, 214, -66], [-158, 198, -30], [-188, 206, 8]].map(([r, x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r + vive(f, 5, 62, i * 1.2 + fase)})`}><Branquia f={f} p={p} l={[185, 205, 170][i]} fase={i * 1.4 + fase} pulso={pulso} /></g>)}
    {!bebe && <><g transform={`translate(128 52) rotate(${-16 - 10 * q})`}><Pata p={p} s={1.06} /></g><g transform={`translate(-164 44) rotate(${20 + 10 * q})`}><Pata p={p} n={5} s={1.06} /></g></>}
    <g id={id} /></g>;
};
/** Silueta punteada: el que ya no está. */
export const Ausente: React.FC<{ f: number; op?: number; c?: string }> = ({ f, op = 1, c = "#FFFFFF" }) => <g fill="none" stroke={c} strokeWidth={9} strokeDasharray="22 18" strokeDashoffset={-f * 0.7} opacity={op} strokeLinecap="round"><path d={LADO} fill="#fff" fillOpacity={0.08} />{[-128, -158, -188].map((r, i) => <path key={i} d="M0 0Q90 -40 180 -10" transform={`translate(208 ${-60 + i * 34}) rotate(${r})`} />)}</g>;

/* ── médula espinal: canal con corte que se vuelve a unir. k = 0 cortada, 1 unida ── */
export const Medula: React.FC<{ f: number; k: number }> = ({ f, k }) => { const y = (x: number) => -40 + 14 * Math.sin(x / 130); const L = (a: number, b: number) => { const o: P2[] = []; for (let i = 0; i <= 8; i++) { const x = mezcla(a, b, i / 8); o.push([x, y(x)]); } return suave(o, false); }, h = 62 * (1 - k); return <g fill="none" strokeLinecap="round">
  {Array.from({ length: 15 }, (_, i) => { const x = 180 - i * 40; return <path key={i} d={`M${x} ${y(x) - 20}l-12 -22M${x} ${y(x) + 16}q-6 24 -20 34`} stroke="#F6EAD2" strokeWidth={9} />; })}
  {[[250, 0 + h / 2], [0 - h / 2, -400]].map(([a, b], i) => <g key={i}><path d={L(a, b)} stroke="#8F5A12" strokeWidth={28} /><path d={L(a, b)} stroke="#FFD34D" strokeWidth={19} /></g>)}
  {k > 0.02 && k < 1 && <path d={L(h / 2 + 4, -h / 2 - 4)} stroke="#D9F942" strokeWidth={24} opacity={0.9} strokeDasharray="3 13" strokeDashoffset={f} />}
  {k >= 1 && [0, 1, 2, 3].map((i) => { const x = 250 - ((f * 14 + i * 165) % 650); return <circle key={i} cx={x} cy={y(x)} r={13} fill="#fff" stroke="none" />; })}</g>; };

/* ── agua ── */
export const Agua: React.FC<{ f: number; c: [string, string, string]; t: string; rayos?: string; claro?: number; turbia?: number }> = ({ f, c, t, rayos = "#fff", claro = 0.4, turbia = 0 }) => { const id = useId("ag"); return <g data-fondo={1}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="1800"><stop offset="0" stopColor={c[0]} /><stop offset=".45" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient><linearGradient id={id + "r"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={rayos} stopOpacity={claro} /><stop offset="1" stopColor={rayos} stopOpacity="0" /></linearGradient></defs>
  <rect x={-600} y={-600} width={2300} height={3200} fill={`url(#${id})`} /><Trama caja={[-60, 600, 1200, 1360]} color={t} op={0.6} paso={14} g={{ ang: 90, desde: 900, hasta: 2000, max: 0.95 }} />
  {[0, 1, 2, 3, 4].map((i) => { const x = 60 + i * 240 + vive(f, 26, 140, i), w = 44 + ((i * 37) % 60); return <path key={i} d={`M${x} -200h${w}L${x + w * 2.6 - 260} 1500H${x - w - 260}Z`} fill={`url(#${id}r)`} opacity={(0.5 + 0.3 * Math.sin(f / 24 + i * 1.8)) * (1 - turbia)} />; })}
  {Array.from({ length: 44 }, (_, i) => <circle key={i} cx={((i * 397) % 1240) - 80 + vive(f, 16, 100, i)} cy={(((i * 611) % 1900) - f * (0.5 + (i % 4) * 0.3) + 5700) % 1900} r={2.5 + (i % 4) * 1.7} fill={i % 3 ? "#fff" : "#FFE9A8"} opacity={0.24 + 0.14 * Math.sin(f / 13 + i)} />)}</g>; };
/** Fondo del canal: lodo, piedras y plantas que se mecen. */
export const Fondo: React.FC<{ f: number; y?: number; lodo?: string; planta?: string; som?: string }> = ({ f, y = 1330, lodo = "#5A3B4E", planta = "#1FA36F", som = "#2C1C34" }) => <g>
  {Array.from({ length: 13 }, (_, i) => { const x = -110 + i * 108 + ((i * 53) % 40), h = 190 + ((i * 97) % 210), b = vive(f, 26, 84, i * 0.8); return <g key={i}><path d={tallo([[x, y + 40], [x + b * 0.3, y - h * 0.5], [x + b, y - h]], 17, 5)} fill={planta} />{Array.from({ length: 6 }, (_, j) => { const u = (j + 1) / 7, px = x + b * u * u, py = y + 30 - h * u; return <path key={j} d={`M${n1(px)} ${n1(py)}q${j % 2 ? 34 : -34} -8 ${j % 2 ? 46 : -46} -40q${j % 2 ? -34 : 34} 4 ${j % 2 ? -46 : 46} 40Z`} fill={j % 3 ? planta : mezclaColor(planta, "#D9F942", 0.35)} />; })}</g>; })}
  <Vol d={`M-300 ${y + 30}C-100 ${y - 14} 180 ${y + 34} 420 ${y + 8}S900 ${y - 10} 1400 ${y + 24}V2400H-300Z`} caja={[-300, y - 20, 1700, 760]} base={lodo} sombra={som} ang={90} desde={0} hasta={0.5} paso={14} />
  {[[90, 34], [300, 22], [690, 28], [955, 40]].map(([x, r], i) => <path key={i} d={mancha(r * 1.5, r, 9, 0.08, i + 2)} transform={`translate(${x} ${y + 34})`} fill={som} stroke={mezclaColor(lodo, "#FFFFFF", 0.3)} strokeWidth={4} />)}</g>;
export const Burbuja: React.FC<{ r: number; op?: number }> = ({ r, op = 1 }) => <g opacity={op}><circle r={r} fill="#DFF9FF" opacity={0.25} /><circle r={r} fill="none" stroke="#F5FEFF" strokeWidth={Math.max(3, r * 0.12)} /><path d={`M${-r * 0.6} ${-r * 0.1}A${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.08} ${-r * 0.6}`} stroke="#fff" strokeWidth={Math.max(3, r * 0.15)} strokeLinecap="round" fill="none" /></g>;
export const Burbujas: React.FC<{ f: number; x: number; y: number; n?: number; alto?: number; ancho?: number }> = ({ f, x, y, n = 8, alto = 500, ancho = 120 }) => <g>{Array.from({ length: n }, (_, i) => { const q = (((f + i * 17) % 70) + 70) % 70 / 70; return <g key={i} transform={`translate(${n1(x + ((i * 53) % ancho) - ancho / 2 + vive(f, 10, 26, i))} ${n1(y - alto * q)})`}><Burbuja r={6 + (i % 4) * 5} op={lim((1 - q) * 3) * 0.9} /></g>; })}</g>;

/* ── huevos y crías ── */
export const Huevo: React.FC<{ f: number; i: number }> = ({ f, i }) => <g><circle r={34} fill="#E9FBFF" opacity={0.42} /><circle r={34} fill="none" stroke="#fff" strokeWidth={4} /><g transform={`rotate(${f * 2 + i * 50})`}><path d="M-14 4Q-2 -16 14 -4Q6 14 -14 4Z" fill="#3A2550" /></g><path d="M-20 -12Q-14 -22 -4 -25" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" /></g>;

/* ── salamandra adulta de tierra (la que sí cambia): sin branquias, manchada ── */
export const Salamandra: React.FC<{ f: number }> = ({ f }) => { const q = vive(f, 1, 30), P: Piel = { ...SILVESTRE, base: "#3B3F5C", som: "#1C1E3A", canto: "#0E1026", claro: "#7E86B8" }; return <g>
  <g transform={`translate(150 40) rotate(${16 * q})`}><Pata p={{ ...P, base: P.som }} s={0.8} /></g><g transform={`translate(-110 40) rotate(${-16 * q})`}><Pata p={{ ...P, base: P.som }} n={5} s={0.8} /></g>
  <Vol d={suave([[350, -20], [330, -66], [262, -84], [196, -64], [90, -76], [-60, -70], [-200, -34], [-340, 22], [-450, 62], [-340, 60], [-200, 44], [-50, 64], [90, 66], [200, 48], [280, 40], [336, 16]])} caja={[-450, -90, 810, 160]} base={P.base} sombra={P.som} canto={P.canto} ang={86} desde={0.4} hasta={1.1}>{[[250, -56, 15], [170, -20, 18], [80, -42, 22], [0, 6, 17], [-70, -36, 20], [-160, 2, 16], [-240, 6, 13], [-320, 34, 10]].map(([x, y, r], i) => <path key={i} d={mancha(r * 1.4, r, 8, 0.12, i + 1)} transform={`translate(${x} ${y})`} fill="#FFC93C" />)}</Vol>
  <circle cx={286} cy={-42} r={15} fill="#10101E" stroke="#FFC93C" strokeWidth={4} /><circle cx={282} cy={-47} r={5} fill="#fff" /><path d="M344 -8Q300 14 250 4" stroke={P.canto} strokeWidth={6} strokeLinecap="round" fill="none" />
  <g transform={`translate(120 44) rotate(${-16 * q})`}><Pata p={P} s={0.88} /></g><g transform={`translate(-146 40) rotate(${16 * q})`}><Pata p={P} n={5} s={0.88} /></g></g>; };

/* ── trajinera: la barca de Xochimilco. Línea de agua en y=0, 620 de largo ── */
export const Trajinera: React.FC<{ f: number }> = ({ f }) => <g>
  {[-190, -64, 64, 190].map((x) => <rect key={x} x={x - 8} y={-206} width={16} height={170} fill="#1FB36B" />)}
  <path d="M-150 -60h300v-34h-300Z" fill="#FFC93C" stroke="#33203F" strokeWidth={5} />{[-110, -30, 50, 120].map((x, i) => <g key={x} transform={`translate(${x} -104)`}><path d="M-20 34V-4Q0 -20 20 -4V34Z" fill={["#2F7BFF", "#EF3A23", "#A28BFF", "#1FB36B"][i]} /><circle cy={-26} r={17} fill="#C98256" /><path d="M-18 -30Q0 -56 18 -30Z" fill="#33203F" /></g>)}
  <path d="M-238 -196Q0 -262 238 -196L226 -168Q0 -228 -226 -168Z" fill="#FF6F91" stroke="#33203F" strokeWidth={6} />
  <path d="M-196 -200C-150 -330 150 -330 196 -200Q0 -250 -196 -200Z" fill="#FFC93C" stroke="#33203F" strokeWidth={6} />{Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.1 + 0.08 * i), x = -Math.cos(a) * 176, y = -212 - Math.sin(a) * 78; return <g key={i} transform={`translate(${x} ${y}) rotate(${vive(f, 8, 40, i)})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-11} rx={8} ry={12} transform={`rotate(${r})`} fill={i % 2 ? "#EF3A23" : "#FF6F91"} />)}<circle r={6} fill="#FFF3B0" /></g>; })}
  <Vol d="M-312 -58H312L262 34H-262Z" caja={[-314, -60, 628, 96]} base="#2F7BFF" sombra="#1B2F9A" canto="#33203F" cantoDy={7} ang={80} desde={0.3} hasta={1}><path d="M-320 -40H320" stroke="#FFC93C" strokeWidth={12} /></Vol></g>;
/** Ahuejote: el árbol delgado que bordea las chinampas. */
export const Ahuejote: React.FC<{ f: number; h: number; i: number }> = ({ f, h, i }) => <g transform={`rotate(${vive(f, 1.4, 90, i)})`}><path d={tallo([[0, 10], [3, -h * 0.4], [0, -h * 0.9]], 22, 8)} fill="#6B4226" /><Vol d={suave([[0, -h], [34, -h * 0.8], [44, -h * 0.5], [30, -h * 0.2], [0, -h * 0.13], [-30, -h * 0.2], [-44, -h * 0.5], [-34, -h * 0.8]])} caja={[-46, -h, 92, h]} base="#2FAF5E" sombra="#0B6B57" canto="#07414A" cantoDx={5} cantoDy={4} ang={20} desde={0.35} hasta={1} /></g>;

/* ── red de pesca con aro ── */
export const Red: React.FC<{ f: number; abre?: number }> = ({ f, abre = 1 }) => { const id = useId("rd"), d = `M-190 0C-178 170 ${-96 * abre} 300 ${vive(f, 12, 50)} 338C${96 * abre} 300 178 170 190 0Z`; return <g><path d="M0 -20L36 -900" stroke="#6B4226" strokeWidth={22} strokeLinecap="round" /><defs><clipPath id={id}><path d={d} /></clipPath></defs><path d={d} fill="#F4EBDD" opacity={0.2} /><g clipPath={`url(#${id})`} stroke="#FFF7E4" strokeWidth={5} opacity={0.9}>{Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${-400 + i * 40} -10l340 400M${400 - i * 40} -10l-340 400`} />)}</g><path d={d} fill="none" stroke="#FFF7E4" strokeWidth={8} /><ellipse rx={192} ry={34} fill="none" stroke="#33203F" strokeWidth={20} /><ellipse rx={192} ry={34} fill="none" stroke="#FFC93C" strokeWidth={11} /></g>; };

/* ── ADN ── */
export const Adn: React.FC<{ f: number; k: number; n?: number }> = ({ f, k, n = 15 }) => <g>{Array.from({ length: n }, (_, i) => { if (i / n > k) return null; const y = (i - (n - 1) / 2) * 34, a = i * 0.55 + f / 11, x = Math.cos(a) * 78, z = Math.sin(a), c = ["#FF6F91", "#FFC93C", "#6FD0FF", "#D9F942"][i % 4]; return <g key={i}><path d={`M${n1(-x)} ${y}L${n1(x)} ${y}`} stroke={c} strokeWidth={11} strokeLinecap="round" /><circle cx={x} cy={y} r={15 + 4 * z} fill="#FFFFFF" stroke="#33203F" strokeWidth={3} /><circle cx={-x} cy={y} r={15 - 4 * z} fill="#F07FA8" stroke="#33203F" strokeWidth={3} /></g>; })}</g>;
export const Onda: React.FC<{ f: number; t0: number; x: number; y: number; c?: string; r?: number }> = ({ f, t0, x, y, c = "#fff", r = 150 }) => { const k = va(f, t0, 18); return f < t0 || k >= 1 ? null : <g transform={`translate(${x} ${y})`} data-qa="deco"><circle r={r * k} fill="none" stroke={c} strokeWidth={12 * (1 - k)} />{Array.from({ length: 10 }, (_, i) => { const a = i * 0.628 + 0.3, q = r * (0.45 + 0.9 * k); return <path key={i} d={`M${n1(Math.cos(a) * q * 0.72)} ${n1(Math.sin(a) * q * 0.72)}L${n1(Math.cos(a) * q)} ${n1(Math.sin(a) * q)}`} stroke={i % 2 ? "#fff" : c} strokeWidth={9 * (1 - k)} strokeLinecap="round" />; })}</g>; };

/* ── la pata por dentro, de cerca: 900 de alto, el corte en y=-120. k = lo que ya creció ── */
const CARNE = suave([[-120, -470], [120, -470], [104, -300], [92, -120], [104, 20], [84, 150], [96, 230], [60, 290], [-60, 290], [-96, 230], [-84, 150], [-104, 20], [-92, -120], [-104, -300]], true, 0.9);
const DEDOS: P2[][] = [[[-62, 250], [-120, 330], [-150, 420]], [[-24, 270], [-46, 380], [-56, 480]], [[24, 270], [44, 380], [54, 476]], [[62, 250], [116, 326], [146, 408]]];
export const PataGrande: React.FC<{ f: number; k: number; hueso: number; musculo: number; nervio: number; p?: Piel }> = ({ f, k, hueso, musculo, nervio, p = ROSADO }) => {
  const id = useId("pg"), y = mezcla(-118, 540, k), D = DEDOS.map((d) => tallo(d, 56, 30)), H = (x: number, y0: number, y1: number, w: number) => `M${x - w} ${y0}q${w} -16 ${2 * w} 0q-6 14 -${w * 0.55} 26V${y1 - 26}q${w * 0.3} 12 ${w * 0.55} 26q-${w} 16 -${2 * w} 0q6 -14 ${w * 0.55} -26V${y0 + 26}q-${w * 0.3} -12 -${w * 0.55} -26Z`;
  const muda = (x0: number) => suave([[x0, -430], [x0 + 26, -330], [x0 + 6, -190], [x0 - 22, -330]]), ray = Math.max(hueso, musculo, nervio);
  return <g><defs><clipPath id={id}><path d={`M-400 -700H400V${n1(y)}Q0 ${n1(y + 46 * Math.sin(Math.PI * lim(k)) + 18)} -400 ${n1(y)}Z`} /></clipPath></defs>
    <g opacity={0.8} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="14 14" strokeDashoffset={-f}><path d={CARNE} />{D.map((d, i) => <path key={i} d={d} />)}</g>
    <g clipPath={`url(#${id})`}>{D.map((d, i) => <g key={i}><path d={d} transform="translate(4 8)" fill={p.canto} /><path d={d} fill={p.base} /></g>)}
      <Vol d={CARNE} caja={[-124, -474, 248, 770]} base={p.base} sombra={p.som} canto={p.canto} ang={14} desde={0.45} hasta={1.05}><path d="M-84 -440Q-66 -220 -72 0Q-70 90 -60 160" stroke={p.claro} strokeWidth={18} strokeLinecap="round" fill="none" opacity={0.8} /></Vol>
      <g opacity={0.62 * ray} fill="#3A1147"><path d={CARNE} />{D.map((d, i) => <path key={i} d={d} />)}</g>
      <g opacity={hueso} fill="#FFF3DC" stroke="#B08A5A" strokeWidth={5}><path d={H(0, -452, -128, 34)} /><path d={H(-34, -92, 164, 22)} /><path d={H(36, -92, 164, 22)} />{[[-50, 200], [-14, 206], [24, 206], [56, 198], [-30, 240], [8, 244], [42, 238]].map(([x, yy], i) => <ellipse key={i} cx={x} cy={yy} rx={16} ry={14} />)}{DEDOS.flatMap((d, i) => [0, 1].map((j) => <path key={`${i}${j}`} d={tallo([[mezcla(d[j][0], d[j + 1][0], 0.12), mezcla(d[j][1], d[j + 1][1], 0.12)], [mezcla(d[j][0], d[j + 1][0], 0.85), mezcla(d[j][1], d[j + 1][1], 0.85)]], 19, 15)} />))}</g>
      <g opacity={musculo} fill="#FF4B6E" stroke="#8F1245" strokeWidth={5}><path d={muda(-62)} /><path d={muda(66)} /><path d={suave([[-74, -96], [-50, 10], [-62, 130], [-92, 10]])} /><path d={suave([[74, -96], [92, 10], [64, 130], [52, 10]])} />{[-62, 66].map((x) => <path key={x} d={`M${x - 6} -390Q${x + 6} -310 ${x} -220M${x + 10} -380Q${x + 16} -310 ${x + 8} -240`} stroke="#FFC2CE" strokeWidth={5} fill="none" />)}</g>
      <g opacity={nervio} fill="none" strokeLinecap="round"><path d="M10 -480C-26 -320 30 -200 2 -60S0 120 0 190M0 190Q-40 240 -62 300T-146 416M0 190Q-20 260 -40 340T-54 470M0 190Q24 260 38 340T52 468M0 190Q44 240 62 300T142 404" stroke="#7A4B00" strokeWidth={14} /><path d="M10 -480C-26 -320 30 -200 2 -60S0 120 0 190M0 190Q-40 240 -62 300T-146 416M0 190Q-20 260 -40 340T-54 470M0 190Q24 260 38 340T52 468M0 190Q44 240 62 300T142 404" stroke="#FFE14D" strokeWidth={8} />{[0, 1, 2, 3].map((i) => <circle key={i} cy={-460 + ((f * 16 + i * 165) % 650)} cx={0} r={11} fill="#fff" />)}</g></g>
    {k < 0.99 && k > 0 && <g>{Array.from({ length: 15 }, (_, i) => { const x = -86 + ((i * 47) % 172); return <circle key={i} cx={x * (k > 0.68 ? 1.4 : 1)} cy={y + 8 - Math.abs(x) * 0.12 + vive(f, 7, 14, i)} r={12 + (i % 3) * 5} fill={i % 3 ? "#D9F942" : "#F5FFB0"} stroke="#5B7A10" strokeWidth={3} />; })}</g>}
    {k <= 0 && <ellipse cy={-114} rx={92} ry={20} fill="#D8385E" stroke={p.canto} strokeWidth={5} />}</g>;
};
