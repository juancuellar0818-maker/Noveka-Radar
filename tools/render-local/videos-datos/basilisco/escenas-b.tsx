// Escenas 7 a 11: de frente, cría y adulto, bajo el agua, la persona y el cierre que enlaza con el inicio.
import React from "react";
import { CURVA, Capa, Lienzo, aPantalla, brinca, camaraEn, crece, lim, mezcla, sacude, va, vive } from "@kit/base";
import { Contador, Etiqueta, SombraTitulo } from "@kit/interfaz";
import { AGUA, AguaAtras, AguaFrente, Basilisco, Burbujas, Frente, Gotas, Huellas, MANANA, Nadador, Persona, SOL, Selva, TARDE, ZANCADA } from "./dibujos";
import { Carrera, E, HX, S0, Y, parp } from "./escenas";

/* ═════════ ocho por segundo: a velocidad real, de frente ═════════ */
export const Ocho: React.FC<E> = ({ f, d, a }) => {
  const ph = (f * 8) / 30, cam = camaraEn(f, [{ t: 0, z: 0.72, x: 540, y: 960 }, { t: a.ocho, z: 0.97, x: 540, y: 915, curva: "viaje" }, { t: d + 3, z: 1.05, x: 540, y: 895, curva: "lineal" }]), y = 1040;
  return <Lienzo><Capa cam={cam} p={0.5} fondo><Selva f={f} y={y - 40} av={200} t={SOL} /></Capa><Capa cam={cam}><AguaAtras f={f} y={y - 60} av={0} c={["#49D3D8", "#1787B4", "#0B3B78"]} />
    {Array.from({ length: 9 }, (_, i) => { const q = ((f * 0.05 + i / 9) % 1), k = q * q; return <g key={i} stroke="#fff" fill="none" strokeLinecap="round" opacity={0.15 + 0.6 * k}><path d={`M${540 - 90 - 520 * k} ${y + 10 + 430 * k}q${-60 - 90 * k} ${-16 * k} ${-120 - 190 * k} ${14 * k}M${540 + 90 + 520 * k} ${y + 10 + 430 * k}q${60 + 90 * k} ${-16 * k} ${120 + 190 * k} ${14 * k}`} strokeWidth={4 + 10 * k} /></g>; })}
    <ellipse cx={540} cy={y + 24} rx={250} ry={34} fill="#0B3B78" opacity={0.35} />
    {[-1, 1].map((l) => <ellipse key={l} cx={540 + l * 158} cy={y + 8} rx={86 + 12 * Math.sin(ph * 6.283 + l)} ry={24} fill="#E9FFF8" stroke="#fff" strokeWidth={6} />)}
    <g transform={`translate(540 ${y - 165 + 5 * Math.sin(ph * 12.566)})`}><Frente f={f} ph={ph} /></g>
    {[-1, 1].flatMap((l) => [0, 1, 2].map((j) => <Gotas key={`${l}${j}`} x={540 + l * 165} y={y + 14} t={((f + j * 5 + (l > 0 ? 2 : 0)) % 15) / 15} n={9} s={1.15} sem={j + (l > 0 ? 5 : 0) + Math.floor((f + j * 5) / 15) * 3} dir={l * 0.9} />))}
  </Capa><SombraTitulo color="#083A5E" op={0.8} />
    <Contador f={f} t0={a.cada + 8} t1={a.ocho + 3} desde={0} hasta={8} x={310} y={1330} rotulo={["VECES POR", "SEGUNDO"]} formato={(n) => String(Math.round(n))} color="#FFC93C" cuerpo={76} />
  </Lienzo>;
};

/* ═════════ cría y adulto a escala ═════════ */
export const Peso: React.FC<E> = ({ f, d, a }) => {
  const c = 0.235, s = 1.02, P1 = f / 8, P2 = f / 12, ty = a.adulto - 3, cx = 520, cam = camaraEn(f, [{ t: 0, z: 3.0, x: 560, y: 968 }, { t: ty, z: 3.3, x: 566, y: 966, curva: "lineal" }, { t: ty + 14, z: 0.98, x: 540, y: 935, curva: "camara" }, { t: d + 3, z: 1.04, x: 535, y: 945, curva: "lineal" }]), av = f * 30, en = va(f, ty - 2, 22, CURVA.entra), ax = mezcla(-620, 330, en), cr = mezcla(cx, 850, va(f, ty, 20, CURVA.viaje)), rebota = 16 * Math.abs(Math.sin(P1 * Math.PI)) * va(f, a.dos, 8), hun = 46 + 30 * va(f, a.apenas - 2, 14) + 8 * Math.sin(P2 * 12.566), hc = Y - AGUA * c - rebota;
  return <Lienzo><Capa cam={cam} p={0.55} fondo><Selva f={f} y={Y - 14} av={av * 0.8} t={TARDE} /></Capa><Capa cam={cam}><AguaAtras f={f} y={Y} av={av} c={["#E08A6A", "#8A4488", "#2A2060"]} />
    {f > ty - 4 && <><Huellas hx={ax} hy={Y - AGUA * s + 40} s={s} ph={P2} y={Y} /><g transform={`translate(${ax} ${Y - AGUA * s + hun}) scale(${s})`}><Basilisco f={f} ph={P2} gorda={1.16} tilt={31} boca={0.35 + 0.65 * va(f, a.apenas - 4, 8)} mira={[0.5, mezcla(0, 0.9, va(f, a.apenas, 8))]} susto={0.5 * va(f, a.apenas, 8)} /></g></>}
    <Huellas hx={cr} hy={Y - AGUA * c} s={c} ph={P1} y={Y} /><g transform={`translate(${cr} ${hc}) scale(${c})`}><Basilisco f={f} ph={P1} cresta={0.12} tilt={44} periodo={13} mira={[0.6, -0.1]} parpa={parp(f, a.sobrada)} boca={0.5 * va(f, a.sobrada, 6)} piel={{ base: "#C98C45", som: "#8A5228", canto: "#4E2716", luz: "#F2C878", panza: "#FFF0C6", banda: "#5E3218", cresta: "#E2A04A", rayo: "#7F401B" }} /></g>
    <AguaFrente f={f} y={Y} av={av} c="#8A4488" op={0.24} />{f > a.apenas && <Gotas x={ax + 130} y={Y} t={((f - a.apenas) % 20) / 20} n={18} s={1.25} sem={Math.floor((f - a.apenas) / 20) + 2} dir={0} />}
  </Capa><SombraTitulo color="#33164A" op={0.8} />
    <Etiqueta f={f} t0={a.dos - 2} t1={ty - 4} texto="2 GRAMOS" x={110} y={1330} cuerpo={42} color="#B6F25C" a={aPantalla(cam, cr + 28, hc - 16)} />
    <Etiqueta f={f} t0={a.doscientos} texto="200 GRAMOS" x={110} y={1390} cuerpo={42} color="#FF9A6E" a={aPantalla(cam, ax + 90, Y - AGUA * s + hun - 40)} />
  </Lienzo>;
};

/* ═════════ se hunde y nada ═════════ */
export const Nadando: React.FC<E> = ({ f, d, a }) => {
  const y0 = 850, t1 = a.hunde - 1, q = Math.max(0, f - t1), h = va(f, t1, 20, CURVA.viaje), n = va(f, a.sigue - 2, 14, CURVA.viaje), ph = (f < t1 ? f : t1 + 6 * (1 - Math.exp(-q / 6))) / 15, s = 0.95, hx = mezcla(430, 500, n) + vive(f, 10, 50) * n, hy = mezcla(y0 - AGUA * s + 30, 1090, h) + vive(f, 14, 44) * n, av = f < t1 ? f * 26 : t1 * 26 + q * 3 + Math.max(0, f - a.sigue) * 13 * n;
  const cam = camaraEn(f, [{ t: 0, z: 1.02, x: 540, y: 890 }, { t: t1, z: 1.05, x: 540, y: 890, curva: "lineal" }, { t: t1 + 18, z: 1, x: 540, y: 985, curva: "viaje" }, { t: d + 3, z: 1.12, x: 550, y: 1000, curva: "lineal" }]), pat = 14 * Math.sin(f / 4) * n;
  const pose = q < 4 ? { ph } : { pies: [[[mezcla(40, -168, n), mezcla(190, 62, n) + pat], mezcla(70, 165, n)], [[mezcla(-40, -140, n), mezcla(170, 84, n) - pat], mezcla(95, 170, n)]] as any, brazos: [[mezcla(40, 158, n), mezcla(10, 172, n)], [mezcla(20, 150, n), mezcla(-20, 168, n)]] as any, abre: 1 - n };
  return <Lienzo><Capa cam={cam} p={0.8} fondo><Selva f={f} y={y0 - 14} av={av} t={MANANA} /></Capa><Capa cam={cam}><AguaAtras f={f} y={y0} av={av} c={["#2FB7C4", "#126A9A", "#0A2A66"]} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const x = ((i * 260 - av * 0.9) % 1560 + 1560) % 1560 - 240; return <path key={i} d={`M${x} 2200C${x + vive(f, 26, 70, i)} 1800 ${x + 40 + vive(f, 40, 70, i)} 1560 ${x + vive(f, 60, 70, i)} ${1400 - (i % 3) * 50}C${x + 60 + vive(f, 40, 70, i)} 1560 ${x + 60} 1800 ${x + 60} 2200Z`} fill={i % 2 ? "#0F7F7A" : "#1BA08A"} opacity={0.8} />; })}
    {q < 3 && <Huellas hx={hx} hy={hy} s={s} ph={ph} y={y0} />}<g transform={`translate(${hx} ${hy}) scale(${s * 1.06})`}><Basilisco f={f} tilt={mezcla(34, 5, n)} cola={mezcla(0, -10, n)} onda={mezcla(1, 2.1, n)} periodo={mezcla(16, 22, Math.round(n))} cuello={mezcla(-8, -3, n)} parpa={f < t1 ? mezcla(1, 0.45, va(f, a.cansa - 6, 6)) : 1} boca={f < t1 ? 0.9 * va(f, a.cansa - 8, 6) : 0.1} mira={[0.6, f < t1 ? 0.3 : 0]} {...pose} /></g>
    <AguaFrente f={f} y={y0} av={av} c="#126A9A" op={0.2} /><Gotas x={hx + 40} y={y0} t={q / 24} n={24} s={1.5} sem={12} dir={0} /><Burbujas f={f} x={hx + 250 * n} y={hy + 40} sube={Math.max(60, hy - y0 - 30)} ancho={mezcla(150, 60, n)} n={mezcla(18, 9, Math.round(n))} op={va(f, t1 + 3, 8)} />
  </Capa><SombraTitulo color="#07393F" op={0.8} /><Etiqueta f={f} t0={a.nadando - 2} texto="BAJO EL AGUA" x={110} y={1370} color="#8FF3FF" a={aPantalla(cam, hx - 190, hy + 6 + 0 * n)} />
  </Lienzo>;
};

/* ═════════ ¿y tú? ═════════ */
export const Humano: React.FC<E> = ({ f, d, a }) => {
  const vel = f < a.golpear ? 0.045 : mezcla(0.05, 0.2, va(f, a.golpear, a.cien - a.golpear, CURVA.lineal)), ph = f * 0.045 + (f < a.golpear ? 0 : (f - a.golpear) * (vel - 0.045) * 0.6), inf = crece(f, a.quince - 1) * 0.6 + 0.4 * brinca(f, a.musculos - 2), hx = 480, y = 1050, hu = 46 + 10 * Math.sin(ph * 12.566), rojo = va(f, a.golpear, a.cien - a.golpear + 20), tiem = f > a.cien ? 3 * Math.sin(f * 2.4) : 0;
  const cam = camaraEn(f, [{ t: 0, z: 1.02, x: 540, y: 890 }, { t: a.golpear, z: 1.06, x: 540, y: 890, curva: "lineal" }, { t: a.cien + 4, z: 1.14, x: 530, y: 915, curva: "camara" }, { t: a.quince - 3, z: 1.12, x: 525, y: 920, curva: "lineal" }, { t: a.quince + 8, z: 1.3, x: 510, y: 950, curva: "camara" }, { t: d + 3, z: 1.2, x: 520, y: 925, curva: "lineal" }]), av = f * 4 + Math.max(0, f - a.golpear) * 8;
  return <Lienzo><Capa cam={cam} p={0.7} fondo><Selva f={f} y={y - 14} av={av} t={SOL} /></Capa><Capa cam={cam}><AguaAtras f={f} y={y} av={av} c={["#3FC6D8", "#1780B0", "#0A3570"]} />
    <g transform={`translate(${hx + tiem} ${y - 150 + hu}) scale(${1.02 + 0.03 * sacude(f, a.quince, 1)})`}><Persona f={f} ph={ph} infla={lim(inf, 0, 1.15)} rojo={rojo} grita={va(f, a.golpear, 14)} /></g><AguaFrente f={f} y={y} av={av} c="#1780B0" op={0.3} />
    {f > a.golpear && [0, 1, 2].map((j) => <Gotas key={j} x={hx + 70 - j * 60} y={y} t={((f + j * 6) % 18) / 18} n={9} s={1.0 + 0.5 * rojo} sem={j + Math.floor((f + j * 6) / 18) * 4} dir={-0.3} />)}
    {f <= a.golpear && <Gotas x={hx + 80} y={y} t={(f % 24) / 24} n={8} s={0.8} sem={3} />}
  </Capa><SombraTitulo color="#083A5E" op={0.82} />
    <Etiqueta f={f} t0={a.tu} t1={a.golpear - 9} texto="TÚ" x={150} y={1370} cuerpo={44} a={aPantalla(cam, hx + 10, y - 170 + hu)} />
    {f < a.quince - 3 && <Contador f={f} t0={a.golpear + 6} t1={a.cien + 2} desde={5} hasta={108} x={290} y={1360} rotulo={["KM POR", "HORA"]} formato={(n) => (n > 104 ? "+100" : String(Math.round(n)).padStart(4, " "))} color="#FF6A4A" cuerpo={72} />}
    <Etiqueta f={f} t0={a.quince + 2} texto="POTENCIA x15" x={110} y={1370} cuerpo={44} color="#FFC93C" a={aPantalla(cam, hx + 6, y - 95 + hu)} />
  </Lienzo>;
};

/* ═════════ cierre: enlaza con el primer cuadro ═════════ */
export const Cierre: React.FC<E> = ({ f, d, a }) => {
  const ph = (f - d) / 11, en = va(f, a.para - 6, a.correr - a.para + 14, CURVA.entra), hx = mezcla(-760, HX, en), av = ph * ZANCADA * S0, atras = f < a.para ? 0 : Math.pow((f - a.para) / 10, 1.7) * 130, nx = mezcla(1180, 560, va(f, -4, 16, CURVA.entra)) - atras;
  const cam = camaraEn(f, [{ t: 0, z: 1.2, x: 560, y: 960 }, { t: a.para - 2, z: 1.25, x: 555, y: 960, curva: "lineal" }, { t: a.el, z: 1, x: 540, y: 925, curva: "viaje" }, { t: d, z: 1, x: 540, y: 925 }]);
  return <Lienzo><Carrera f={f - d} ph={ph} cam={cam} hx={hx} av={av} pose={{ mira: [0.6, 0], boca: 0.25 }} atras={nx > -300 ? <g transform={`translate(${nx} ${Y + 4 + vive(f, 9, 30)}) rotate(${vive(f, 4, 30, 1)}) scale(1.35)`}><Nadador f={f} /></g> : null}>
    {nx > -300 && <Gotas x={nx + 120} y={Y} t={(f % 20) / 20} n={9} s={0.9} sem={Math.floor(f / 20) + 6} />}
  </Carrera><SombraTitulo color="#07393F" op={0.8} />
    <Etiqueta f={f} t0={a.nada - 5} t1={a.para - 11} texto="TÚ" x={150} y={1330} cuerpo={44} color="#8FF3FF" a={aPantalla(cam, nx + 40, Y - 40)} />
  </Lienzo>;
};
