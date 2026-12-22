// Reparto de "La última hamburguesa". Personajes propios, dibujados para esta historia.
import React from "react";
import { suave } from "@kit/base";
import { O, Tipo, Dibujo } from "@kit/personaje";
import { mz, TINTA } from "@kit/mundo";
const pt = (p: number[][], c = true) => suave(p as any, c);
const F: React.FC<{ d: string; f: string; w?: number; o?: number }> = ({ d, f, w = O, o }) => <path d={d} fill={f} stroke={TINTA} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" opacity={o} />;
const T: React.FC<{ d: string; c?: string; w?: number; o?: number }> = ({ d, c = TINTA, w = 8, o }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
const brilloPelo = (x: number, y: number, k = 1) => <><T d={`M${x} ${y}q${26 * k} -24 ${64 * k} -28`} c="#fff" w={11} o={0.42} /><T d={`M${x + 6 * k} ${y + 24}q${10 * k} -14 ${24 * k} -20`} c="#fff" w={9} o={0.34} /></>;

/* ── Nidia: moño alto, pañoleta roja de puntos, aretes, delantal mostaza ── */
const nPelo = "#3B1D1A", panol = "#E8354A";
const monio = (L: any, x: number, y: number) => <g transform={`translate(${x} ${y})`}><F d={pt([[-52, 14], [-46, -34], [0, -58], [46, -34], [52, 14], [0, 40]])} f={L(nPelo)} /><T d="M-26 -4q10 -26 36 -28M-14 14q18 -18 40 -10" c={L(mz(nPelo, "#000000", 0.35))} w={7} />{brilloPelo(-24, -22, 0.7)}</g>;
const nidiaAtras: Dibujo = ({ L, vista, g, lag }) => vista === "e" ? null : <>{monio(L, vista === "p" ? -66 + lag : -g * 30 + lag * 1.4, vista === "p" ? -168 : -190)}{vista === "f" && <F d={pt([[-150, -40], [-172, 40], [-160, 112], [-110, 140], [110, 140], [160, 112], [172, 40], [150, -40]])} f={L(mz(nPelo, "#10061C", 0.25))} />}</>;
const nidiaDelante: Dibujo = ({ L, vista, g }) => {
  const h = L(nPelo), pa = L(panol), paS = L(mz(panol, "#3A0A3A", 0.35)), x = g * 34;
  if (vista === "e") return <><F d={pt([[0, -160], [100, -138], [158, -60], [164, 30], [130, 112], [60, 140], [0, 128], [-60, 140], [-130, 112], [-164, 30], [-158, -60], [-100, -138]])} f={h} /><F d={pt([[-160, -70], [-80, -104], [0, -112], [80, -104], [160, -70], [164, -22], [80, -52], [0, -60], [-80, -52], [-164, -22]])} f={pa} /><F d={pt([[-14, -78], [-60, -40], [-74, 6], [-30, -20], [0, -52]])} f={paS} w={9} /><F d={pt([[14, -78], [60, -40], [74, 6], [30, -20], [0, -52]])} f={pa} w={9} />{monio(L, 0, -170)}</>;
  if (vista === "p") return <><F d={pt([[120, -110], [40, -158], [-60, -156], [-142, -100], [-162, -10], [-140, 86], [-100, 112], [-70, 60], [-50, -20], [-10, -52], [60, -64], [118, -84]])} f={h} /><F d={pt([[128, -104], [60, -162], [-50, -166], [-120, -130], [-104, -84], [-30, -116], [60, -112], [120, -70]])} f={pa} w={10} /></>;
  return <><F d={pt([[-156 + x * 0.2, 26], [-168, -50], [-120, -138], [0, -166], [120, -138], [168, -50], [156 + x * 0.2, 26], [138 + x * 0.3, -34], [96 + x, -84], [20 + x, -104], [-60 + x, -92], [-126 + x * 0.6, -36]])} f={h} />
    <F d={pt([[-158, -62], [-116, -140], [0, -170], [116, -140], [158, -62], [128 + x * 0.3, -84], [60 + x, -116], [x, -122], [-60 + x, -116], [-128 + x * 0.3, -84]])} f={pa} w={10} />{[[-104, -106], [-60, -134], [-8, -146], [46, -138], [94, -114], [130, -86]].map(([a, b], i) => <circle key={i} cx={a + x * 0.5} cy={b} r={8} fill="#FFF3DC" opacity={0.92} />)}
    <F d={pt([[104, -150], [140, -196], [172, -188], [150, -148], [178, -122], [140, -114]])} f={pa} w={9} />{brilloPelo(-128, -40, 0.4)}</>;
};
const delantal = (c: string): Dibujo => ({ L, vista, g }) => {
  const x = g * 26, k = L(c), s = L(mz(c, "#4A1030", 0.3));
  if (vista === "e") return <><T d="M-110 -330H110" c={k} w={20} /><T d="M-40 -470L-70 -330M40 -470L70 -330" c={k} w={16} /><F d={pt([[0, -330], [-50, -350], [-56, -310]])} f={k} w={7} /><F d={pt([[0, -330], [50, -350], [56, -310]])} f={k} w={7} /></>;
  const tir = `M${-62 + x} -480L${-56 + x} -400M${62 + x} -480L${56 + x} -400`;
  return <><T d={tir} w={26} /><T d={tir} c={k} w={13} /><F d={`M${-66 + x} -412Q${x} -396 ${66 + x} -412L${84 + x} -330L${130 + x} -310V-150H${-130 + x}V-310L${-84 + x} -330Z`} f={k} w={9} /><path d={`M${40 + x} -406L${66 + x} -412L${84 + x} -330L${130 + x} -310V-150H${70 + x}Z`} fill={s} opacity={0.55} /><F d={`M${-52 + x} -300H${52 + x}V-248Q${x} -226 ${-52 + x} -248Z`} f={k} w={7} /></>;
};
export const NIDIA: Tipo = {
  piel: "#C98352", pelo: nPelo, camisa: "#18A6A0", manga: 0.46, pant: "#3B4C9B", zap: "#F4F0E6", an: 104, panza: 10, fem: true, ojos: "#5A2E14", nariz: 0.95, cejas: 1.05, semilla: 3, atras: nidiaAtras, delante: nidiaDelante, ropa: delantal("#FFB52E"),
  cara: ({ L, vista, g }) => vista === "e" ? null : <>{vista === "f" && <circle cx={g * 60 + 58} cy={62} r={5.5} fill={TINTA} />}{(vista === "p" ? [-28] : [-152 + g * 34, 152 + g * 34]).map((x) => <g key={x} fill="none"><circle cx={x} cy={74} r={21} stroke={TINTA} strokeWidth={17} /><circle cx={x} cy={74} r={21} stroke={L("#FFD23F")} strokeWidth={8} /></g>)}</>,
};

/* ── Don Octavio: calvo con pelo blanco a los lados, bigotón, guayabera ── */
const canas = "#E9E4EE";
export const OCTAVIO: Tipo = {
  piel: "#EDB98F", pelo: canas, camisa: "#F6F1E1", manga: 0.5, pant: "#7B5B45", zap: "#5A2E1E", an: 116, panza: 34, ojos: "#3A5A3A", nariz: 1.35, cejas: 1.35, semilla: 8, esc: 1.04,
  cara: ({ L, vista, g }) => { if (vista === "e") return null; if (vista === "p") return <F d={pt([[142, 58], [112, 46], [84, 64], [70, 92], [104, 82], [146, 76]])} f={L(canas)} w={9} />; const x = g * 74, k = 1 - 0.12 * Math.abs(g); return <F d={pt([[x, 44], [x + 30 * k, 38], [x + 66 * k, 58], [x + 84 * k, 84], [x + 48 * k, 78], [x, 66], [x - 48 * k, 78], [x - 84 * k, 84], [x - 66 * k, 58], [x - 30 * k, 38]])} f={L(canas)} w={9} />; },
  delante: ({ L, vista, g }) => {
    const h = L(canas), s = L(mz(canas, "#6A5A9A", 0.35));
    if (vista === "e") return <><F d={pt([[-150, -66], [-122, -58], [-108, 0], [-62, 46], [0, 58], [62, 46], [108, 0], [122, -58], [150, -66], [148, 40], [106, 108], [54, 126], [28, 138], [0, 126], [-28, 138], [-54, 126], [-106, 108], [-148, 40]])} f={h} />{[[-118, 40], [-78, 74], [-28, 88], [28, 88], [78, 74], [118, 40]].map(([x, y]) => <T key={x} d={`M${x} ${y - 14}q${x * 0.06} 16 ${-x * 0.05} 34`} c={s} w={7} />)}<T d="M-84 -112Q-50 -136 -8 -138" c="#FFF3DF" w={13} /></>;
    if (vista === "p") return <F d={pt([[-40, -70], [-100, -96], [-160, -60], [-168, 20], [-140, 92], [-90, 106], [-70, 50], [-56, 0]])} f={h} />;
    return <>{[-1, 1].map((k) => { const x = k * 150 + g * 26; return <g key={k}><F d={pt([[x - k * 4, -92], [x + k * 22, -60], [x + k * 30, -14], [x + k * 14, 26], [x - k * 8, 6], [x - k * 14, -44]])} f={h} /><T d={`M${x + k * 6} -56q${k * 8} 24 2 52`} c={s} w={6} /></g>; })}<T d={`M${-40 + g * 40} -146q30 -26 64 -6M${-20 + g * 40} -150q30 -14 50 4`} c={h} w={7} /></>;
  },
  ropa: ({ L, vista, g }) => {
    const x = g * 28, s = L("#CDBF9C"), b = L("#FFFDF4");
    if (vista === "e") return <T d="M-50 -430V-180M50 -430V-180" c={s} w={6} />;
    return <>{[-58, -44, 44, 58].map((q) => <T key={q} d={`M${q + x * 0.8} -450V-180`} c={s} w={5} />)}<T d={`M${x} -440V-170`} w={6} />{[-400, -340, -280, -222].map((y) => <circle key={y} cx={x + 11} cy={y} r={6} fill="#fff" stroke={TINTA} strokeWidth={4} />)}<F d={`M${x} -432L${-44 + x} -476L${-66 + x} -430L${-28 + x} -398ZM${x} -432L${44 + x} -476L${66 + x} -430L${28 + x} -398Z`} f={b} w={8} /><F d={`M${36 + x} -372h44v40q-22 14 -44 0Z`} f={b} w={6} /></>;
  },
};

/* ── Samuel: 9 años, afro corto, camiseta de rayas y morral ── */
const sPelo = "#1E1420", rizo = "#5B4468";
const afro = (vista: string, g: number, lag: number) => { const r: number[][] = [], n = 17; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.09 - (1.18 * i) / n), R = 178 + (i % 2 ? 12 : 0); r.push([Math.cos(a) * R * 0.98 + lag * 0.5 * Math.sin(a), -10 - Math.sin(a) * R * 1.04]); } const x = g * 30; return [...r, ...(vista === "f" ? [[150, 14], [128 + x * 0.4, -58], [70 + x, -86], [x, -78], [-70 + x, -86], [-128 + x * 0.4, -58], [-150, 14]] : [])]; };
const rizos = (L: any, p: number[][], g = 0) => p.map(([x, y], i) => <T key={i} d={`M${x + g * 20} ${y}q14 -14 26 2`} c={L(rizo)} w={7} />);
export const SAMUEL: Tipo = {
  piel: "#8A5230", pelo: sPelo, camisa: "#FF5A3C", manga: 0.42, pant: "#2F5FD0", zap: "#FFFFFF", an: 84, cab: 1.12, esc: 0.72, ojos: "#3A1C0E", nariz: 1.1, cejas: 0.9, semilla: 5,
  delante: ({ L, vista, g, lag }) => {
    const h = L(sPelo);
    if (vista === "e") return <><F d={pt([...afro("e", 0, lag), [150, 60], [100, 116], [0, 128], [-100, 116], [-150, 60]])} f={h} />{rizos(L, [[-80, -90], [-20, -130], [50, -110], [90, -40], [-40, -40], [20, 20], [-90, 20]])}</>;
    if (vista === "p") return <><F d={pt([[112, -92], [120, -140], [60, -190], [-30, -200], [-120, -166], [-174, -90], [-172, 10], [-130, 80], [-92, 70], [-70, 0], [-40, -40], [20, -64], [80, -78]])} f={h} />{rizos(L, [[-100, -100], [-40, -150], [30, -150], [-130, -30]])}</>;
    return <><F d={pt(afro("f", g, lag))} f={h} />{rizos(L, [[-120, -96], [-84, -138], [-34, -160], [24, -164], [76, -142], [112, -104]], g)}{brilloPelo(-110, -120, 0.7)}</>;
  },
  ropa: ({ L, vista, g }) => {
    const x = g * 18, tir = `M${-62 + x} -470Q${-74 + x} -400 ${-66 + x} -330M${62 + x} -470Q${74 + x} -400 ${66 + x} -330`;
    return <>{[-410, -346, -282, -218].map((y) => <path key={y} d={`M-140 ${y}Q${g * 20} ${y + 18} 140 ${y}v26Q${g * 20} ${y + 44} -140 ${y + 26}Z`} fill={L("#FFE9C9")} />)}{vista === "f" && <><T d={tir} w={30} /><T d={tir} c={L("#FFC531")} w={16} /></>}{vista === "e" && <><F d="M-70 -450Q0 -480 70 -450V-250Q0 -226 -70 -250Z" f={L("#FFC531")} /><F d="M-46 -340H46V-268Q0 -254 -46 -268Z" f={L("#F09A1E")} w={8} /></>}</>;
  },
};

/* ── Lucía: 5 años, dos moñas con pepas rosadas, vestido amarillo ── */
const mona = (L: any, x: number, y: number, k: number) => <g transform={`translate(${x} ${y}) rotate(${k * 9})`}><F d={pt([[-50, 30], [-66, -16], [-44, -58], [0, -72], [44, -58], [66, -16], [50, 30], [0, 46]])} f={L(sPelo)} />{rizos(L, [[-30, -20], [4, -44], [24, -8], [-10, 8]])}<circle cx={-k * 26} cy={42} r={17} fill={L("#FF6FA8")} stroke={TINTA} strokeWidth={8} /></g>;
export const LUCIA: Tipo = {
  piel: "#8A5230", pelo: sPelo, camisa: "#FFD23F", manga: 0.3, pant: "#FFD23F", zap: "#FF6FA8", falda: "#FFD23F", an: 74, cab: 1.24, esc: 0.58, fem: true, ojos: "#3A1C0E", nariz: 0.85, cejas: 0.8, semilla: 11,
  atras: ({ L, g, vista, lag }) => vista === "e" ? null : <>{mona(L, -126 - g * 20 + lag, -142, -1)}{mona(L, 126 - g * 20 + lag, -142, 1)}</>,
  delante: ({ L, vista, g, lag }) => vista === "e" ? <><F d={pt([[0, -160], [110, -134], [160, -50], [160, 40], [110, 112], [0, 126], [-110, 112], [-160, 40], [-160, -50], [-110, -134]])} f={L(sPelo)} /><T d="M0 -156V120" c={L("#8A5230")} w={7} />{mona(L, -126 + lag, -142, -1)}{mona(L, 126 + lag, -142, 1)}</> : <F d={pt([[-158, 8], [-160, -70], [-100, -146], [0, -168], [100, -146], [160, -70], [158, 8], [136 + g * 12, -46], [80 + g * 34, -92], [g * 40, -112], [-80 + g * 34, -92], [-136 + g * 12, -46]])} f={L(sPelo)} />,
  ropa: ({ L }) => <>{[[-50, -400], [10, -420], [50, -370], [-20, -350], [-60, -310], [30, -300], [0, -250], [-46, -230], [58, -240]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill={L("#FF7A3C")} />)}<path d="M-60 -474Q0 -440 60 -474V-452Q0 -414 -60 -452Z" fill={L("#FFF6E0")} stroke={TINTA} strokeWidth={6} /></>,
};

/* ── Gente del barrio y del salón: mismo contorno y misma luz; pieles y peinados variados ── */
const pelos: Record<string, (c: string) => Pick<Tipo, "atras" | "delante">> = {
  corto: (c) => ({ delante: ({ L, vista, g }) => vista === "e" ? <F d={pt([[0, -164], [110, -138], [164, -50], [160, 40], [90, 96], [0, 104], [-90, 96], [-160, 40], [-164, -50], [-110, -138]])} f={L(c)} /> : vista === "p" ? <F d={pt([[128, -96], [70, -164], [-50, -168], [-150, -104], [-164, 0], [-130, 76], [-92, 60], [-60, -20], [0, -70], [70, -78]])} f={L(c)} /> : <><F d={pt([[-160, 6], [-168, -70], [-110, -152], [0, -176], [110, -152], [168, -70], [160, 6], [140 + g * 14, -48], [90 + g * 40, -98], [10 + g * 50, -70], [-60 + g * 40, -104], [-138 + g * 12, -44]])} f={L(c)} />{brilloPelo(-104, -108, 0.8)}</> }),
  melena: (c) => ({ atras: ({ L, lag, vista }) => vista === "e" ? null : <F d={pt([[-120, -140], [-184, -40], [-186 + lag, 110], [-150 + lag * 1.6, 204], [-80, 190], [80, 190], [150 + lag * 1.6, 204], [186 + lag, 110], [184, -40], [120, -140]])} f={L(mz(c, "#10061C", 0.2))} />, delante: ({ L, vista, g, lag }) => vista === "e" ? <F d={pt([[0, -166], [120, -138], [180, -30], [184 + lag, 110], [140 + lag, 206], [0, 214], [-140 + lag, 206], [-184 + lag, 110], [-180, -30], [-120, -138]])} f={L(c)} /> : <><F d={pt([[-152, 60], [-176, -40], [-116, -150], [0, -174], [116, -150], [176, -40], [152, 60], [140 + g * 14, -30], [70 + g * 40, -92], [-20 + g * 50, -112], [-90 + g * 30, -70], [-138 + g * 12, -10]])} f={L(c)} />{brilloPelo(-116, -100, 0.8)}</> }),
  trenzas: (c) => ({ atras: ({ L, lag, vista }) => vista === "e" ? null : <>{[-1, 1].map((k) => <g key={k}>{[0, 1, 2, 3].map((i) => <F key={i} d={pt([[-26, -20], [0, -30], [26, -20], [22, 22], [0, 30], [-22, 22]].map(([a, b]) => [a * (1 - i * 0.12) + k * (160 + i * 6) + lag * i * 0.5, b + 60 + i * 44]))} f={L(c)} w={9} />)}</g>)}</>, delante: ({ L, vista, g }) => <F d={vista === "e" ? pt([[0, -164], [120, -136], [166, -40], [156, 60], [60, 120], [-60, 120], [-156, 60], [-166, -40], [-120, -136]]) : pt([[-158, 40], [-168, -60], [-110, -148], [0, -170], [110, -148], [168, -60], [158, 40], [130 + g * 16, -50], [50 + g * 44, -104], [g * 50, -124], [-50 + g * 44, -104], [-130 + g * 16, -50]])} f={L(c)} /> }),
  gorra: (c) => ({ delante: ({ L, vista, g }) => vista === "e" ? <><F d={pt([[-160, 0], [-150, 80], [0, 110], [150, 80], [160, 0]])} f={L("#2A1818")} /><F d={pt([[-166, -20], [-130, -140], [0, -176], [130, -140], [166, -20], [0, 4]])} f={L(c)} /></> : vista === "p" ? <><F d={pt([[-150, -50], [-166, 10], [-140, 74], [-96, 60], [-70, -30]])} f={L("#2A1818")} /><F d="M-168 -40C-160 -200 110 -210 128 -78L206 -62Q216 -40 190 -38Z" f={L(c)} /></> : <><F d={pt([[-164, -62], [-124, -148], [0, -186], [124, -148], [164, -62], [0, -84]])} f={L(c)} /><F d={pt([[-120 + g * 60, -84], [g * 70, -118], [120 + g * 60, -84], [130 + g * 66, -58], [g * 76, -74], [-130 + g * 66, -58]])} f={L(mz(c, "#2B1450", 0.3))} />{brilloPelo(-96, -120, 0.8)}</> }),
  afro: (c) => ({ delante: ({ L, vista, g, lag }) => <><F d={pt(vista === "f" ? afro("f", g, lag) : [...afro("e", 0, lag), [140, 70], [0, 120], [-140, 70]])} f={L(c)} />{rizos(L, [[-120, -96], [-34, -160], [76, -142]], g)}</> }),
};
const uniforme = (c: string): Dibujo => ({ L, vista, g }) => vista === "e" ? null : <><F d={`M${g * 26} -420L${-46 + g * 26} -480L${-66 + g * 26} -430ZM${g * 26} -420L${46 + g * 26} -480L${66 + g * 26} -430Z`} f={L("#FFFFFF")} w={7} /><F d={`M${28 + g * 26} -380h40v34q-20 14 -40 0Z`} f={L(c)} w={6} /></>;
export const gente = (i: number, nino = false): Tipo => {
  const piel = ["#8A5230", "#C98352", "#EDB98F", "#A8683C", "#6B3D24", "#DDA06E", "#F2C6A0"][(i * 3) % 7], pelo = ["#1E1420", "#3B1D1A", "#6B3A1E", "#2A1818", "#8A4A1E"][(i * 2) % 5], est = ["corto", "trenzas", "afro", "gorra", "melena"][i % 5], cam = nino ? "#F4F7FF" : ["#7C4DFF", "#FF7A3C", "#1FB88A", "#F0476F", "#2F8BE6", "#FFC531"][i % 6];
  return { piel, pelo, camisa: cam, manga: 0.42, pant: nino ? "#24408F" : ["#3B4C9B", "#5B3B7B", "#2E5E57"][i % 3], zap: ["#FFFFFF", "#E8354A", "#2A1E3E"][i % 3], an: nino ? 84 : 98, cab: nino ? 1.12 : 1, esc: nino ? 0.68 + (i % 3) * 0.03 : 1, fem: est === "trenzas" || est === "melena", semilla: 20 + i * 7, nariz: 0.9 + (i % 3) * 0.2, ...pelos[est](est === "gorra" ? ["#E8354A", "#2F5FD0", "#1FB88A"][i % 3] : pelo), ropa: nino ? uniforme("#24408F") : undefined };
};
