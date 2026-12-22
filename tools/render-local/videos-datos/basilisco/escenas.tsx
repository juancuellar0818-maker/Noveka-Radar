// Escenas 1 a 6 y registro. f = cuadro local, d = duración, a = anclas de palabras (cuadros).
import React from "react";
import { C, CURVA, Capa, Halo, Lienzo, Trama, aPantalla, anticipa, brinca, camaraEn, crece, lim, mezcla, sacude, va, vive } from "@kit/base";
import { Etiqueta, Foco, Lupa, SombraTitulo } from "@kit/interfaz";
import { AGUA, AguaAtras, AguaFrente, Basilisco, Burbujas, Colombia, Gavilan, Gotas, Huellas, MANANA, P2, PataGigante, Rama, SOL, Selva, TARDE, Tono, ZANCADA, pata } from "./dibujos";
import { Cierre, Humano, Nadando, Ocho, Peso } from "./escenas-b";
export type E = { f: number; d: number; a: Record<string, number> };
export const parp = (f: number, t: number) => 1 - 0.95 * Math.exp(-Math.pow((f - t) / 2, 2));
export const Y = 1010, S0 = 1.05, HX = 455;

/** Carrera completa: selva, agua, huecos y animal. Sirve de base a varios planos. */
export const Carrera: React.FC<{ f: number; ph: number; cam: ReturnType<typeof camaraEn>; t?: Tono; hx?: number; y?: number; s?: number; av?: number; hunde?: number; pose?: any; desde?: number; agua?: [string, string, string]; atras?: React.ReactNode; children?: React.ReactNode; velo?: number }> = ({ f, ph, cam, t = MANANA, hx = HX, y = Y, s = S0, av = ph * ZANCADA * s, hunde = 0, pose = {}, desde, agua, atras, children, velo = 0.3 }) => {
  const hy = y - AGUA * s + hunde + 7 * Math.sin(ph * 12.566 + 1);
  return <><Capa cam={cam} p={0.8} fondo><Selva f={f} y={y - 14} av={av} t={t} /></Capa><Capa cam={cam}><AguaAtras f={f} y={y} av={av} c={agua} />{atras}
    <Huellas hx={hx} hy={hy} s={s} ph={ph} y={y} desde={desde} />
    <g transform={`translate(${hx} ${hy}) scale(${s})`}><Basilisco f={f} ph={ph} {...pose} /></g>
    <AguaFrente f={f} y={y} av={av} op={velo} />{children}</Capa></>;
};

/* ═════════ gancho: corre, frena y se hunde ═════════ */
const Gancho: React.FC<E> = ({ f, d, a }) => {
  const t0 = a.frena, q = f - t0, ph = (f < t0 ? f : t0 + 5 * (1 - Math.exp(-q / 5))) / 11, h = f < t0 + 9 ? 0 : Math.pow((f - t0 - 9) / 13, 2) * 210, hun = Math.min(h, 900), mira = f > t0 + 2;
  const cam = camaraEn(f, [{ t: 0, z: 1, x: 540, y: 925 }, { t: a.agua, z: 1.05, x: 530, y: 935, curva: "lineal" }, { t: t0 + 6, z: 1.13, x: 560, y: 900, curva: "camara" }, { t: d + 3, z: 1.16, x: 560, y: 945, curva: "lineal" }]), cae = f - (a.hunde - 2);
  return <Lienzo><Carrera f={f} ph={ph} cam={cam} hunde={hun} pose={{ susto: brinca(f, t0 + 1), mira: mira ? [-0.1, 0.9 * va(f, t0 + 8, 5)] : [0.6, 0], boca: 0.25 + 0.75 * va(f, t0 + 3, 5), tilt: 36 + 12 * va(f, t0, 7), brazos: mira ? [[-18 + 26 * Math.sin(f * 1.1), -40 + 30 * Math.sin(f * 1.1)], [-30 - 26 * Math.sin(f * 1.1), -50 - 30 * Math.sin(f * 1.1)]] : undefined }}>
    <Gotas x={HX + 60} y={Y} t={cae / 26} n={26} s={1.7} sem={9} dir={0} />
    {cae > 0 && [0, 1].map((i) => <ellipse key={i} cx={HX + 70} cy={Y} rx={90 + (cae - i * 6) * 15} ry={10 + (cae - i * 6) * 0.9} fill="none" stroke="#fff" strokeWidth={8} opacity={cae > i * 6 ? 0.8 * lim(1 - (cae - i * 6) / 26) : 0} />)}
    <Burbujas f={f} x={HX + 60} y={Y + 330} sube={310} ancho={170} op={va(f, a.hunde, 8)} />
  </Carrera><SombraTitulo color="#07393F" op={0.8} /></Lienzo>;
};

/* ═════════ quién es y dónde vive ═════════ */
const QUIETO = { tilt: 13, pies: [[[62, 70], 8], [[104, 62], 6]] as [P2, number][], brazos: [[108, 62], [100, 56]] as [number, number][], abre: 0, cuello: -4, onda: 0.35, cola: -16, periodo: 80 };
const Vive: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.12, x: 590, y: 900 }, { t: a.tambien, z: 1.2, x: 600, y: 890, curva: "lineal" }, { t: a.tambien + 14, z: 0.98, x: 545, y: 925, curva: "camara" }, { t: d + 3, z: 1.02, x: 545, y: 930, curva: "lineal" }]), r = 205 * crece(f, a.tambien - 2), lx = 735, ly = 1235, hx = 420, hy = 835, k = va(f, a.colombia - 2, 8);
  return <Lienzo><Capa cam={cam} p={0.7} fondo><Selva f={f} y={1130} av={120 + f * 0.6} t={TARDE} /></Capa><Capa cam={cam}><AguaAtras f={f} y={1150} av={f * 2} c={["#D9785F", "#7A3D7E", "#2A2060"]} /><AguaFrente f={f} y={1150} av={f * 2} c="#7A3D7E" op={0.15} />
    <Halo x={760} y={620} r={420} color="#FFE3A0" op={0.55} /><g transform={`translate(${hx + 30} ${hy + 92})`}><Rama f={f} /></g>
    <g transform={`translate(${hx} ${hy + vive(f, 3, 46)}) scale(1.08)`}><Basilisco f={f} {...QUIETO} cresta={0.35 + 0.65 * brinca(f, a.basilisco - 2, "suave")} parpa={parp(f, a.tambien + 4)} mira={[mezcla(0.6, -0.2, va(f, a.tambien, 6)), mezcla(0, 0.8, va(f, a.tambien, 6))]} gorda={1 + 0.05 * Math.sin(f / 7)} /></g></Capa>
    <SombraTitulo color="#33164A" op={0.8} /><Lupa x={lx} y={ly} r={r} aro="#FFD23F"><rect x={400} y={900} width={700} height={700} fill="#1C6FA8" /><Trama caja={[500, 1010, 460, 450]} color="#0E3F78" paso={11} g={{ ang: 60, desde: 1300, hasta: 1660, max: 0.9 }} /><g transform={`translate(${lx} ${ly + 4}) scale(${1.02 + 0.05 * Math.sin(f / 11)})`}><Colombia f={f} k={k} /></g></Lupa>
    <Etiqueta f={f} t0={a.basilisco} t1={a.tambien + 8} texto="BASILISCO" x={110} y={1230} color="#FFD23F" a={aPantalla(cam, hx + 150, hy - 20)} />
    <Etiqueta f={f} t0={a.colombia} texto="VIVE AQUÍ" x={110} y={1190} a={[lx - 58, ly - 62]} />
  </Lienzo>;
};

/* ═════════ el susto y la huida ═════════ */
const Susto: React.FC<E> = ({ f, d, a }) => {
  const t1 = a.tira - 2, t2 = a.rio + 3, sal = lim((f - t1) / (t2 - t1)), corre = Math.max(0, f - t2), ph = f < t2 ? -0.1 + 0.1 * sal : corre / 9.5, av = f < t2 ? 380 * sal : 380 + corre * 41, rx = 330 - (f < t1 ? 0 : 640 * sal * 0.62 + corre * 41 * 1.0);
  const aga = va(f, a.asusta, 6) * (1 - va(f, t1, 3)), yq = 800, ya = Y - AGUA * S0, hx = mezcla(330, HX, sal), hy = f < t1 ? yq + 16 * aga : f < t2 ? mezcla(yq, ya, sal) - 230 * Math.sin(Math.PI * sal) * (1 - 0.25 * sal) : ya + 24 * Math.exp(-corre / 5) + 7 * Math.sin(ph * 12.566);
  const gk = va(f, a.asusta - 12, 30, CURVA.lineal), k = va(f, t1, 5), cam = camaraEn(f, [{ t: 0, z: 1.05, x: 540, y: 900 }, { t: a.asusta, z: 1.12, x: 520, y: 880, curva: "lineal" }, { t: t1 + 6, z: 0.93, x: 545, y: 900, curva: "camara" }, { t: t2 + 5, z: 1.03, x: 540, y: 925, curva: "viaje" }, { t: d + 3, z: 1.12, x: 535, y: 930, curva: "lineal" }]);
  const quieto = f < t1, volando = f >= t1 && f < t2;
  return <Lienzo><Capa cam={cam} p={0.8} fondo><Selva f={f} y={Y - 14} av={av} t={SOL} /></Capa>
    <g transform={`translate(${mezcla(1240, -260, gk)} ${535 + 45 * Math.sin(gk * Math.PI)}) rotate(${-14}) scale(${0.6 + 0.22 * Math.sin(Math.PI * gk)})`}><Gavilan f={f} /></g>
    <Capa cam={cam}><AguaAtras f={f} y={Y} av={av} />{f >= t2 && <Huellas hx={hx} hy={hy} s={S0} ph={ph} y={Y} desde={0} />}
      <g transform={`translate(${rx - 40} ${yq + 88}) rotate(${sacude(f, t1, 5, 14, 12)})`}><g transform="translate(-150 0)"><Rama f={f} /></g></g>
      <g transform={`translate(${hx} ${hy}) scale(${S0}) rotate(${volando ? mezcla(-16, 10, sal) : 0})`}>{quieto ? <Basilisco f={f} {...QUIETO} tilt={13 + 7 * aga} cresta={0.6 + 0.4 * aga} susto={brinca(f, a.asusta - 1)} mira={[0.2, -0.95 * va(f, a.asusta - 6, 5)]} boca={0.6 * aga} /> : volando ? <Basilisco f={f} susto={0.8} boca={0.7} mira={[0.6, 0.4]} tilt={mezcla(16, 34, sal)} pies={[[[mezcla(-150, 98, sal), mezcla(130, 104, sal)], mezcla(130, 14, sal)], [[mezcla(-120, -100, sal), mezcla(150, 70, sal)], 128]]} brazos={[[10, -20], [-10, -40]]} abre={1} /> : <Basilisco f={f} ph={ph} susto={0.6} boca={0.4} mira={[0.6, 0]} />}</g>
      <AguaFrente f={f} y={Y} av={av} /><Gotas x={HX + 130} y={Y} t={corre / 22} n={24} s={1.5} sem={4} dir={0.2} />
    </Capa><SombraTitulo color="#083A5E" op={0.8} />{k < 0 && null}
    <Etiqueta f={f} t0={a.dos - 2} texto="DOS PATAS" x={110} y={1330} a={aPantalla(cam, hx + 12, hy + 6)} />
  </Lienzo>;
};

/* ═════════ los flecos ═════════ */
const Dedos: React.FC<E> = ({ f, d, a }) => {
  const ab = mezcla(0.02, 1, lim(anticipa(f, a.abren), 0, 1.12)), baja = va(f, a.abren - 5, 7, CURVA.sale), cam = camaraEn(f, [{ t: 0, z: 0.86, x: 540, y: 970 }, { t: 14, z: 1.0, x: 540, y: 935, curva: "camara" }, { t: a.abren - 6, z: 1.06, x: 560, y: 925, curva: "lineal" }, { t: a.abren + 8, z: 1.16, x: 575, y: 895, curva: "camara" }, { t: d + 3, z: 1.2, x: 580, y: 890, curva: "lineal" }]), q = f - a.abren, s = 1.06 - 0.06 * baja;
  return <Lienzo><Foco f={f} cy={900} centro={q > 0 ? "#0F5A6E" : "#17404E"} /><Capa cam={cam}>
    {q > -2 && [0, 1, 2, 3].map((i) => { const u = ((q - i * 7) % 34) / 34; return q < i * 7 ? null : <ellipse key={i} cx={560} cy={880} rx={250 + 420 * u} ry={300 + 430 * u} fill="none" stroke={i % 2 ? "#8FF3FF" : "#fff"} strokeWidth={13 * (1 - u) + 2} opacity={0.75 * (1 - u)} />; })}
    <Halo x={560} y={860} r={560} color="#4FE0E0" op={0.4 * va(f, a.abren, 10)} />
    <g transform={`translate(${520 + vive(f, 5, 60)} ${1090 + 330 * (1 - brinca(f, -4, "suave"))}) rotate(${vive(f, 1.6, 70) + 2}) scale(${s})`}><PataGigante f={f} abre={ab} /></g>
    {q > 0 && Array.from({ length: 16 }, (_, i) => { const u = lim(q / 24), g = i * 0.393 + 0.2; return <circle key={i} cx={560 + Math.cos(g) * (300 + 300 * u)} cy={870 + Math.sin(g) * (330 + 300 * u)} r={(7 + (i % 3) * 5) * (1 - u)} fill="#EFFFFC" />; })}
  </Capa><SombraTitulo color="#061B26" op={0.7} />
    <Etiqueta f={f} t0={a.dedos} t1={a.flecos - 5} texto="PATA DE ATRÁS" x={110} y={1370} a={aPantalla(cam, 505, 1180)} />
    <Etiqueta f={f} t0={a.flecos} texto="FLECOS" x={690} y={1300} color="#FFC45A" a={aPantalla(cam, 646, 812)} />
  </Lienzo>;
};

/* ═════════ cámara lenta: una sola pata ═════════ */
const LY = 985, LS = 1.85, LX = 480;
const Lenta: React.FC<{ f: number; ph: number; cam: ReturnType<typeof camaraEn>; k?: number }> = ({ f, ph, cam }) => { const av = (ph + 0.3) * ZANCADA * LS, hy = LY - AGUA * LS; return <><Capa cam={cam} p={0.7} fondo><Selva f={f} y={LY - 10} av={av * 0.6} /></Capa><Capa cam={cam}><AguaAtras f={f} y={LY} av={av} c={["#2FC3C6", "#0F7391", "#07304F"]} /><Huellas hx={LX} hy={hy} s={LS} ph={ph} y={LY} desde={0} solo={0} />
  <g transform={`translate(${LX} ${hy}) scale(${LS})`}><Basilisco f={f} ph={ph} pies={[[[pata(ph).x, pata(ph).y], pata(ph).ang], [[pata(ph + 0.5).x + 16, pata(ph + 0.5).y - 6], pata(ph + 0.5).ang]]} abre={lim(ph < -0.02 ? 0.55 : ph < 0.48 ? 1 : 1 - (ph - 0.48) * 7, 0, 1)} periodo={90} /></g><AguaFrente f={f} y={LY} av={av} op={0.2} /></Capa></>; };
const Golpe: React.FC<E> = ({ f, d, a }) => {
  const g = a.golpea + 2, ph = f < g ? mezcla(-0.3, 0, va(f, 0, g, CURVA.lineal)) : f < a.empuja ? 0.09 * va(f, g, a.empuja - g, CURVA.entra) : f < a.abre ? mezcla(0.09, 0.24, va(f, a.empuja, a.abre - a.empuja, CURVA.lineal)) : mezcla(0.24, 0.36, va(f, a.abre, d - a.abre, CURVA.lineal));
  const cam = camaraEn(f, [{ t: 0, z: 0.88, x: 590, y: 860 }, { t: g - 2, z: 1.0, x: 610, y: 940, curva: "viaje" }, { t: g + 5, z: 1.12, x: 625, y: 965, curva: "camara" }, { t: a.abajo, z: 1.08, x: 590, y: 1010, curva: "viaje" }, { t: a.hueco + 6, z: 1.2, x: 560, y: 1045, curva: "viaje" }, { t: d + 3, z: 1.24, x: 548, y: 1050, curva: "lineal" }]), L = pata(ph), hy = LY - AGUA * LS, px = LX + (L.x + 60 * Math.cos((L.ang * Math.PI) / 180)) * LS, py = hy + (L.y + 60 * Math.sin((L.ang * Math.PI) / 180)) * LS;
  return <Lienzo><Lenta f={f} ph={ph} cam={cam} /><SombraTitulo color="#06303F" op={0.82} />
    <Etiqueta f={f} t0={a.golpea + 1} t1={a.empuja - 6} texto="1 GOLPE" x={110} y={1330} cuerpo={40} a={aPantalla(cam, px - 60, py + 8)} />
    <Etiqueta f={f} t0={a.empuja} t1={a.abre - 4} texto="2 EMPUJE" x={110} y={1370} cuerpo={40} a={aPantalla(cam, px, py)} />
    <Etiqueta f={f} t0={a.hueco - 2} texto="3 HUECO DE AIRE" x={110} y={1450} cuerpo={40} color="#8FF3FF" a={aPantalla(cam, px - 78, py - 30)} />
    {f > a.empuja && f < a.abre + 4 && <g transform={`translate(${aPantalla(cam, px + 190, py - 30).join(" ")})`} opacity={va(f, a.empuja, 5) * (1 - va(f, a.abre - 2, 6))}>{[0, 1].map((i) => <path key={i} d={`M-34 ${-40 + i * 52 + ((f * 2) % 26)}L0 ${-6 + i * 52 + ((f * 2) % 26)}L34 ${-40 + i * 52 + ((f * 2) % 26)}`} stroke={C.lima} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}</g>}
  </Lienzo>;
};
const Saca: React.FC<E> = ({ f, d, a }) => {
  const ph = f < a.cierre ? mezcla(0.36, 0.47, va(f, 0, a.cierre, CURVA.lineal)) : f < a.saca ? mezcla(0.47, 0.51, va(f, a.cierre, a.saca - a.cierre, CURVA.lineal)) : mezcla(0.51, 0.8, va(f, a.saca, d - a.saca + 4, CURVA.lineal));
  const cam = camaraEn(f, [{ t: 0, z: 1.34, x: 480, y: 1060 }, { t: a.cierre, z: 1.42, x: 420, y: 1060, curva: "lineal" }, { t: a.saca + 9, z: 1.06, x: 420, y: 965, curva: "camara" }, { t: d + 3, z: 1.02, x: 425, y: 955, curva: "lineal" }]), L = pata(ph), hy = LY - AGUA * LS;
  return <Lienzo><Lenta f={f} ph={ph} cam={cam} /><SombraTitulo color="#06303F" op={0.82} />
    <Etiqueta f={f} t0={a.pie - 3} texto="PIE AFUERA" x={110} y={1330} cuerpo={40} color="#FFC93C" a={aPantalla(cam, LX + (L.x + 26 * Math.cos((L.ang * Math.PI) / 180)) * LS, hy + (L.y + 26 * Math.sin((L.ang * Math.PI) / 180)) * LS)} />
  </Lienzo>;
};
export const ESCENAS: Record<string, React.FC<E>> = { gancho: Gancho, colombia: Vive, susto: Susto, dedos: Dedos, golpe: Golpe, saca: Saca, ocho: Ocho, peso: Peso, nadando: Nadando, humano: Humano, cierre: Cierre };
