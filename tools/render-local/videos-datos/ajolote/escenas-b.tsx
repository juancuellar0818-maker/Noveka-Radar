// Escenas 6 a 9: Xochimilco, la caída, el censo y el cierre.
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, Trama, aPantalla, brinca, camaraEn, lim, mezcla, sacude, superficie, va, vive } from "@kit/base";
import { Contador, Etiqueta, SombraTitulo } from "@kit/interfaz";
import { Adn, Agua, Ahuejote, Ausente, Burbujas, Cara, Fondo, Lado, Onda, Red, SILVESTRE, Trajinera } from "./dibujos";
import type { E } from "./escenas";

/* ── corte del canal: cielo, chinampa y agua. `nivel` = altura del agua ── */
const Canal: React.FC<{ f: number; cam: any; nivel?: number; sucio?: number; barca?: number }> = ({ f, cam, nivel = 800, sucio = 0, barca = 700 }) => { const sp = superficie(nivel, 7, 380, f / 13); return <>
  <Agua f={f} c={["#FFE7A8", "#FFB37A", "#F2789A"]} t="#D9527E" claro={0.2} />
  <Capa cam={cam} p={0.7}><circle cx={820} cy={560} r={88} fill="#FFF8DC" />{Array.from({ length: 11 }, (_, i) => <g key={i} transform={`translate(${-60 + i * 118} 800)`}><Ahuejote f={f} i={i} h={250 + ((i * 71) % 130)} /></g>)}<path d="M-400 770H1500V900H-400Z" fill="#0B6B57" /></Capa>
  <Capa cam={cam}><g transform={`translate(${barca} ${sp.y(barca) + 4}) rotate(${vive(f, 1.2, 60)}) scale(.8)`}><Trajinera f={f} /></g>
    {sucio > 0.5 && <><path d="M-400 772C-100 750 300 790 700 768S1200 780 1500 764V1300H-400Z" fill="#8A5A3C" stroke="#5A3626" strokeWidth={7} />{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-80 + i * 78} ${800 + (i % 3) * 22}l22 26l-10 24l26 22M${-58 + i * 78} ${826 + (i % 3) * 22}l24 -8`} stroke="#5A3626" strokeWidth={5} strokeLinecap="round" fill="none" />)}</>}
    <path d={sp.area} fill={["#1C8FA0", "#5C6B3A"][sucio > 0.5 ? 1 : 0]} /><Trama caja={[-100, nivel + 60, 1300, 1100]} color={sucio > 0.5 ? "#2E3A1E" : "#0B4F72"} paso={14} op={0.75} g={{ ang: 90, desde: nivel + 60, hasta: 1900, max: 0.95 }} /><path d={sp.linea} stroke="#F2FFFB" strokeWidth={9} fill="none" /></Capa></>; };

export const Hogar: React.FC<E> = ({ f, d, a }) => {
  const t = a.en - 3, ax = mezcla(-300, 470, va(f, -8, a.vive + 6, CURVA.entra)) + f * 0.6, ay = 1120 + vive(f, 10, 80);
  const cam = camaraEn(f, [{ t: 0, z: 1.55, x: 470, y: 1090 }, { t: a.solo, z: 1.5, x: 520, y: 1080, curva: "lineal" }, { t: a.canales + 4, z: 1.0, x: 540, y: 925, curva: "viaje" }, { t, z: 1.03, x: 540, y: 920, curva: "lineal" }, { t: d + 3, z: 1.12, x: 560, y: 860, curva: "lineal" }]);
  return <Lienzo><Canal f={f} cam={cam} barca={mezcla(1010, 640, va(f, a.solo, d - a.solo, CURVA.lineal))} />
    <Capa cam={cam}><Fondo f={f} y={1340} lodo="#5A4A3E" planta="#2FA36B" som="#2B2430" /><g transform={`translate(${ax} ${ay}) rotate(${vive(f, 1.8, 80)}) scale(.76)`}><Lado f={f} p={SILVESTRE} mira={[0.5, -0.4]} /></g><Burbujas f={f} x={ax + 330} y={ay - 60} n={5} alto={210} ancho={50} /></Capa><SombraTitulo color="#7A3058" op={0.66} />
    <Etiqueta f={f} t0={4} t1={a.canales - 2} texto="EL SILVESTRE ES OSCURO" x={110} y={1370} color="#F0C64A" a={aPantalla(cam, ax - 30, ay + 14)} />
    <Etiqueta f={f} t0={a.xochimilco - 2} texto="XOCHIMILCO" x={110} y={1400} color="#FFC93C" a={aPantalla(cam, 230, 900)} /></Lienzo>;
};

/* ═════════ de 6.000 a 36 por km²: 360 figuras, cada una vale unos 17 ═════════ */
const N = 360, COL = 18, orden = Array.from({ length: N }, (_, i) => (i * 211 + 97) % N);
export const Densidad: React.FC<E> = ({ f, d, a }) => {
  const nace = va(f, 0, a.mil - 2, CURVA.lineal), cae = va(f, a.e2014 + 6, a.seis2 - a.e2014, CURVA.viaje), quedan = mezcla(N, 2.2, cae), L = 800, x0 = 140, y0 = 530, px = L / COL, py = L / 20;
  const cam = camaraEn(f, [{ t: 0, z: 1.12, x: 540, y: 925 }, { t: a.mil + 8, z: 0.98, x: 540, y: 925, curva: "viaje" }, { t: a.e2014, z: 0.97, x: 540, y: 910, curva: "lineal" }, { t: d + 3, z: 0.99, x: 540, y: 905, curva: "lineal" }]), vac = cae;
  return <Lienzo><Agua f={f} c={["#2E8FA8", "#1A4F88", "#0F1F58"]} t="#0A1644" claro={0.18} />
    <Capa cam={cam}><path d={`M${x0} ${y0 + L}h${L}v36h${-L}Z`} fill="#3A2436" /><rect x={x0} y={y0} width={L} height={L} fill="#1FA0AE" /><Trama caja={[x0, y0, L, L]} color="#0C5A86" op={0.4 + 0.5 * vac} g={{ ang: 60, desde: 500, hasta: 1500, max: 0.9 }} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${x0 + 20 + ((i * 131) % 620)} ${y0 + 70 + i * 108 + vive(f, 8, 50, i)}q30 -16 60 0t60 0`} stroke="#BFF3F0" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.5} />)}
      {Array.from({ length: N }, (_, i) => { const r = orden[i], on = lim(nace * N * 1.15 - r * 1.0, 0, 6) / 6, fuera = lim(r - quedan + 1, 0, 1); if (on <= 0 || fuera >= 1) return null; const solo = r < 2, s = (0.36 + 0.5 * on * (1 - fuera)) * (solo ? 1 + 0.9 * cae : 1), x = x0 + (i % COL + 0.5) * px + vive(f, 3, 30, i), y = y0 + (Math.floor(i / COL) + 0.5) * py + vive(f, 2.5, 34, i * 2);
        return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((i * 47) % 50) - 25 + vive(f, 6, 26, i)}) scale(${(s * (i % 2 ? 1 : -1)).toFixed(3)} ${s.toFixed(3)})`} opacity={1 - fuera}><path d="M20 0Q14 -9 2 -7Q-10 -6 -26 0Q-10 7 2 7Q14 9 20 0Z" fill={i % 3 ? "#FFE08A" : "#F0C64A"} stroke="#3A2436" strokeWidth={1.6} /><path d="M4 -6L-4 -15M6 -6L3 -16M4 6L-4 15M6 6L3 16" stroke="#FF6F91" strokeWidth={3.4} strokeLinecap="round" /></g>; })}
      <rect x={x0} y={y0} width={L} height={L} fill="none" stroke="#F2FFFB" strokeWidth={8} /></Capa><SombraTitulo color="#0E2C62" op={0.7} />
    {f < a.e2014 - 3 ? <Contador f={f} t0={6} t1={a.mil + 4} hasta={6000} x={110} y={1372} formato={(n) => Math.round(n).toLocaleString("de-DE")} rotulo={["POR KM²", "AÑO 1998"]} /> : <Contador f={f} t0={a.e2014 + 6} t1={a.seis2 + 6} desde={6000} hasta={36} x={110} y={1372} color="#FF8FA6" formato={(n) => Math.round(n).toLocaleString("de-DE").padStart(5, "\u00a0")} rotulo={["POR KM²", "AÑO 2014"]} />}</Lienzo>;
};

/* ═════════ el censo: redes vacías y ADN en el agua ═════════ */
export const Censo: React.FC<E> = ({ f, d, a }) => {
  const t1 = a.y - 3, t2 = a.solo - 3;
  if (f < t1) {
    const k = va(f, a.buscaron - 6, a.puntos - a.buscaron + 6, CURVA.lineal), n = 115, cam = camaraEn(f, [{ t: 0, z: 1.1, x: 540, y: 960 }, { t: t1 + 2, z: 0.98, x: 540, y: 925, curva: "lineal" }]);
    const canales = ["M60 640C260 600 380 720 560 690S860 610 1040 660", "M40 860C220 900 400 820 600 870S880 930 1060 850", "M60 1090C260 1040 420 1130 640 1080S900 1050 1050 1100", "M90 1270C300 1310 500 1240 700 1290S920 1260 1040 1290", "M250 560C230 760 300 900 260 1080S290 1260 270 1360", "M560 560C600 740 540 900 580 1060S550 1250 580 1360", "M850 560C820 740 880 900 840 1090S860 1260 850 1360"];
    const pts = Array.from({ length: n }, (_, i) => { const c = i % 4, u = Math.floor(i / 4) / 28; return [90 + u * 900 + (c % 2) * 14, [655, 868, 1086, 1280][c] + Math.sin(u * 9 + c * 2) * 28 + ((i * 37) % 26) - 13]; });
    return <Lienzo><rect data-fondo={1} width={1080} height={1920} fill="#1B7A5C" /><Capa cam={cam}><g data-fondo={1}><rect x={-300} y={-300} width={1700} height={2600} fill="#23966A" /><Trama caja={[-100, 400, 1300, 1700]} color="#0B6B57" g={{ ang: 40, desde: 600, hasta: 1900, max: 0.9 }} />{Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${(i * 173) % 1080} ${560 + ((i * 311) % 840)}h46M${(i * 173) % 1080} ${574 + ((i * 311) % 840)}h46`} stroke="#8DEB6E" strokeWidth={5} strokeLinecap="round" opacity={0.6} />)}</g>
      {canales.map((c, i) => <path key={i} d={c} stroke="#0C4C6E" strokeWidth={74} strokeLinecap="round" fill="none" />)}{canales.map((c, i) => <path key={i} d={c} stroke="#2FA9C4" strokeWidth={58} strokeLinecap="round" fill="none" />)}{canales.map((c, i) => <path key={i} d={c} stroke="#BFF3F0" strokeWidth={5} strokeDasharray="30 60" strokeDashoffset={-f * 1.6 - i * 20} strokeLinecap="round" fill="none" opacity={0.7} />)}
      {pts.map(([x, y], i) => { const g = f - (a.buscaron - 6) - (i / n) * (a.puntos - a.buscaron + 4); return g < 0 ? null : <g key={i} transform={`translate(${x} ${y})`}><circle r={11 * brinca(g, 0)} fill="#FFC93C" stroke="#33203F" strokeWidth={4} />{g < 14 && <circle r={11 + g * 2} fill="none" stroke="#FFF3B0" strokeWidth={4} opacity={1 - g / 14} />}</g>; })}</Capa><SombraTitulo color="#083F40" op={0.74} />
      <Contador f={f} t0={a.buscaron - 6} t1={a.puntos} hasta={115} x={110} y={1380} rotulo={["PUNTOS", "REVISADOS"]} color="#FFC93C" {...(k ? {} : {})} /></Lienzo>;
  }
  if (f < t2) {
    const g = f - t1, tu = a.uno - t1, y = mezcla(1180, 830, va(g, 2, tu + 6, CURVA.viaje)), cam = camaraEn(g, [{ t: 0, z: 1.06, x: 540, y: 960 }, { t: t2 - t1 + 2, z: 1.16, x: 540, y: 940, curva: "lineal" }]);
    return <Lienzo><Agua f={f} c={["#4FA6A0", "#1E5C74", "#0B2242"]} t="#081A34" claro={0.24} /><Capa cam={cam}><Fondo f={f} y={1400} lodo="#4A4238" planta="#2F7A5C" som="#1F1C24" /><g transform={`translate(560 ${y}) rotate(${vive(f, 3, 36) + sacude(g, tu, 7)})`}><Red f={f} />{[0, 1, 2].map((i) => <path key={i} d="M0 0q16 -22 40 -8q-8 24 -40 8Z" transform={`translate(${-50 + i * 44} ${270 + (i % 2) * 24}) rotate(${i * 60 + vive(f, 10, 30, i)})`} fill="#2FA36B" stroke="#0B4F3E" strokeWidth={3} />)}</g><Burbujas f={f} x={560} y={y + 320} n={12} alto={340} ancho={330} />
      <g transform={`translate(560 ${y + 150})`}>{g > 6 && <g transform="scale(.26)"><Ausente f={f} op={0.9 * va(g, 6, 8)} /></g>}</g></Capa><SombraTitulo color="#0B3350" op={0.7} />
      <Etiqueta f={g} t0={tu - 10} texto="0 ATRAPADOS" x={110} y={1370} color="#FF8FA6" cuerpo={42} a={aPantalla(cam, 545, y + 160)} /></Lienzo>;
  }
  const g = f - t2, ad = a.adn - t2, cam = camaraEn(g, [{ t: 0, z: 0.92, x: 540, y: 925 }, { t: ad, z: 1.0, x: 540, y: 925, curva: "camara" }, { t: d - t2 + 2, z: 1.1, x: 540, y: 930, curva: "lineal" }]), F = "M-150 -330H150V-300H128V230Q128 330 0 330T-128 230V-300H-150Z";
  return <Lienzo><Agua f={f} c={["#8BEAD0", "#1E9C9C", "#0D3F70"]} t="#0A2F5C" /><Halo x={540} y={930} r={560} color="#DFFFF6" op={0.4} /><Capa cam={cam}><g transform={`translate(540 ${940 + vive(f, 8, 60)}) rotate(${vive(f, 2.4, 70)}) scale(1.12)`}><path d={F} fill="#E9FFFB" opacity={0.35} /><path d={`M-124 ${-170 + vive(f, 6, 30)}Q0 ${-190 - vive(f, 12, 30)} 124 ${-170 - vive(f, 6, 30)}V230Q124 326 0 326T-124 230Z`} fill="#2FB7C8" />
    <g transform="translate(0 62) scale(.84)"><Adn f={f} k={va(g, ad - 10, 16, CURVA.lineal)} /></g><path d={F} fill="none" stroke="#F7FFFD" strokeWidth={13} strokeLinejoin="round" /><path d="M-96 -240V160" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.7} /></g><Onda f={g} t0={ad} x={540} y={990} c={C.lima} r={330} /></Capa><SombraTitulo color="#07525C" op={0.68} />
    <Etiqueta f={g} t0={ad} texto="ADN DE AJOLOTE" x={110} y={1370} a={aPantalla(cam, 540, 1010)} /></Lienzo>;
};

/* ═════════ cierre ═════════ */
export const Cierre: React.FC<E> = ({ f, d, a }) => {
  const t = a.su2 - 4;
  if (f < t) {
    const cam = camaraEn(f, [{ t: 0, z: 0.98, x: 540, y: 900 }, { t: t + 2, z: 1.14, x: 540, y: 950, curva: "lineal" }]);
    return <Lienzo><Agua f={f} c={["#9ADFC0", "#2B8C80", "#123F52"]} t="#0C2F42" /><Capa cam={cam} p={0.7}><Fondo f={f} y={1400} lodo="#4A5240" planta="#3FA06C" som="#232C28" /></Capa><Capa cam={cam}><g transform={`translate(540 ${880 + vive(f, 8, 70)}) rotate(${vive(f, 1.4, 90)}) scale(.9)`}><Cara f={f} p={SILVESTRE} corazon={va(f, a.reparar - 6, 10)} /></g></Capa><SombraTitulo color="#0B3E48" op={0.66} />
      <Etiqueta f={f} t0={a.corazon - 4} texto="SE REPARA" x={110} y={1370} color="#FFC2CE" a={aPantalla(cam, 540, 1112)} /></Lienzo>;
  }
  const g = f - t, seca = va(g, a.lago - t - 4, d - a.lago, CURVA.viaje), nivel = mezcla(780, 930, seca), cam = camaraEn(g, [{ t: 0, z: 1.2, x: 520, y: 1060 }, { t: d - t + 2, z: 0.98, x: 540, y: 930, curva: "camara" }]);
  return <Lienzo><Canal f={f} cam={cam} nivel={nivel} sucio={1} barca={1500} /><Capa cam={cam}><Fondo f={f} y={1340} lodo="#54483A" planta="#6B7A3E" som="#2A2420" />
    {([[230, 1040, 0.3, 1], [850, 1030, 0.28, -1], [820, 1270, 0.3, -1]] as const).map(([x, y, s, q], i) => <g key={i} transform={`translate(${x} ${y + vive(f, 7, 50, i)}) scale(${s * q} ${s})`}><Ausente f={f} op={0.75} /></g>)}
    <g transform={`translate(510 ${1165 + vive(f, 7, 70)}) rotate(${vive(f, 1.5, 80)}) scale(.62)`}><Lado f={f} p={SILVESTRE} mira={[0, -0.9]} /></g></Capa><SombraTitulo color="#6A2C50" op={0.68} />
    <Etiqueta f={g} t0={a.lago - t} texto="EL LAGO, NO" x={110} y={1400} color="#FFC93C" a={aPantalla(cam, 380, nivel + 60)} /></Lienzo>;
};
