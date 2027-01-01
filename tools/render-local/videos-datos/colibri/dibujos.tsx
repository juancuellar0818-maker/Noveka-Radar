// Ilustraciones de ESTE video (colibrí negro andino, Metallura phoebe). Dibujadas desde cero en SVG; no se reutilizan en otro.
import React from "react";
import { C, Capa, Trama, Vol, azar, lim, mancha, mezcla, mezclaColor, suave, tallo, useId, va, vive } from "@kit/base";
export type P2 = [number, number];
const n1 = (x: number) => x.toFixed(1);

/* ── plumaje: vivo y helado ── */
const VIVO = { base: "#5A48A6", som: "#33266F", canto: "#150E33", claro: "#A695EE", gola: "#1FE3B5", golaS: "#0A8C86", cola: "#FF9A3C", colaS: "#B9481C" };
const HELADO = { base: "#7F97C2", som: "#4F6392", canto: "#1E2850", claro: "#DCEBFF", gola: "#9AD3DA", golaS: "#5F93A6", cola: "#B9BED2", colaS: "#727A9C" };
export type Tono = typeof VIVO;
export const tono = (k: number): Tono => Object.fromEntries(Object.keys(VIVO).map((q) => [q, mezclaColor((VIVO as any)[q], (HELADO as any)[q], k)])) as Tono;

/* ── de lado: cabeza a la derecha, centro 0,0, unos 760 de la cola al pico ── */
export const CUERPO = suave([[-184, 8], [-112, -50], [-10, -82], [78, -88], [124, -112], [178, -126], [230, -108], [252, -66], [238, -26], [200, 4], [158, 40], [84, 78], [-10, 82], [-104, 52]]);
const GOLA = suave([[240, -40], [230, -8], [190, 30], [136, 52], [122, 22], [150, -8], [196, -28]]);
const PLIEGUE = suave([[96, -44], [44, -78], [-70, -62], [-200, -6], [-286, 44], [-196, 44], [-70, 38], [40, 22], [92, -6]]);
const ALA = suave([[-22, 8], [-50, -80], [-56, -190], [-20, -310], [14, -350], [36, -300], [44, -180], [38, -70], [26, 6]]);
const Hoja: React.FC<{ t: Tono; op?: number }> = ({ t, op = 1 }) => <g opacity={op}><path d={ALA} transform="translate(5 5)" fill={t.canto} /><path d={ALA} fill={t.som} stroke={t.canto} strokeWidth={4} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-8 + i * 5} -30Q${-34 + i * 15} -150 ${-26 + i * 13} ${-262 - (i % 3) * 20}`} stroke={t.claro} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.55} />)}</g>;
export const Aleteo: React.FC<{ f: number; t: Tono; a0?: number; a1?: number; fase?: number; s?: number }> = ({ f, t, a0 = -74, a1 = 46, fase = 0, s = 1 }) => { const an = (q: number) => mezcla(a0, a1, 0.5 + 0.5 * Math.sin((2 * Math.PI * q) / 8 + fase)), p = (g: number, R: number) => `${n1(Math.sin((g * Math.PI) / 180) * R)} ${n1(-Math.cos((g * Math.PI) / 180) * R)}`; return <g transform={`scale(${s})`}>
  <path d={`M0 0L${p(a0 - 6, 338)}A338 338 0 0 1 ${p(a1 + 6, 338)}Z`} fill={t.claro} opacity={0.2} />{[2, 1].map((k) => <g key={k} transform={`rotate(${n1(an(f - k * 0.8))})`}><Hoja t={t} op={0.2 + 0.1 * (2 - k)} /></g>)}<g transform={`rotate(${n1(an(f))})`}><Hoja t={t} op={0.94} /></g></g>; };
const PL = (() => { const r = azar(7), o: number[][] = []; for (let i = 0; i < 70; i++) o.push([-170 + r() * 400, -100 + r() * 170, 7 + r() * 7]); return o; })();
const ESC = (() => { const o: number[][] = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) o.push([120 + i * 15 + (j % 2) * 7, -36 + j * 14]); return o; })();

export const Colibri: React.FC<{ f: number; vuela?: boolean; frio?: number; ojo?: number; pico?: number; esponja?: number; rayos?: number; dentro?: React.ReactNode; borde?: string; fase?: number; patas?: boolean }> = ({ f, vuela, frio = 0, ojo = 1, pico = 0, esponja = 0, rayos = 0, dentro, borde, fase = 0, patas }) => {
  const t = tono(frio), osc = { ...t, som: t.canto, claro: t.base }, id = useId("co");
  return <g>
    {vuela && <g transform="translate(86 -62)"><Aleteo f={f} t={osc} a0={-50} a1={64} fase={0.5 + fase} s={0.9} /></g>}
    {[0, 1, 2, 3, 4].map((i) => { const r = (i - 2) * 8 + vive(f, vuela ? 3 : 0.6, 22, i * 0.4), L = 210 + Math.abs(i - 2) * 16; return <g key={i} transform={`translate(-158 12) rotate(${n1(r - 3)})`}><path d={tallo([[10, 0], [-L * 0.5, 0], [-L, 0]], 34, 46)} fill={i % 2 ? t.cola : mezclaColor(t.cola, t.colaS, 0.45)} stroke={t.canto} strokeWidth={4} /><path d={`M0 0H${-L + 16}`} stroke={t.colaS} strokeWidth={4} /></g>; })}
    {patas && <g stroke={t.canto} strokeWidth={11} strokeLinecap="round" fill="none"><path d="M6 66L44 92M40 62L76 84" /></g>}
    <g transform={`scale(1 ${1 + 0.13 * esponja})`}>
      <path d={suave([[244, -76], [320, -84], [424, -88], [424, -84], [320, -70], [246, -58]])} transform={`rotate(${-pico * 7} 246 -66)`} fill="#2B2440" stroke="#0D0A1C" strokeWidth={4} />
      <path d={suave([[244, -64], [320, -72], [418, -82], [418, -78], [320, -60], [244, -50]])} transform={`rotate(${pico * 8} 246 -60)`} fill="#3E3560" stroke="#0D0A1C" strokeWidth={3} />
      <Vol d={CUERPO} caja={[-190, -130, 446, 220]} base={t.base} sombra={t.som} canto={t.canto} cantoDy={9} ang={74} desde={0.42} hasta={1.08} borde={borde} bordeW={6}>
        {PL.map(([x, y, r], i) => <path key={i} d={`M${n1(x - r)} ${n1(y)}q${n1(r)} ${n1(r)} ${n1(2 * r)} 0`} stroke={i % 3 ? t.som : t.claro} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6} />)}
        <path d="M60 -72Q120 -94 176 -112T240 -90" stroke={t.claro} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.75} />
        <defs><clipPath id={id}><path d={GOLA} /></clipPath></defs><path d={GOLA} fill={t.golaS} /><g clipPath={`url(#${id})`}>{ESC.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7.6} fill={i % 4 ? t.gola : mezclaColor(t.gola, "#FFFFFF", 0.5)} opacity={0.72 + 0.28 * Math.sin(f / 9 + i * 0.7)} />)}</g>
        {rayos > 0 && <path d={CUERPO} fill="#1A0F46" opacity={0.74 * rayos} />}</Vol>
      {dentro}
      <ellipse cx={164} cy={-72} rx={9} ry={12} fill="#fff" transform="rotate(20 164 -72)" />
      <circle cx={202} cy={-76} r={20} fill={t.canto} />{ojo > 0.08 ? <g transform={`translate(202 -76) scale(1 ${lim(ojo)})`}><circle r={16} fill="#0C0818" /><circle cx={5} cy={-6} r={6} fill="#fff" /><circle cx={-5} cy={6} r={3} fill="#fff" opacity={0.7} /></g> : <path d="M186 -78Q202 -64 218 -76" stroke={t.claro} strokeWidth={6} strokeLinecap="round" fill="none" />}
    </g>
    {vuela ? <g transform="translate(60 -40)" opacity={1 - 0.62 * rayos}><Aleteo f={f} t={t} fase={fase} /></g> : <g opacity={1 - 0.75 * rayos}><path d={PLIEGUE} transform="translate(3 8)" fill={t.canto} /><path d={PLIEGUE} fill={t.som} stroke={borde ?? t.canto} strokeWidth={4} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${56 - i * 14} ${-44 + i * 16}Q${-60 - i * 10} ${-34 + i * 15} ${-210 + i * 26} ${22 + i * 5}`} stroke={t.claro} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.5} />)}</g>}
  </g>;
};
/** Escarcha sobre la espalda y el pico del ave posada (mismas coordenadas que Colibri). */
export const Escarcha: React.FC<{ f: number; k: number }> = ({ f, k }) => <g fill="#F4FBFF" opacity={k}><path d={suave([[250, -100], [300, -96], [380, -98], [384, -88], [300, -86], [246, -84]])} /><path d={suave([[-120, -56], [-10, -94], [80, -100], [130, -124], [180, -138], [226, -120], [200, -112], [150, -104], [90, -76], [20, -74], [-60, -52]])} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2Z" transform={`translate(${-130 + i * 30} ${-20 + ((i * 47) % 70) - 20}) scale(${n1(0.7 + 0.5 * Math.sin(f / 10 + i * 1.7))})`} />)}</g>;

/* ── de frente, mirando a la cámara. Cabeza en 0,0; pico hacia quien mira. habla y toca de 0 a 1 ── */
const CAB = suave([[-138, 14], [-128, -70], [-74, -128], [0, -146], [74, -128], [128, -70], [138, 14], [104, 92], [0, 122], [-104, 92]]);
const PANZA = suave([[-92, 60], [92, 60], [134, 170], [116, 300], [50, 376], [-50, 376], [-116, 300], [-134, 170]]);
const BABERO = suave([[-118, 62], [-60, 40], [0, 34], [60, 40], [118, 62], [112, 136], [62, 196], [0, 216], [-62, 196], [-112, 136]]);
export const Frente: React.FC<{ f: number; habla?: number; toca?: number; mira?: P2; parpadeo?: number }> = ({ f, habla = 0, toca = 0, mira = [0, 0], parpadeo = 0 }) => {
  const t = VIVO, id = useId("fr"), L = 196 + 60 * toca, w = 42 + 16 * toca, ab = 13 * habla;
  return <g>
    {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(0 330) rotate(${(i - 2) * 15 + vive(f, 3, 24, i)})`}><path d={tallo([[0, 0], [0, 90], [0, 176 + Math.abs(i - 2) * 12]], 36, 52)} fill={i % 2 ? t.cola : mezclaColor(t.cola, t.colaS, 0.45)} stroke={t.canto} strokeWidth={4} /></g>)}
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 88} 128) scale(${s} 1)`}><Aleteo f={f} t={t} a0={34} a1={122} s={1.04} /></g>)}
    <Vol d={PANZA} caja={[-136, 50, 272, 330]} base={t.base} sombra={t.som} canto={t.canto} ang={80} desde={0.4} hasta={1.1}>{Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${-112 + ((i * 53) % 220)} ${180 + ((i * 37) % 180)}q9 10 18 0`} stroke={i % 3 ? t.som : t.claro} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />)}</Vol>
    {[-1, 1].map((s) => <path key={s} d={`M${s * 34} 360q${s * 6} 26 ${s * 2} 40m0 0l${-12 * s} 12m${12 * s} -12l${14 * s} 10`} stroke={t.canto} strokeWidth={9} strokeLinecap="round" fill="none" />)}
    <defs><clipPath id={id}><path d={BABERO} /></clipPath></defs>
    <Vol d={CAB} caja={[-152, -154, 304, 284]} base={t.base} sombra={t.som} canto={t.canto} ang={76} desde={0.46} hasta={1.12}><path d="M-104 -84Q-50 -128 34 -126" stroke={t.claro} strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.8} />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${-84 + ((i * 41) % 168)} ${-112 + ((i * 29) % 66)}q8 9 16 0`} stroke={t.som} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8} />)}</Vol>
    <path d={BABERO} fill={t.golaS} stroke={t.canto} strokeWidth={5} /><g clipPath={`url(#${id})`}>{Array.from({ length: 12 * 17 }, (_, i) => { const j = Math.floor(i / 17), x = -128 + (i % 17) * 16 + (j % 2) * 8, y = 42 + j * 15; return <circle key={i} cx={x} cy={y} r={8.2} fill={i % 5 ? t.gola : "#A8FFE6"} opacity={0.7 + 0.3 * Math.sin(f / 7 + x / 30 + j * 0.6)} />; })}</g>
    {[-1, 1].map((s) => <g key={s}><ellipse cx={s * 136} cy={-4} rx={9} ry={15} fill="#fff" /><g transform={`translate(${s * 82} -22)`}><circle r={41} fill={t.canto} /><g transform={`scale(1 ${n1(1 - 0.94 * parpadeo)})`}><circle r={35} fill="#FFF7E6" /><circle cx={mira[0] * 8} cy={mira[1] * 8} r={25} fill="#0C0818" /><circle cx={9 + mira[0] * 8} cy={-10 + mira[1] * 8} r={9} fill="#fff" /><circle cx={-8 + mira[0] * 8} cy={9 + mira[1] * 8} r={4.5} fill="#fff" opacity={0.8} /></g></g><path d={`M${s * 46} ${-76 - 12 * habla}Q${s * 84} ${-92 - 14 * habla} ${s * 120} ${-68 - 8 * habla}`} stroke={t.canto} strokeWidth={10} strokeLinecap="round" fill="none" /></g>)}
    {habla > 0.05 && <path d={suave([[-w * 0.42, 34], [w * 0.42, 34], [9 + ab, 26 + L * 0.72], [0, 30 + L * 0.8], [-9 - ab, 26 + L * 0.72]])} fill="#C23A5C" />}
    <g transform={`rotate(${ab * 0.55} 0 30)`}><path d={tallo([[3, 34], [5, 34 + L * 0.5], [4, 30 + L * 0.94]], w * 0.72, 15 + 12 * toca)} fill="#3E3560" stroke="#0D0A1C" strokeWidth={4} /></g>
    <g transform={`rotate(${-ab * 0.55} 0 20)`}><path d={tallo([[0, 14], [0, 14 + L * 0.5], [0, 14 + L]], w, 17 + 16 * toca)} fill="#4A3F7C" stroke="#0D0A1C" strokeWidth={6} /><path d={`M-9 28L-4 ${L * 0.84}`} stroke="#B9AEEA" strokeWidth={8} strokeLinecap="round" /><path d="M-9 46l3 15M10 46l-3 15" stroke="#0D0A1C" strokeWidth={5} strokeLinecap="round" /></g><path d={suave([[-34, 12], [0, -8], [34, 12], [24, 32], [0, 24], [-24, 32]])} fill={t.som} stroke={t.canto} strokeWidth={4} />
  </g>;
};

/* ── corazón; `p` 0–1 es la fase del latido ── */
export const Corazon: React.FC<{ p: number; s?: number; frio?: number }> = ({ p, s = 1, frio = 0 }) => { const b = 1 + 0.15 * Math.exp(-Math.pow((p - 0.2) / 0.11, 2)) + 0.07 * Math.exp(-Math.pow((p - 0.5) / 0.1, 2)), c = (a: string, d: string) => mezclaColor(a, d, frio), V = suave([[-64, -30], [-26, -50], [4, -32], [36, -50], [68, -24], [60, 26], [22, 74], [-4, 92], [-40, 58], [-64, 14]]); return <g transform={`scale(${n1(s * b * 100) as any / 100})`}>
  <path d="M-18 -40C-20 -76 -42 -88 -64 -88M8 -40C6 -84 30 -98 58 -92M24 -42C32 -66 52 -70 72 -64" stroke={c("#8F1245", "#34407A")} strokeWidth={17} strokeLinecap="round" fill="none" />
  <Vol d={V} caja={[-68, -54, 140, 150]} base={c("#FF4B6E", "#8BA6DC")} sombra={c("#B81C4C", "#4B62A4")} canto={c("#7E1640", "#232E62")} ang={56} desde={0.42} hasta={1.05} paso={9}><path d="M-46 -14Q-44 24 -18 52" stroke={c("#FFC2CE", "#E6F0FF")} strokeWidth={11} strokeLinecap="round" fill="none" /><path d="M6 -28Q16 20 2 76" stroke={c("#B81C4C", "#4B62A4")} strokeWidth={6} fill="none" /></Vol></g>; };

/* ── cantuta: la flor nacional del Perú. Tubo con la boca en 0,0 (mira a la izquierda) y 250 de largo ── */
export const Cantuta: React.FC<{ f: number; fase?: number; corte?: number; nectar?: number }> = ({ f, fase = 0, corte = 0, nectar = 1 }) => { const tubo = suave([[0, -42], [60, -34], [150, -28], [232, -30], [254, 0], [232, 30], [150, 28], [60, 34], [0, 42]]); return <g transform={`rotate(${vive(f, 1.6, 70, fase)} 250 0)`}>
  <path d="M244 0Q300 -26 350 -84" stroke="#1F7A4C" strokeWidth={13} strokeLinecap="round" fill="none" />
  {[-1, 1].map((s) => <path key={s} d={suave([[14, s * 30], [-12, s * 54], [-62, s * 96], [-74, s * 74], [-46, s * 34], [-6, s * 10]])} fill={s < 0 ? "#FF6F91" : "#E83A66"} stroke="#8F1240" strokeWidth={4} />)}
  <Vol d={tubo} caja={[0, -44, 256, 88]} base="#F23B5F" sombra="#FFC93C" canto="#8F1240" cantoDy={7} ang={0} desde={0.45} hasta={1.1}><path d="M10 -24Q120 -18 230 -18" stroke="#FFC2CE" strokeWidth={8} strokeLinecap="round" fill="none" /></Vol>
  {corte > 0 && <g opacity={corte}><path d={suave([[6, -28], [70, -20], [150, -16], [226, -18], [240, 0], [226, 18], [150, 16], [70, 20], [6, 28]])} fill="#5E0F34" /><path d={suave([[mezcla(236, 128, nectar), 0], [mezcla(236, 150, nectar), -13], [226, -16], [239, 0], [226, 16], [mezcla(236, 150, nectar), 13]])} fill="#FFC93C" /><path d="M170 -6h34" stroke="#FFF3B0" strokeWidth={5} strokeLinecap="round" opacity={nectar} /></g>}
  <path d={suave([[-30, -12], [-44, 4], [-30, 18], [0, 12], [4, -6]])} fill="#FF8FA6" stroke="#8F1240" strokeWidth={4} />
  <path d={suave([[222, -36], [262, -26], [276, 0], [262, 26], [222, 36], [234, 0]])} fill="#2FA36B" stroke="#0B5A3C" strokeWidth={4} /></g>; };

/* ── rama de queñoa con la corteza que se pela ── */
export const Rama: React.FC<{ f: number; y?: number; hielo?: number; noche?: number }> = ({ f, y = 0, hielo = 0, noche = 0 }) => { const q = (a: string, b: string) => mezclaColor(a, b, noche), d = tallo([[-700, 70], [-300, 26], [60, 0], [420, 24], [800, -40]], 64, 40); return <g transform={`translate(0 ${y})`}>
  {[[-380, -1], [-190, 1], [330, -1], [470, 1]].map(([x, s], i) => <g key={i} transform={`translate(${x} ${s * 18 + 16}) rotate(${vive(f, 2, 60, i)})`}><path d={tallo([[0, 0], [26, s * 54], [66, s * 96]], 16, 7)} fill={q("#8A4A34", "#4A3358")} />{[0, 1, 2, 3, 4].map((j) => <ellipse key={j} cx={20 + j * 14} cy={s * (36 + j * 18) + (j % 2 ? 16 : -16)} rx={27} ry={12} transform={`rotate(${s * (j % 2 ? 62 : 10)} ${20 + j * 14} ${s * (36 + j * 18) + (j % 2 ? 16 : -16)})`} fill={j % 2 ? q("#2FA36B", "#2C6B84") : q("#1F7A4C", "#1E4C6C")} stroke={q("#0B4F3E", "#122A48")} strokeWidth={3} />)}</g>)}
  <Vol d={d} caja={[-700, -60, 1500, 170]} base={q("#B5603C", "#6A4870")} sombra={q("#6B2F26", "#382550")} canto={q("#3A1A1E", "#170F30")} ang={88} desde={0.35} hasta={1}>{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${-660 + i * 62} ${-14 + ((i * 31) % 60)}q26 -12 52 2`} stroke={q("#E59A6A", "#9A78A4")} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} />)}</Vol>
  {hielo > 0 && <g opacity={hielo}><path d={suave([[-700, 36], [-480, 20], [-300, -6], [-100, -22], [60, -34], [260, -22], [420, -4], [620, -30], [800, -64], [800, -52], [620, -10], [430, 14], [250, -2], [60, -12], [-90, -4], [-290, 14], [-480, 36], [-700, 56]], true, 0.8)} fill="#EAF6FF" />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${-520 + i * 92} 26l9 ${34 + ((i * 37) % 40)}l9 ${-34 - ((i * 37) % 40)}Z`} fill="#CFE8FF" />)}</g>}</g>; };

/* ── los Andes: cielo, nevados y pajonal. Paletas por hora, se pueden mezclar ── */
const HORAS = {
  noche: { c: ["#0B1246", "#22338E", "#5A5FD6"], lejos: "#3A4AA8", lejosS: "#26327E", nieve: "#C9DAFF", medio: "#1F2B72", cerca: "#111848", pasto: "#26357A", trama: "#0A0F35", sol: 0, est: 1 },
  dia: { c: ["#1E8FE0", "#6FD0FF", "#FFE9B8"], lejos: "#7C93D8", lejosS: "#5468B8", nieve: "#FFFFFF", medio: "#3E9C7A", cerca: "#1F7A4C", pasto: "#E2B64A", trama: "#2F7BFF", sol: 1, est: 0 },
  alba: { c: ["#4B3CA8", "#F2789A", "#FFC46B"], lejos: "#A25AA8", lejosS: "#6E3A8E", nieve: "#FFE3CF", medio: "#6A3A7E", cerca: "#3A2050", pasto: "#E88A4A", trama: "#5A2E94", sol: 0.5, est: 0.15 },
};
type Hora = keyof typeof HORAS;
const PICOS = [[40, 830, 330], [330, 690, 380], [660, 770, 320], [930, 640, 400], [1210, 800, 330]];
export const Andes: React.FC<{ f: number; cam: any; a: Hora; b?: Hora; k?: number; astro?: P2 }> = ({ f, cam, a, b = a, k = 0, astro = [820, 640] }) => {
  const A = HORAS[a], B = HORAS[b], q = (x: keyof typeof A) => mezclaColor(A[x] as string, B[x] as string, k), id = useId("an"), sol = mezcla(A.sol, B.sol, k), est = mezcla(A.est, B.est, k);
  return <g data-fondo={1}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1250">{[0, 1, 2].map((i) => <stop key={i} offset={i * 0.5} stopColor={mezclaColor(A.c[i], B.c[i], k)} />)}</linearGradient></defs><rect x={-400} y={-400} width={1900} height={2800} fill={`url(#${id})`} />
    <Trama caja={[-20, 0, 1120, 1200]} color={q("trama")} op={0.4} paso={14} g={{ ang: 90, desde: 900, hasta: 100, max: 0.8 }} />
    {est > 0.02 && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(i * 397) % 1080} cy={(i * 241) % 860} r={1.8 + (i % 4)} fill="#fff" opacity={est * (0.5 + 0.35 * Math.sin(f / 16 + i * 1.3))} />)}
    <Capa cam={cam} p={0.3}><circle cx={astro[0]} cy={astro[1]} r={150} fill={sol > 0.3 ? "#FFF3B0" : "#C9DAFF"} opacity={0.22} /><circle cx={astro[0]} cy={astro[1]} r={84} fill={mezclaColor("#F4F2FF", "#FFF0A8", lim(sol * 2))} />{sol < 0.3 && <g fill="#C7CCF2"><circle cx={astro[0] - 26} cy={astro[1] - 16} r={16} /><circle cx={astro[0] + 28} cy={astro[1] + 22} r={22} /><circle cx={astro[0] + 20} cy={astro[1] - 36} r={9} /></g>}</Capa>
    <Capa cam={cam} p={0.45}>{PICOS.map(([x, y, w], i) => <g key={i} transform={`translate(${x} ${y})`}><path d={`M0 0L${w * 0.3} 130L${w * 0.44} 210L${w} 660H${-w}L${-w * 0.5} 250L${-w * 0.28} 150Z`} fill={q("lejos")} /><path d={`M0 0L${w * 0.3} 130L${w * 0.44} 210L${w} 660H${w * 0.1}L${w * 0.16} 300L${-10} 170Z`} fill={q("lejosS")} /><path d={`M0 0L${w * 0.3} 130L${w * 0.36} 164L${w * 0.2} 140L${w * 0.12} 200L0 142L${-w * 0.1} 212L${-w * 0.18} 150L${-w * 0.34} 176L${-w * 0.28} 150Z`} fill={q("nieve")} /></g>)}</Capa>
    <Capa cam={cam} p={0.65}><path d="M-400 1180C-200 1060 0 1150 180 1090S520 1010 720 1100S1060 1030 1500 1130V2400H-400Z" fill={q("medio")} /><Trama caja={[-100, 1020, 1300, 700]} color={q("cerca")} op={0.7} g={{ ang: 90, desde: 1060, hasta: 1480, max: 0.9 }} /></Capa>
    <Capa cam={cam} p={0.85}><path d="M-400 1400C-100 1330 240 1400 560 1352S1100 1380 1500 1340V2500H-400Z" fill={q("cerca")} />{Array.from({ length: 30 }, (_, i) => { const x = -120 + i * 46, y = 1400 + ((i * 53) % 130), o = vive(f, 12, 50, i * 0.6); return <path key={i} d={`M${x} ${y}q${-16 + o} -44 ${-34 + o} -76M${x} ${y}q${o * 0.6} -60 ${o} -100M${x} ${y}q${16 + o} -44 ${32 + o} -72`} stroke={q("pasto")} strokeWidth={7} strokeLinecap="round" fill="none" />; })}</Capa></g>;
};
export const Nieve: React.FC<{ f: number; n?: number; op?: number }> = ({ f, n = 46, op = 1 }) => <g fill="#fff" opacity={op} data-qa="deco">{Array.from({ length: n }, (_, i) => { const y = ((i * 311 + f * (3 + (i % 4))) % 1960) - 20, x = ((i * 433) % 1120) - 20 + vive(f, 26, 80, i); return <circle key={i} cx={n1(x)} cy={n1(y)} r={3 + (i % 4) * 2} opacity={0.5 + (i % 3) * 0.15} />; })}</g>;

/* ── termómetro: base en 0,0 y 520 de alto. k = nivel ── */
export const Termometro: React.FC<{ f: number; k: number; c?: string }> = ({ f, k, c = "#6FD0FF" }) => { const h = mezcla(40, 420, k); return <g><path d="M-44 -500a44 44 0 0 1 88 0V-52a74 74 0 1 1 -88 0Z" transform="translate(5 9)" fill="#0B1030" /><path d="M-44 -500a44 44 0 0 1 88 0V-52a74 74 0 1 1 -88 0Z" fill="#F4F8FF" stroke="#16205A" strokeWidth={8} /><circle r={52} cy={8} fill={c} /><path d={`M-20 0V${n1(-h - 30)}a20 20 0 0 1 40 0V0Z`} fill={c} /><path d={`M-30 -2A34 34 0 0 1 -6 ${-30 + vive(f, 1, 30)}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i % 2 ? 24 : 14} ${-100 - i * 48}H42`} stroke="#16205A" strokeWidth={6} />)}</g>; };

/* ── la nevera abierta: 760 × 900, centro 0,0. El colibrí va en la repisa del medio (y = 110) ── */
export const Nevera: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => <g>
  <path d="M330 -470L520 -520V540L330 470Z" fill="#B9CBE8" stroke="#16205A" strokeWidth={8} /><path d="M360 -430L496 -466V-200L360 -190Z" fill="#DCE8FA" stroke="#16205A" strokeWidth={5} />{[0, 1].map((i) => <g key={i} transform={`translate(${396 + i * 56} -230)`}><path d="M-20 0V-76Q-20 -96 -10 -100V-124H10V-100Q20 -96 20 -76V0Z" fill={["#EF3A23", "#FFC93C"][i]} stroke="#16205A" strokeWidth={4} /></g>)}
  <rect x={-400} y={-480} width={740} height={960} rx={44} fill="#E9F1FF" stroke="#16205A" strokeWidth={10} /><rect x={-352} y={-434} width={644} height={868} rx={22} fill="#A9D2FF" /><Trama caja={[-352, -434, 644, 868]} color="#5E93E6" g={{ ang: 70, desde: -200, hasta: 520, max: 0.8 }} /><path d="M-352 -434H292L190 -250H-250Z" fill="#fff" opacity={0.55 + 0.05 * Math.sin(f / 20)} />
  {[-200, 150].map((y) => <g key={y}><path d={`M-352 ${y}H292V${y + 20}H-352Z`} fill="#F7FBFF" stroke="#5E83C8" strokeWidth={4} /></g>)}
  <g transform="translate(-250 -200)"><path d="M-52 0V-130L-30 -176H30L52 -130V0Z" fill="#fff" stroke="#16205A" strokeWidth={6} /><path d="M-52 -96H52V-44H-52Z" fill="#2F7BFF" /></g>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-110 + i * 58} cy={-232} rx={27} ry={34} fill={i % 2 ? "#F7E3CB" : "#F0CDA6"} stroke="#16205A" strokeWidth={5} />)}<g transform="translate(200 -240)"><circle r={42} fill="#EF3A23" stroke="#16205A" strokeWidth={5} /><path d="M-18 -40Q0 -58 18 -40" stroke="#1F7A4C" strokeWidth={10} fill="none" /></g>
  <rect x={-330} y={250} width={600} height={164} rx={18} fill="#D8EBFF" stroke="#5E83C8" strokeWidth={6} opacity={0.95} />{[[-240, "#1FB36B"], [-130, "#8DEB6E"], [-20, "#FF9A2E"], [90, "#1FB36B"], [190, "#EF3A23"]].map(([x, c], i) => <path key={i} d={mancha(50, 44, 9, 0.06, i + 3)} transform={`translate(${x} 336)`} fill={c as string} stroke="#16205A" strokeWidth={5} />)}<path d="M-330 282H270" stroke="#fff" strokeWidth={10} opacity={0.7} />
  {children}
  {Array.from({ length: 7 }, (_, i) => { const u = ((f * 0.9 + i * 22) % 130) / 130; return <ellipse key={i} cx={-300 + i * 100 + vive(f, 14, 50, i)} cy={430 + u * 130} rx={70 + u * 50} ry={22} fill="#fff" opacity={0.34 * Math.sin(Math.PI * u)} data-qa="deco" />; })}</g>;

/* ── onda de golpe ── */
export const Onda: React.FC<{ f: number; t0: number; x: number; y: number; c?: string; r?: number }> = ({ f, t0, x, y, c = "#fff", r = 150 }) => { const k = va(f, t0, 18); return f < t0 || k >= 1 ? null : <g transform={`translate(${x} ${y})`} data-qa="deco"><circle r={r * k} fill="none" stroke={c} strokeWidth={12 * (1 - k)} />{Array.from({ length: 10 }, (_, i) => { const a = i * 0.628 + 0.3, q = r * (0.45 + 0.9 * k); return <path key={i} d={`M${n1(Math.cos(a) * q * 0.72)} ${n1(Math.sin(a) * q * 0.72)}L${n1(Math.cos(a) * q)} ${n1(Math.sin(a) * q)}`} stroke={i % 2 ? "#fff" : c} strokeWidth={9 * (1 - k)} strokeLinecap="round" />; })}</g>; };
