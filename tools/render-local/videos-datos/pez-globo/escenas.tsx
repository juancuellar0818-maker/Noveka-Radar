// Escenas 1 a 6 y registro. f = cuadro local, d = duración, a = anclas de palabras (cuadros).
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, aPantalla, brinca, camaraEn, lim, mezcla, sacude, suave, va, vive } from "@kit/base";
import { Contador, Etiqueta, Lupa, Medida, SombraTitulo } from "@kit/interfaz";
import { Agua, Arena, Buzo, COLCONCHA, Conchita, Corazon, Estalla, Loma, Mar, Nido, Nube, P2, Pez, PezArriba, R, cima } from "./dibujos";
import { Borra, Centro, Cuida, Ella, Otro } from "./escenas-b";
type E = { f: number; d: number; a: Record<string, number> };
export const CX = 540, CY = 965; // centro del círculo en la vista aérea
export const ESC = 0.27; // pez de arriba a escala real: 12 cm contra 1,85 m
const parp = (f: number, t: number) => 1 - 0.95 * Math.exp(-Math.pow((f - t) / 2, 2));

/* ═════════ gancho: del pez al círculo entero ═════════ */
export const PezCentro: React.FC<{ f: number }> = ({ f }) => <g transform={`translate(${CX + vive(f, 16, 64)} ${CY + vive(f, 10, 47, 1)}) rotate(${-24 + vive(f, 20, 80)}) scale(${ESC})`}><PezArriba f={f} bate={0.9} /></g>;
const Novia: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, x: CX, y: CY - 10, z: 3.4 }, { t: a.todo - 5, x: CX, y: CY - 10, z: 3.1, curva: "lineal" }, { t: a.todo + 13, x: CX, y: CY - 5, z: 1.0, curva: "camara" }, { t: a.novia - 4, x: CX, y: CY - 5, z: 1.03, curva: "lineal" }, { t: a.novia + 14, x: CX + 20, y: CY - 10, z: 1.28, curva: "camara" }, { t: d + 3, x: CX + 22, y: CY - 10, z: 1.32, curva: "lineal" }]), en = va(f, a.por - 4, a.novia - a.por + 8, CURVA.entra), ex = mezcla(1240, 655, en), ey = mezcla(760, 932, en), co = brinca(f, a.novia);
  return <Lienzo><Capa cam={cam}><Arena f={f} /><g transform={`translate(${CX} ${CY}) rotate(${vive(f, 0.6, 120)})`}><Nido f={f} /></g>
    {Array.from({ length: 9 }, (_, i) => { const q = ((f + i * 7) % 40) / 40, an = i * 0.7 + 0.3; return <circle key={i} cx={CX + Math.cos(an) * (26 + 80 * q)} cy={CY + Math.sin(an) * (26 + 80 * q)} r={(6 + (i % 3) * 3) * (1 + q)} fill="#FFF3D2" opacity={0.6 * (1 - q)} />; })}
    <PezCentro f={f} />
    {f > a.por - 5 && <g transform={`translate(${ex} ${ey + vive(f, 6, 40)}) rotate(${mezcla(150, 158, en)}) scale(${ESC * 1.12})`}><PezArriba f={f} hembra bate={1 - 0.6 * en} /></g>}
    {co > 0 && <g transform={`translate(${600 + vive(f, 5, 30)} ${mezcla(905, 862, va(f, a.novia, 22))}) scale(${co})`}><Corazon s={0.95 + 0.08 * Math.sin(f / 4)} /></g>}
    <Estalla f={f} t0={a.novia} x={622} y={870} color="#FF8FB0" r={120} />
  </Capa><Agua f={f} op={mezcla(0.5, 0.75, va(f, a.todo, 14))} /><SombraTitulo color="#06305E" />
    <Etiqueta f={f} t0={a.pez} t1={a.todo - 4} texto="PEZ GLOBO" x={110} y={1290} a={aPantalla(cam, CX - 4, CY)} />
    <Etiqueta f={f} t0={a.novia - 2} texto="ELLA" x={770} y={1330} color="#FF9EC2" a={aPantalla(cam, ex, ey)} />
  </Lienzo>;
};

/* ═════════ el pez de cerca ═════════ */
const PezCerca: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.0, y: 930 }, { t: a.doce, z: 1.08, y: 930, curva: "lineal" }, { t: d + 3, z: 1.16, y: 945, curva: "lineal" }]), en = brinca(f, -5, "suave"), px = mezcla(-300, 565, en), py = 860 + vive(f, 13, 58);
  return <Lienzo><Mar f={f} c={["#1FA7C9", "#1674B8", "#123E8C"]} t="#0B2F78" />
    <Capa cam={cam} p={0.6} fondo><Loma p={cima(-100, 250, 1420, 120, 6)} base="#3C86B8" sombra="#1F5494" canto="#1A3F7E" luz="#8FD0E8" /></Capa>
    <Capa cam={cam}><Loma p={[[-300, 1390], [0, 1350], [260, 1376], [540, 1340], [820, 1372], [1100, 1346], [1400, 1380]]} />
      <ellipse cx={px} cy={1420} rx={300} ry={26} fill="#7C3F33" opacity={0.35} />
      <g transform={`translate(${px} ${py}) rotate(${vive(f, 2.4, 70) - 5 * (1 - en)}) scale(1.36)`}><Pez f={f} bate={0.35} parpa={parp(f, a.globo + 5)} mira={[0.35, vive(f, 0.3, 60)]} abre={0.5 + 0.5 * Math.sin(f / 5)} /></g>
      {[0, 1, 2, 3].map((i) => { const q = ((f + i * 11) % 44) / 44; return <circle key={i} cx={px + 390 + vive(f, 10, 20, i)} cy={py - 10 - 330 * q} r={10 + i * 4} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - q} />; })}
      <Medida f={f} t0={a.doce - 3} de={[px - 462, 1095]} a={[px + 368, 1095]} marcas={11} />
    </Capa><SombraTitulo color="#0B2F78" />
    <Etiqueta f={f} t0={a.doce + 4} texto="12 CM" x={440} y={1310} cuerpo={44} a={aPantalla(cam, px - 60, py + 90)} />
  </Lienzo>;
};

/* ═════════ el círculo a escala con un buzo ═════════ */
const Metros: React.FC<E> = ({ f, d, a }) => {
  const s = 0.72, nx = 400, ny = 960, r = R * s, cam = camaraEn(f, [{ t: 0, x: nx, y: ny, z: 1.9 }, { t: a.circulo + 6, x: 540, y: 925, z: 1, curva: "camara" }, { t: d + 3, x: 540, y: 930, z: 1.05, curva: "lineal" }]), b = brinca(f, a.circulo - 2, "suave"), bx = mezcla(1350, 870, b);
  return <Lienzo><Capa cam={cam}><Arena f={f} /><g transform={`translate(${nx} ${ny}) scale(${s})`}><Nido f={f} /></g>
    <g transform={`translate(${nx + vive(f, 8, 40)} ${ny}) rotate(${vive(f, 25, 70)}) scale(${ESC * s})`}><PezArriba f={f} /></g>
    <g transform={`translate(${bx} ${ny + vive(f, 8, 60)}) rotate(${vive(f, 2, 80)}) scale(${(2 * r * 1.75) / 1.85 / 572})`}><Buzo f={f} /></g>
    <Medida f={f} t0={a.mide - 2} de={[nx - r, ny + r + 62]} a={[nx + r, ny + r + 62]} marcas={3} />
  </Capa><Agua f={f} tinte="#0A7F9E" op={0.72} /><SombraTitulo color="#06305E" />
    <Etiqueta f={f} t0={a.mide} texto="PEZ" x={130} y={560} a={aPantalla(cam, nx, ny)} />
    <Etiqueta f={f} t0={a.dos - 2} texto="CASI 2 METROS" x={110} y={1396} cuerpo={40} a={aPantalla(cam, nx - 60, ny + r - 20)} />
  </Lienzo>;
};

/* ═════════ abre la zanja ═════════ */
const Zanjas: React.FC<E> = ({ f, d, a }) => {
  const av = f * 9, cam = camaraEn(f, [{ t: 0, z: 1.02, x: 540, y: 930 }, { t: a.abre, z: 1.06, x: 540, y: 940, curva: "lineal" }, { t: a.zanjas + 6, z: 1.2, x: 510, y: 985, curva: "camara" }, { t: d + 3, z: 1.24, x: 505, y: 985, curva: "lineal" }]), en = brinca(f, -5, "suave"), px = mezcla(-250, 570, en) + vive(f, 14, 40), py = 985 + vive(f, 9, 24), cava = va(f, a.centro, 14), H = (x: number) => 1010 + 26 * Math.sin((x + av) / 95) + 14 * Math.sin((x + av) / 41);
  const lej: P2[] = Array.from({ length: 24 }, (_, i) => [-300 + i * 72, H(-300 + i * 72)]), cer: P2[] = Array.from({ length: 24 }, (_, i) => { const x = -300 + i * 72; return [x, 1262 + 24 * Math.sin((x + av * 1.4) / 120) + 12 * Math.sin((x + av * 1.4) / 47)]; });
  const mk = va(f, a.nada + 2, 10), t = lim(f / d), rec = mezcla(1.02, 0.42, t), lx = 880, ly = 1268, lr = 132 * brinca(f, 2, "suave");
  return <Lienzo><Mar f={f} c={["#5FD8D0", "#1FA3B4", "#0F6E96"]} t="#0B6A8E" />
    <Capa cam={cam} p={0.5} fondo><Loma p={cima(-160 - ((av * 0.25) % 260), 260, 1010, 130, 8)} base="#5DB7B4" sombra="#2A8399" canto="#1F6F8C" luz="#B8F0E0" /></Capa>
    <Capa cam={cam}><Loma p={lej} />
      <path d={`M-300 1150Q200 ${1128 + 14 * cava} ${px - 60} ${1140 + 26 * cava}Q${px + 200} 1130 ${px + 330} 1106L1500 1100V1500H-300Z`} fill="#D3935A" /><path d={`M-300 1172Q200 1150 ${px - 60} ${1164 + 26 * cava}Q${px + 200} 1152 ${px + 330} 1126L1500 1122`} stroke="#A9663F" strokeWidth={10} fill="none" strokeLinecap="round" />
      {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${((i * 113 - av) % 1700 + 1700) % 1700 - 250} ${1190 + (i % 4) * 26}q26 -14 56 0`} stroke="#F3C78A" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />)}
      <Nube f={f} x={px - 90} y={1120} k={0.35 + 0.65 * cava} n={15} s={1.3} />
      <g transform={`translate(${px} ${py}) rotate(${7 + vive(f, 4, 13)}) scale(1.12)`}><Pez f={f} bate={1} mira={[0.6, 0.35]} /></g>
      <Nube f={f + 20} x={px - 10} y={1170} k={cava} n={9} s={0.85} c="#FFEFC9" />
      <Loma p={cer} base="#F6CD90" sombra="#C98450" />
      {Array.from({ length: 12 }, (_, i) => { const x = ((i * 157 - av * 1.4) % 1800 + 1800) % 1800 - 300; return <ellipse key={i} cx={x} cy={1370 + (i % 4) * 60} rx={13} ry={8} fill={i % 2 ? "#A8623E" : "#FFF0CF"} opacity={0.8} />; })}
    </Capa><SombraTitulo color="#0B567E" />
    <Lupa x={lx} y={ly} r={lr}><g transform={`translate(${lx} ${ly}) scale(.27)`}><g transform="translate(-540 -925)"><Arena f={f} /></g><Nido f={f} k={0.55} centro={0} conchas={0} /><g opacity={mk}><path d={`M${-R * 1.25} 0H${-R * 0.3}`} stroke={C.lima} strokeWidth={26} strokeDasharray="60 40" strokeDashoffset={-f * 5} /><path d={`M${-R * 0.42} -70L${-R * 0.2} 0L${-R * 0.42} 70`} stroke={C.lima} strokeWidth={26} fill="none" strokeLinecap="round" /></g><g transform={`translate(${-R * rec} 0) scale(1.15)`}><PezArriba f={f} bate={1} /></g></g></Lupa>
    <Etiqueta f={f} t0={a.zanjas + 1} t1={a.aletas - 8} texto="ZANJA" x={100} y={1330} a={aPantalla(cam, px - 250, 1190)} />
    <Etiqueta f={f} t0={a.aletas - 3} texto="ALETAS" x={100} y={1330} color="#FFC45A" a={aPantalla(cam, px + 12, py + 45)} />
  </Lienzo>;
};

/* ═════════ pasan los días ═════════ */
const Dias: React.FC<E> = ({ f, d, a }) => {
  const k = mezcla(0.16, 1, va(f, 0, a.dias + 6, CURVA.lineal)), cam = camaraEn(f, [{ t: 0, x: CX, y: CY + 20, z: 1.0, r: -7 }, { t: d + 3, x: CX, y: CY + 22, z: 0.9, r: 5, curva: "lineal" }]), an = f * 0.085 - 1.2, rad = R * (0.74 + 0.3 * Math.sin(f / 6.5)), fx = CX + Math.cos(an) * rad, fy = CY + Math.sin(an) * rad;
  return <Lienzo><Capa cam={cam}><Arena f={f} /><g transform={`translate(${CX} ${CY})`}><Nido f={f} k={k} centro={0} conchas={0} /></g>
    <Nube f={f} x={fx} y={fy} k={0.8} s={0.5} n={8} dir={Math.cos(an) > 0 ? 1 : -1} />
    <g transform={`translate(${fx} ${fy}) rotate(${(an * 180) / Math.PI + 180}) scale(${ESC * 1.5})`}><PezArriba f={f} bate={1} /></g>
  </Capa><Agua f={f} tinte="#5A3FB0" op={0.72} /><SombraTitulo color="#2E2070" />
    <Contador f={f} t0={2} t1={a.dias} desde={1} hasta={9} x={370} y={1316} rotulo={["DÍAS"]} formato={(n) => (n > 8.8 ? "7-9" : String(Math.round(n)))} color="#FFC93C" cuerpo={72} />
  </Lienzo>;
};

/* ═════════ adorna las crestas ═════════ */
const Conchas: React.FC<E> = ({ f, d, a }) => {
  const tp = a.crestas + 4, X = [215, 590, 965], yC = 1105, k = va(f, 0, tp - 3, CURVA.viaje), sale = va(f, tp + 5, 26, CURVA.viaje), px = mezcla(mezcla(-190, 322, k), 150, sale) + vive(f, 5, 40), py = mezcla(mezcla(690, 985, k), 850, sale) + vive(f, 9, 34);
  const cam = camaraEn(f, [{ t: 0, z: 1, x: 540, y: 925 }, { t: tp + 2, z: 1.2, x: 540, y: 965, curva: "viaje" }, { t: d + 3, z: 1.04, x: 545, y: 955, curva: "viaje" }]), P = cima(215, 375, 1290, 178, 3), alt = (i: number) => P[i * 4 + 2][1];
  return <Lienzo><Mar f={f} c={["#8F7BF0", "#5A4BC8", "#3A2A8E"]} t="#2A1F78" rayos="#FFD9F0" />
    <Capa cam={cam} p={0.55} fondo><Loma p={cima(-60, 230, 1130, 150, 7)} base="#8C6FD0" sombra="#5A3FA8" canto="#432C8C" luz="#D9C2FF" /></Capa>
    <Capa cam={cam}><Loma p={[[-400, 1290], ...cima(-160, 375, 1290, 178, 1).slice(1, 3), ...P, [1300, 1130], [1500, 1290]]} />
      {X.map((x, i) => [0, 1, 2].map((j) => { const t = i === 1 && j === 1 ? 1e9 : a.ped + (i * 3 + j) * 2.4, g = brinca(f, t); return g <= 0 ? null : <g key={i + "-" + j} transform={`translate(${x + (j - 1) * 66} ${alt(i) + Math.abs(j - 1) * 46 - 12}) scale(${1.45 * g})`}><Conchita c={COLCONCHA[(i + j * 2) % 5]} rot={(j - 1) * 24 + sacude(f, t, 14)} /></g>; }))}
      {f >= tp && <g transform={`translate(590 ${alt(1) - 14}) scale(1.75)`}><Conchita c="#FF9DB0" rot={sacude(f, tp, 20)} /></g>}
      <Estalla f={f} t0={tp} x={590} y={alt(1) - 14} color="#FFD27A" r={150} />
      <g transform={`translate(${px} ${py}) rotate(${mezcla(16, -4, sale) * k}) scale(.98)`}><Pez f={f} bate={0.7} mira={[0.6, 0.5]} abre={f < tp ? 0.4 : 0.9 * (1 - sale)} boca={f < tp ? <Conchita c="#FF9DB0" s={1.75} rot={-10} /> : undefined} parpa={parp(f, tp + 20)} /></g>
      <Loma p={[[-400, 1440], [-60, 1420], [200, 1448], [520, 1416], [820, 1446], [1120, 1420], [1500, 1444]]} base="#F6CD90" sombra="#C98450" />
    </Capa><Halo x={590} y={900} r={500} color="#FFD9F0" op={0.12} /><SombraTitulo color="#2A1F78" />
    <Etiqueta f={f} t0={a.crestas + 1} t1={a.ped + 4} texto="CRESTA" x={740} y={1340} a={aPantalla(cam, 640, 1230)} />
    <Etiqueta f={f} t0={a.concha - 4} texto="CONCHAS" x={700} y={760} color="#FFD27A" a={aPantalla(cam, 965, alt(2) - 14)} />
  </Lienzo>;
};
void suave;
export const ESCENAS: Record<string, React.FC<E>> = { novia: Novia, pez: PezCerca, metros: Metros, zanjas: Zanjas, dias: Dias, conchas: Conchas, centro: Centro, ella: Ella, cuida: Cuida, borra: Borra, otro: Otro };
