// Reparto de "Las sillas de la portería". Personajes propios, dibujados para esta historia.
import React from "react";
import { suave, vive } from "@kit/base";
import { O, Tipo, Dibujo } from "@kit/personaje";
import { mz, TINTA } from "@kit/mundo";
const pt = (p: number[][], c = true) => suave(p as any, c);
export const F: React.FC<{ d: string; f: string; w?: number; t?: string }> = ({ d, f, w = O, t }) => <path d={d} fill={f} stroke={TINTA} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" transform={t} />;
export const T: React.FC<{ d: string; c?: string; w?: number; o?: number }> = ({ d, c = TINTA, w = 8, o }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
const luzPelo = (x: number, y: number) => <T d={`M${x} ${y}q16 -30 50 -38`} c="#fff" w={11} o={0.4} />;

/* ── Don Hernán: gorra de celador, bigote, camisa azul claro, corbata y placa ── */
const azul = "#26367C", oro = "#FFC93C", hPelo = "#4A4458";
export const HERNAN: Tipo = {
  piel: "#B0703F", pelo: "#352B3C", camisa: "#A9CDF6", manga: 0.5, pant: "#26367C", zap: "#241A2E", an: 110, panza: 22, ojos: "#4A2413", nariz: 1.3, cejas: 1.35, semilla: 4,
  cara: ({ L, vista, g }) => { if (vista === "e") return null; if (vista === "p") return <F d={pt([[146, 60], [116, 50], [90, 62], [84, 82], [118, 76], [146, 74]])} f={L("#352B3C")} w={8} />; const x = g * 74, k = 1 - 0.12 * Math.abs(g); return <F d={pt([[x, 50], [x + 30 * k, 44], [x + 58 * k, 56], [x + 68 * k, 78], [x + 34 * k, 72], [x, 66], [x - 34 * k, 72], [x - 68 * k, 78], [x - 58 * k, 56], [x - 30 * k, 44]])} f={L("#352B3C")} w={8} />; },
  delante: ({ L, vista, g }) => {
    const a = L(azul), s = L(mz(azul, "#0A0626", 0.45)), h = L(hPelo), x = g * 46;
    if (vista === "e") return <><F d={pt([[-154, -60], [154, -60], [156, 40], [96, 104], [0, 116], [-96, 104], [-156, 40]])} f={h} /><F d={pt([[-178, -124], [-140, -206], [0, -228], [140, -206], [178, -124], [160, -76], [0, -66], [-160, -76]])} f={a} /><T d="M-156 -94Q0 -76 156 -94" c={L(oro)} w={10} /></>;
    if (vista === "p") return <><F d={pt([[-60, -80], [-140, -90], [-160, -10], [-128, 66], [-84, 50], [-62, -10]])} f={h} /><F d={pt([[-172, -120], [-130, -204], [20, -226], [140, -190], [156, -120], [120, -84], [-60, -78], [-158, -80]])} f={a} /><F d={pt([[60, -104], [150, -112], [218, -78], [206, -62], [130, -72], [70, -78]])} f={s} w={10} /><T d="M-150 -100Q0 -92 136 -106" c={L(oro)} w={9} /></>;
    return <>{[-1, 1].map((k) => <F key={k} d={pt([[k * 150 + g * 26 - k * 10, -92], [k * 168 + g * 26, -50], [k * 160 + g * 26, 4], [k * 142 + g * 26, -10], [k * 134 + g * 26, -60]])} f={h} w={10} />)}
      <F d={pt([[-180, -134], [-142, -214], [x * 0.4, -238], [142, -214], [180, -134], [152, -92], [x, -104], [-152, -92]])} f={a} /><T d="M-126 -178q18 -26 60 -32" c="#fff" w={11} o={0.35} />
      <T d={`M-154 -112Q${x} -126 154 -112`} c={L(oro)} w={11} /><F d={pt([[-122 + x, -98], [x, -112], [122 + x, -98], [112 + x, -76], [x * 1.15, -84], [-112 + x, -76]])} f={s} w={10} />
      <F d={`M${x} -196l26 10v22q-4 22 -26 32q-22 -10 -26 -32v-22Z`} f={L(oro)} w={8} /><circle cx={x} cy={-166} r={8} fill={L("#fff")} /></>;
  },
  ropa: ({ L, vista, g }) => {
    const x = g * 28, b = L("#C9E0FA");
    if (vista === "e") return <T d="M-60 -400Q0 -384 60 -400" c={L("#7FA6D8")} w={7} />;
    return <><F d={`M${x - 16} -436L${x + 16} -436L${x + 26} -250L${x} -222L${x - 26} -250Z`} f={L(azul)} w={8} /><F d={`M${x} -434L${-44 + x} -478L${-66 + x} -432L${-26 + x} -400ZM${x} -434L${44 + x} -478L${66 + x} -432L${26 + x} -400Z`} f={b} w={8} /><F d={`M${44 + x} -386h48v42q-24 14 -48 0Z`} f={b} w={6} /><F d={`M${-84 + x} -384h46v20h-46Z`} f={L(oro)} w={6} /><path d={`M-150 -206H150V-176H-150Z`} fill={L("#241A2E")} /><rect x={x - 18} y={-208} width={36} height={32} rx={5} fill={L(oro)} stroke={TINTA} strokeWidth={6} /></>;
  },
};

/* ── Doña Carmen (302): moña blanca, gafas, saco lila y perlas ── */
const nieve = "#EFE8F4";
const moña = (L: any, x: number, y: number) => <g transform={`translate(${x} ${y})`}><F d={pt([[-56, 22], [-62, -22], [-26, -56], [26, -56], [62, -22], [56, 22], [0, 40]])} f={L(nieve)} /><T d="M-34 4q0 -34 34 -36t36 28q-4 20 -28 18" c={L("#B9AACB")} w={7} /></g>;
export const CARMEN: Tipo = {
  piel: "#F0C09A", pelo: "#D8CCE2", camisa: "#B56AD6", manga: 0.86, pant: "#5B3B7B", falda: "#5B3B7B", zap: "#7A2E4E", an: 106, panza: 20, fem: true, ojos: "#3B4C9B", nariz: 0.95, cejas: 0.9, semilla: 9, esc: 0.93,
  atras: ({ L, vista, g, lag }) => vista === "e" ? null : moña(L, vista === "p" ? -40 + lag : -g * 26 + lag, vista === "p" ? -186 : -194),
  cara: ({ L, vista, g }) => { if (vista === "e") return null; if (vista === "p") return <><circle cx={88} cy={-8} r={44} fill="#DDF2FF" fillOpacity={0.18} stroke={L("#E8354A")} strokeWidth={10} /><T d="M44 -12L-20 -18" c={L("#E8354A")} w={9} /></>; const cx = g * 60; return <>{[-1, 1].map((s) => { const k = 1 - 0.22 * (Math.sign(g) === s ? Math.abs(g) : 0); return <g key={s}><ellipse cx={cx + s * 57 * (1 - 0.22 * Math.abs(g))} cy={-6} rx={50 * k} ry={52} fill="#DDF2FF" fillOpacity={0.14} stroke={L("#E8354A")} strokeWidth={10} /></g>; })}<T d={`M${cx - 8} -12q8 -8 16 0`} c={L("#E8354A")} w={10} /><T d={`M${cx - 108} 4l-8 8M${cx + 108} 4l8 8`} c={L("#C98A7A")} w={6} /></>; },
  delante: ({ L, vista, g, lag }) => {
    const h = L(nieve), s = L("#B9AACB");
    if (vista === "e") return <><F d={pt([[0, -164], [112, -138], [164, -44], [156, 50], [90, 114], [0, 124], [-90, 114], [-156, 50], [-164, -44], [-112, -138]])} f={h} /><T d="M-90 80Q-60 -20 0 -110M90 80Q60 -20 0 -110M0 100V-100" c={s} w={7} />{moña(L, lag, -160)}</>;
    if (vista === "p") return <><F d={pt([[122, -98], [60, -160], [-50, -164], [-146, -104], [-162, -6], [-130, 70], [-86, 60], [-54, -20], [0, -66], [66, -84]])} f={h} /><T d="M80 -108Q-20 -110 -96 -10" c={s} w={7} /></>;
    const x = g * 40; return <><F d={pt([[-160, 14], [-166, -66], [-110, -150], [0, -170], [110, -150], [166, -66], [160, 14], [140 + g * 14, -36], [84 + x, -96], [x, -88], [-84 + x, -96], [-140 + g * 14, -36]])} f={h} /><T d={`M${-20 + x} -150Q-90 -130 -128 -60M${20 + x} -150Q90 -130 128 -60`} c={s} w={7} /></>;
  },
  ropa: ({ L, vista, g }) => { const x = g * 26; if (vista === "e") return null; return <><F d={`M${-40 + x} -480L${-26 + x} -170H${26 + x}L${40 + x} -480Z`} f={L("#FFF1D6")} w={7} />{[-300, -240].map((y) => <circle key={y} cx={46 + x} cy={y} r={9} fill={L(oro)} stroke={TINTA} strokeWidth={5} />)}{[-52, -35, -13, 13, 35, 52].map((q, i) => <circle key={q} cx={q + x} cy={-440 + [0, 16, 26, 26, 16, 0][i]} r={11} fill={L("#FFFFFF")} stroke={TINTA} strokeWidth={5} />)}</>; },
};

/* ── El del quinto (501): copete, buzo naranja y audífonos al cuello ── */
const qP = "#4A2A5E";
export const QUINTO: Tipo = {
  piel: "#DDA06E", pelo: qP, camisa: "#FF7A2E", manga: 0.95, pant: "#2E3550", zap: "#FFFFFF", an: 98, ojos: "#2E6B4E", nariz: 1.0, cejas: 1.2, semilla: 14, esc: 1.03,
  cara: ({ L, vista, g }) => vista === "f" ? <F d={pt([[g * 66 - 14, 118], [g * 66 + 14, 118], [g * 66 + 8, 138], [g * 66 - 8, 138]])} f={L(qP)} w={6} /> : null,
  delante: ({ L, vista, g, lag }) => {
    const h = L(qP), l = lag * 0.8;
    if (vista === "e") return <F d={pt([[-156, 20], [-164, -70], [-120, -150], [-40 + l, -214], [60 + l, -216], [130, -150], [164, -70], [156, 20], [80, 90], [0, 98], [-80, 90]])} f={h} />;
    if (vista === "p") return <><F d={pt([[126, -96], [190 + l, -150], [150 + l, -214], [50 + l, -222], [-60, -186], [-150, -104], [-160, -10], [-130, 60], [-96, 40], [-64, -30], [10, -76]])} f={h} />{luzPelo(-20, -160)}</>;
    const x = g * 44; return <><F d={pt([[-158, 0], [-166, -72], [-120, -146], [-70 + l, -206], [10 + l, -236], [96 + l, -222], [150 + l, -180], [130, -140], [166, -66], [158, 0], [140 + g * 12, -56], [104 + x, -110], [30 + x, -92], [-40 + x, -116], [-100 + x, -88], [-140 + g * 12, -46]])} f={h} />{luzPelo(-70 + l, -160)}<T d={`M${20 + l} -200q50 2 74 26`} c="#fff" w={9} o={0.3} /></>;
  },
  ropa: ({ L, vista, g }) => { const x = g * 26; if (vista === "e") return <F d={pt([[-70, -470], [70, -470], [84, -400], [0, -360], [-84, -400]])} f={L("#E0601A")} w={8} />; return <><T d={`M${-26 + x} -430V-340M${26 + x} -430V-346`} c={L("#FFF1D6")} w={8} /><F d={`M${-70 + x} -270H${70 + x}L${86 + x} -196H${-86 + x}Z`} f={L("#E0601A")} w={8} /><T d={`M${-84 + x} -470Q${x} -380 ${84 + x} -470`} w={26} /><T d={`M${-84 + x} -470Q${x} -380 ${84 + x} -470`} c={L("#3BC4B0")} w={13} />{[-1, 1].map((k) => <F key={k} d={pt([[k * 60 + x - 20, -462], [k * 60 + x + 20, -462], [k * 60 + x + 22, -412], [k * 60 + x - 22, -412]])} f={L("#3BC4B0")} w={8} />)}</>; },
};

/* ── Sofi (7 años): dos colas, capul, diadema de reno y vestido rojo ── */
const sP = "#2C1A26";
const cola = (L: any, k: number, x: number, lag: number) => <g key={k}><F d={pt([[x - 6 * k, 10], [x + 40 * k, 16], [x + 62 * k + lag, 80], [x + 40 * k + lag * 1.6, 160], [x + 12 * k + lag * 1.6, 176], [x + 6 * k + lag, 110], [x - 10 * k, 60]])} f={L(sP)} /><F d={pt([[x - 4 * k, 2], [x + 34 * k, -14], [x + 40 * k, 34], [x + 8 * k, 30]])} f={L(oro)} w={8} /></g>;
const cachos = (L: any, x: number, lag: number) => <>{[-1, 1].map((k) => <g key={k} transform={`translate(${x + k * 70 + lag * 0.5} -156) rotate(${k * 12})`}><T d={`M0 0Q${k * 4} -60 ${k * 20} -104M${k * 6} -44Q${k * 40} -52 ${k * 48} -84M${k * 8} -70Q${-k * 20} -82 ${-k * 22} -106`} w={32} /><T d={`M0 0Q${k * 4} -60 ${k * 20} -104M${k * 6} -44Q${k * 40} -52 ${k * 48} -84M${k * 8} -70Q${-k * 20} -82 ${-k * 22} -106`} c={L("#B8763A")} w={15} /></g>)}</>;
export const SOFI: Tipo = {
  piel: "#C07E4C", pelo: sP, camisa: "#E8354A", manga: 0.4, pant: "#FFF1D6", falda: "#E8354A", zap: "#241A2E", an: 76, cab: 1.2, esc: 0.62, fem: true, ojos: "#4A2413", nariz: 0.8, cejas: 0.85, semilla: 17,
  atras: ({ L, vista, g, lag }) => vista === "e" ? null : <>{cachos(L, vista === "p" ? -10 : g * 24, lag)}{vista === "p" ? cola(L, -1, -130, lag) : [-1, 1].map((k) => cola(L, k, k * 150 + g * 10, lag))}</>,
  delante: ({ L, vista, g, lag }) => {
    const h = L(sP), dia = (y: number) => <T d={`M-150 ${y + 54}Q0 ${y - 40} 150 ${y + 54}`} c={L("#E8354A")} w={14} />;
    if (vista === "e") return <><F d={pt([[0, -164], [112, -138], [164, -44], [158, 50], [100, 112], [0, 122], [-100, 112], [-158, 50], [-164, -44], [-112, -138]])} f={h} /><T d="M0 -156V114" c={L("#C07E4C")} w={6} />{cachos(L, 0, lag)}{[-1, 1].map((k) => cola(L, k, k * 146, lag))}</>;
    if (vista === "p") return <><F d={pt([[126, -60], [128, -110], [60, -164], [-50, -166], [-146, -104], [-162, 0], [-130, 64], [-86, 44], [-56, -20], [0, -50], [70, -52]])} f={h} />{luzPelo(-40, -120)}</>;
    const x = g * 40; return <><F d={pt([[-160, 20], [-168, -64], [-110, -150], [0, -172], [110, -150], [168, -64], [160, 20], [140 + g * 12, -40], [112 + x, -66], [60 + x, -58], [x, -66], [-60 + x, -58], [-112 + x, -66], [-140 + g * 12, -40]])} f={h} /><T d={`M${-50 + x} -74L${-56 + x} -112M${10 + x} -78L${8 + x} -120M${70 + x} -74L${74 + x} -110`} c={L("#5B4468")} w={7} />{dia(-128)}{luzPelo(-118, -96)}</>;
  },
  ropa: ({ L, vista }) => vista === "e" ? null : <><F d="M-64 -478Q0 -430 64 -478L76 -430Q0 -386 -76 -430Z" f={L("#FFF6E6")} w={7} /><path d="M-140 -290H140V-262H-140Z" fill={L("#FFF6E6")} /></>,
};

/* ── Luz, la esposa: melena ondulada, flor de Nochebuena y blusa verde ── */
const lP = "#5A2620";
export const LUZ_E: Tipo = {
  piel: "#C98352", pelo: lP, camisa: "#1FA37A", manga: 0.7, pant: "#3A2A5A", zap: "#E8354A", an: 98, panza: 6, fem: true, ojos: "#4A2413", nariz: 0.9, semilla: 23, esc: 0.96,
  atras: ({ L, vista, lag }) => vista === "e" ? null : <F d={pt([[-110, -146], [-186, -60], [-176, 20], [-206 + lag, 90], [-168 + lag, 150], [-176 + lag * 1.5, 214], [-90, 206], [90, 206], [176 + lag * 1.5, 214], [168 + lag, 150], [206 + lag, 90], [176, 20], [186, -60], [110, -146]])} f={L(mz(lP, "#10061C", 0.25))} />,
  delante: ({ L, vista, g, lag }) => {
    const h = L(lP), flor = (x: number, y: number) => <g transform={`translate(${x} ${y})`}>{[0, 60, 120, 180, 240, 300].map((a) => <F key={a} d="M0 0Q-20 -26 0 -50Q20 -26 0 0Z" f={L("#F0304A")} w={6} t={`rotate(${a})`} />)}<circle r={11} fill={L(oro)} stroke={TINTA} strokeWidth={5} /></g>;
    if (vista === "e") return <F d={pt([[0, -168], [116, -140], [178, -40], [172, 30], [200 + lag, 100], [160 + lag, 208], [0, 218], [-160 + lag, 208], [-200 + lag, 100], [-172, 30], [-178, -40], [-116, -140]])} f={h} />;
    const x = g * 40; return <><F d={pt([[-152, 64], [-178, -40], [-116, -152], [0, -176], [116, -152], [178, -40], [152, 64], [146 + g * 14, -20], [100 + x, -84], [40 + x, -116], [-20 + x, -92], [-96 + x, -58], [-140 + g * 12, 6]])} f={h} />{luzPelo(-122, -90)}{flor(118 + x * 0.4, -112)}</>;
  },
  ropa: ({ L, vista, g }) => vista === "e" ? null : <><F d={`M${-46 + g * 26} -482Q${g * 26} -396 ${46 + g * 26} -482Z`} f={L("#C98352")} w={7} /><circle cx={g * 26} cy={-420} r={10} fill={L(oro)} stroke={TINTA} strokeWidth={5} /></>,
};

/* ── Los vecinos ── */
const gorro: Pick<Tipo, "atras" | "delante"> = { delante: ({ L, vista, g, lag, f }) => { const x = g * 34, r = L("#E8354A"); return <><F d={pt([[-150, -84], [-120, -170], [-20 + x, -244], [80 + lag, -262], [170 + lag * 2, -200], [200 + lag * 2.4, -120], [160 + lag * 2, -140], [130, -160], [150, -84], [0, -100]])} f={r} /><F d={pt([[-166, -88], [-120, -122], [0, -134], [120, -122], [166, -88], [156, -52], [x, -78], [-156, -52]])} f={L("#FFF6E6")} /><circle cx={198 + lag * 2.4} cy={-104 + vive(f, 5, 40)} r={30} fill={L("#FFF6E6")} stroke={TINTA} strokeWidth={O} />{vista === "e" && <F d={pt([[-156, -62], [156, -62], [150, 50], [0, 110], [-150, 50]])} f={L("#352B3C")} />}</>; } };
const crespo = (c: string): Pick<Tipo, "atras" | "delante"> => ({ delante: ({ L, vista, g, lag }) => { const p: number[][] = [], n = 13; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.12 - (1.24 * i) / n), R = 186 + (i % 2 ? 20 : -4); p.push([Math.cos(a) * R + lag * 0.4 * Math.sin(a), -16 - Math.sin(a) * R]); } const x = g * 36; if (vista === "p") return <F d={pt([[118, -84], [150, -130], [110, -176], [60, -166], [20, -212], [-40, -188], [-100, -196], [-128, -144], [-186, -120], [-172, -60], [-208, -10], [-176, 30], [-176, 84], [-120, 84], [-90, 50], [-58, -24], [0, -70], [60, -72]])} f={L(c)} />; return <F d={pt(vista === "f" ? [...p, [140, -30], [90 + x, -92], [x, -76], [-90 + x, -92], [-140, -30]] : [...p, [140, 70], [0, 118], [-140, 70]])} f={L(c)} />; } });
const liso = (c: string): Pick<Tipo, "atras" | "delante"> => ({ atras: ({ L, vista, lag }) => vista === "e" ? null : <F d={pt([[-120, -140], [-176, -30], [-170 + lag, 110], [-120 + lag, 136], [120 + lag, 136], [170 + lag, 110], [176, -30], [120, -140]])} f={L(mz(c, "#10061C", 0.25))} />, delante: ({ L, vista, g, lag }) => <F d={vista === "e" ? pt([[0, -166], [120, -138], [176, -30], [170 + lag, 110], [0, 140], [-170 + lag, 110], [-176, -30], [-120, -138]]) : pt([[-156, 50], [-174, -40], [-112, -150], [0, -174], [112, -150], [174, -40], [156, 50], [140 + g * 14, -46], [60 + g * 40, -62], [-60 + g * 40, -62], [-140 + g * 14, -46]])} f={L(c)} /> });
const corto = (c: string): Pick<Tipo, "atras" | "delante"> => ({ delante: ({ L, vista, g }) => <F d={vista === "e" ? pt([[0, -166], [112, -140], [162, -50], [150, 40], [0, 100], [-150, 40], [-162, -50], [-112, -140]]) : vista === "p" ? pt([[124, -92], [70, -166], [-50, -168], [-148, -104], [-160, 0], [-126, 60], [-92, 40], [-56, -30], [10, -74]]) : pt([[-158, -4], [-166, -76], [-106, -156], [0, -178], [106, -156], [166, -76], [158, -4], [140 + g * 12, -56], [80 + g * 40, -104], [-30 + g * 44, -84], [-138 + g * 12, -56]])} f={L(c)} /> });
const barba = (c: string): Dibujo => ({ L, vista, g }) => vista !== "f" ? null : <path d={`M${-140 + g * 20} 40Q${-120 + g * 30} 100 ${-50 + g * 60} 58Q${g * 66} 44 ${50 + g * 60} 58Q${120 + g * 30} 100 ${140 + g * 20} 40Q134 140 0 158Q-134 140 ${-140 + g * 20} 40Z M${g * 66 - 44} 74Q${g * 66} 62 ${g * 66 + 44} 74Q${g * 66 + 40} 122 ${g * 66} 124Q${g * 66 - 40} 122 ${g * 66 - 44} 74Z`} fillRule="evenodd" fill={L(c)} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" />;
const cuello = (c: string): Dibujo => ({ L, vista, g }) => vista === "e" ? null : <F d={`M${g * 26} -424L${-46 + g * 26} -480L${-66 + g * 26} -432ZM${g * 26} -424L${46 + g * 26} -480L${66 + g * 26} -432Z`} f={L(c)} w={7} />;
const nieveSaco: Dibujo = ({ L }) => <>{[-380, -290, -200].map((y) => <path key={y} d={`M-150 ${y}l25 -18l25 18l25 -18l25 18l25 -18l25 18l25 -18l25 18l25 -18l25 18l25 -18l25 18v16H-150Z`} fill={L("#FFF1D6")} />)}</>;
const VV: Tipo[] = [
  { piel: "#8A5230", pelo: "#1E1420", camisa: "#2F8BE6", pant: "#2E3550", zap: "#FFFFFF", an: 104, panza: 16, semilla: 31, nariz: 1.2, ...gorro, ropa: nieveSaco, manga: 0.95 },
  { piel: "#EDB98F", pelo: "#C9612E", camisa: "#FFC531", pant: "#5B3B7B", zap: "#E8354A", an: 96, fem: true, semilla: 38, ...liso("#C9612E"), ropa: cuello("#FFF6E6"), manga: 0.6 },
  { piel: "#6B3D24", pelo: "#1E1420", camisa: "#F0476F", pant: "#2E5E57", zap: "#FFFFFF", an: 98, fem: true, semilla: 45, ...crespo("#1E1420"), ropa: cuello("#FFD98A"), manga: 0.5 },
  { piel: "#DDA06E", pelo: "#3B2418", camisa: "#1FB88A", pant: "#3B4C9B", zap: "#241A2E", an: 112, panza: 24, semilla: 52, nariz: 1.25, ...corto("#3B2418"), cara: barba("#3B2418"), ropa: cuello("#FFF6E6"), manga: 0.46 },
  { piel: "#C98352", pelo: "#1E1420", camisa: "#E8354A", pant: "#2E3550", zap: "#FFFFFF", an: 84, cab: 1.12, esc: 0.7, semilla: 59, ...gorro, ropa: nieveSaco, manga: 0.95 },
  { piel: "#F0C09A", pelo: "#8A8398", camisa: "#7C4DFF", pant: "#5B4A3B", zap: "#5A2E1E", an: 104, panza: 18, semilla: 66, nariz: 1.35, cejas: 1.3, ...corto("#BDB4C8"), ropa: cuello("#D9C8FF"), manga: 0.8 },
];
export const vecino = (i: number): Tipo => VV[i % VV.length];
