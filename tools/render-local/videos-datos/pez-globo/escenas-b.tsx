// Escenas 7 a 11: arena fina, la visita, la guardia, el mar que borra y vuelta a empezar.
import React from "react";
import { CURVA, Capa, Halo, Lienzo, Trama, aPantalla, brinca, camaraEn, lim, mezcla, sacude, suave, va, vive } from "@kit/base";
import { Contador, Etiqueta, SombraTitulo } from "@kit/interfaz";
import { Agua, Arena, COLCONCHA, Conchita, Corazon, Estalla, Huevos, Loma, Mar, Nido, Nube, P2, Pez, PezArriba, R, cima } from "./dibujos";
type E = { f: number; d: number; a: Record<string, number> };
const CX = 540, CY = 965, ESC = 0.27;
const parp = (f: number, t: number) => 1 - 0.95 * Math.exp(-Math.pow((f - t) / 2, 2));

/* ═════════ arena fina al centro ═════════ */
export const Centro: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, x: CX, y: CY, z: 1.05 }, { t: a.junta + 8, x: CX, y: CY - 6, z: 1.75, curva: "viaje" }, { t: a.huevos - 6, x: CX, y: CY - 6, z: 1.85, curva: "lineal" }, { t: a.huevos + 8, x: CX, y: CY + 4, z: 2.15, curva: "camara" }, { t: d + 3, x: CX, y: CY + 4, z: 2.2, curva: "lineal" }]), an = f * 0.05 + 0.6, q = va(f, a.fina, 24), fx = CX + Math.cos(an) * R * mezcla(0.3, 0.33, q), fy = CY + Math.sin(an) * R * mezcla(0.3, 0.33, q), h = brinca(f, a.huevos - 2);
  return <Lienzo><Capa cam={cam}><Arena f={f} /><g transform={`translate(${CX} ${CY})`}><Nido f={f} centro={va(f, a.junta, a.fina - a.junta + 18, CURVA.lineal)} />
      {Array.from({ length: 84 }, (_, i) => { const t = ((f * 1.5 + i * 17) % 60) / 60, w = ((Math.floor(i % 28) + 0.5) / 28) * 6.283, r = R * mezcla(1, 0.2, t); return <circle key={i} cx={Math.cos(w) * r + vive(f, 3, 15, i)} cy={Math.sin(w) * r} r={3.2 + (i % 3) * 1.5} fill={i % 4 ? "#FFF8E4" : "#FFE08A"} opacity={0.95 * Math.sin(Math.PI * t) * va(f, a.centro - 4, 8)} />; })}
      {h > 0 && <g transform={`scale(${0.62 * h})`}><circle r={118} fill="#FFF9EC" opacity={0.6} /><circle r={118} fill="none" stroke="#FF7FA8" strokeWidth={9} strokeDasharray="30 20" strokeDashoffset={-f * 2} /><Huevos f={f} k={va(f, a.huevos - 2, 14)} n={20} plano={0.85} /></g>}</g>
    <g transform={`translate(${fx} ${fy}) rotate(${(an * 180) / Math.PI + 98}) scale(${ESC})`}><PezArriba f={f} bate={1} /></g>
    <Estalla f={f} t0={a.huevos} x={CX} y={CY} color="#FF9EC2" r={120} />
  </Capa><Agua f={f} tinte="#0C5A78" op={0.75} /><SombraTitulo color="#083E5E" />
    <Etiqueta f={f} t0={a.fina - 4} t1={a.huevos - 6} texto="ARENA FINA" x={110} y={1330} color="#FFE7A8" a={aPantalla(cam, CX - 92, CY + 60)} />
    <Etiqueta f={f} t0={a.huevos + 2} texto="AQUÍ VAN" x={110} y={1360} color="#FF9EC2" a={aPantalla(cam, CX - 10, CY + 24)} />
  </Lienzo>;
};

/* ── adentro del nido, de lado: corona de crestas al fondo y piso claro con el laberinto ── */
const Adentro: React.FC<{ f: number; cam: ReturnType<typeof camaraEn>; mar: [string, string, string]; t: string; rayos?: string; noche?: number; children: React.ReactNode }> = ({ f, cam, mar, t, rayos, noche = 0, children }) => {
  const P = cima(-80, 176, 1130, 118, 8), P2_ = cima(-170, 205, 1095, 150, 7);
  return <><Mar f={f} c={mar} t={t} rayos={rayos} />
    <Capa cam={cam} p={0.75} fondo><Loma p={P2_} base={noche ? "#5B5AA8" : "#C9788A"} sombra={noche ? "#38357E" : "#8E4470"} canto={noche ? "#2A2768" : "#6B2F62"} luz={noche ? "#9FA6F0" : "#FFC0B8"} /></Capa>
    <Capa cam={cam}><Loma p={P} base={noche ? "#8C86C8" : "#EDB97C"} sombra={noche ? "#4F4A98" : "#BC7450"} canto={noche ? "#3A3580" : "#8A4A3C"} luz={noche ? "#D3D6FF" : "#FFF1CC"} />
      {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${-80 + i * 176} ${P[i * 4 + 2][1] - 8}) scale(.95)`} opacity={noche ? 0.8 : 1}><Conchita c={COLCONCHA[(i * 2) % 5]} rot={vive(i * 9, 22, 30)} /></g>)}
      <path d="M-500 1140Q540 1096 1600 1140V2300H-500Z" fill={noche ? "#A9A4DC" : "#FBE2B2"} /><Trama caja={[-200, 1130, 1500, 780]} color={noche ? "#5A55A8" : "#D79A5C"} paso={13} g={{ ang: 90, desde: 1230, hasta: 1800, max: 0.8 }} />
      {Array.from({ length: 26 }, (_, i) => { const y = 1176 + Math.floor(i / 5) * 62, z = 0.7 + Math.floor(i / 5) * 0.16, x = -160 + (i % 5) * 300 + (Math.floor(i / 5) % 2) * 130, p: P2[] = [[x, y], [x + 50 * z, y - 14 * z], [x + 104 * z, y + 10 * z], [x + 160 * z, y - 8 * z], [x + 210 * z, y + 12 * z]]; return <g key={i} fill="none" strokeLinecap="round"><path d={suave(p, false)} stroke={noche ? "#6C66B8" : "#CF9660"} strokeWidth={13 * z} transform="translate(0 7)" /><path d={suave(p, false)} stroke={noche ? "#D9DAFF" : "#FFF8E4"} strokeWidth={11 * z} /></g>; })}
      {children}</Capa></>;
};

/* ═════════ ella llega y revisa ═════════ */
export const Ella: React.FC<E> = ({ f, d, a }) => {
  const en = va(f, 0, a.llega + 16, CURVA.entra), duda = f >= a.que - 3, ex = mezcla(1450, 735, en) + vive(f, 8, 50), ey = 960 + vive(f, 11, 44) - 14 * va(f, a.que, 14), nerv = f > a.revisa ? Math.sin(f * 0.9) * 3 : 0, hx = 200 + nerv, hy = 1010 + vive(f, 7, 21);
  const my = f < a.revisa ? 0 : f < a.que ? Math.sin((f - a.revisa) / 5) : -0.8, cam = camaraEn(f, [{ t: 0, z: 1, x: 540, y: 925 }, { t: a.revisa + 4, z: 1.12, x: 570, y: 945, curva: "viaje" }, { t: a.que + 6, z: 1.0, x: 540, y: 920, curva: "viaje" }, { t: d + 3, z: 1.05, x: 540, y: 915, curva: "lineal" }]);
  const G = [[250, 640, a.que], [540, 600, a.convence - 2], [830, 640, a.convence + 6]], no = va(f, a.todavia, 8);
  return <Lienzo><Adentro f={f} cam={cam} mar={["#FF8E8A", "#C94F8E", "#5A2A86"]} t="#5A1F70" rayos="#FFE3B0">
    <ellipse cx={hx} cy={1190} rx={150} ry={20} fill="#7C3F33" opacity={0.35} /><ellipse cx={ex} cy={1215} rx={220} ry={26} fill="#7C3F33" opacity={0.35} />
    <g transform={`translate(${hx} ${hy}) rotate(${vive(f, 3, 26)}) scale(.62)`}><Pez f={f} bate={0.9} mira={[0.8, -0.15]} pena={va(f, a.revisa, 10)} parpa={parp(f, a.convence + 14)} /></g>
    {f > a.revisa && [0, 1].map((i) => { const q = ((f + i * 16) % 32) / 32; return <path key={i} d="M0 -14Q12 6 0 12Q-12 6 0 -14Z" transform={`translate(${hx + 40 + i * 44} ${hy - 96 - 34 * q}) rotate(20)`} fill="#D9F4FF" opacity={1 - q} />; })}
    <g transform={`translate(${ex} ${ey}) rotate(${-my * 7}) scale(-.94 .94)`}><Pez f={f} hembra bate={0.35 + 0.5 * (1 - en)} mira={[0.6, my]} parpa={parp(f, a.revisa - 6)} abre={0.3} /></g>
    {duda && G.map(([x, y, t], i) => { const g = brinca(f, t), dx = sacude(f, a.sabe + i * 2, 12); return g <= 0 ? null : <g key={i} transform={`translate(${x + dx + vive(f, 4, 50, i)} ${y + vive(f, 7, 60, i * 2)}) scale(${g})`}><circle r={112} cy={9} fill="#4A1C66" opacity={0.6} /><circle r={112} fill="#FFF7EA" /><circle r={112} fill="none" stroke="#FFC93C" strokeWidth={9} />
      {i === 0 ? <g transform="scale(.2)"><Nido f={f} conchas={0} /></g> : i === 1 ? <g>{[[-34, 16, 0], [36, 20, 1], [0, -34, 2]].map(([u, v, c]) => <g key={c} transform={`translate(${u} ${v}) scale(1.35)`}><Conchita c={COLCONCHA[[1, 3, 2][c]]} rot={c * 30 - 30} /></g>)}</g> : <g><path d={suave([[-78, 46], [-40, 0], [0, -40], [40, 0], [78, 46], [0, 58]])} fill="#E9B877" /><path d={suave([[-78, 46], [-40, 0], [0, -40], [10, 10], [-10, 50]])} fill="#FFE7B8" />{Array.from({ length: 16 }, (_, k) => <circle key={k} cx={-50 + ((k * 37) % 100)} cy={12 + ((k * 23) % 38)} r={4} fill={k % 2 ? "#C98448" : "#FFFFFF"} />)}</g>}
      <g transform={`translate(76 -72) scale(${brinca(f, a.todavia + i * 3) || 0.001})`}><circle r={40} fill="#EF3A23" /><text textAnchor="middle" y={21} fontFamily={`"Archivo Variable", sans-serif`} fontWeight={900} fontSize={60} fill="#fff">?</text></g></g>; })}
    {duda && no < 2 && [[700, 800, 13], [670, 760, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * brinca(f, a.que - 2 + i * 2)} fill="#FFF7EA" />)}
  </Adentro><SombraTitulo color="#5A1F70" />
    <Etiqueta f={f} t0={a.llega + 4} t1={a.que - 5} texto="HEMBRA" x={740} y={1330} color="#FFB0C8" a={aPantalla(cam, ex + 40, ey + 60)} />
    <Etiqueta f={f} t0={a.que + 2} t1={a.todavia - 4} texto="¿TAMAÑO?" x={100} y={790} color="#FFC93C" a={aPantalla(cam, 250, 690)} />
    <Etiqueta f={f} t0={a.todavia + 2} texto="NADIE LO SABE" x={390} y={1360} color="#FFC93C" a={aPantalla(cam, ex, ey + 70)} />
  </Lienzo>;
};

/* ═════════ de guardia ═════════ */
export const Cuida: React.FC<E> = ({ f, d, a }) => {
  const cam = camaraEn(f, [{ t: 0, z: 1.1, x: 540, y: 960 }, { t: a.cuida + 4, z: 1.0, x: 540, y: 930, curva: "viaje" }, { t: a.huevos + 8, z: 1.2, x: 540, y: 1000, curva: "camara" }, { t: d + 3, z: 1.14, x: 540, y: 985, curva: "lineal" }]), ph = Math.sin((f - 4) / 17), px = 540 + 74 * ph, py = 930 + vive(f, 12, 36), co = brinca(f, a.acepta);
  return <Lienzo><Adentro f={f} cam={cam} mar={["#1B2C86", "#24349E", "#2E2A88"]} t="#0C1250" rayos="#9FB6FF" noche={1}>
    <Halo x={540} y={1240} r={420} color="#FF9EC2" op={0.5} /><ellipse cx={540} cy={1268} rx={218} ry={64} fill="#6C66B8" /><g transform="translate(540 1240) scale(1.25)"><Huevos f={f} k={va(f, a.acepta - 6, 18)} n={34} plano={0.3} /></g>
    {Array.from({ length: 5 }, (_, i) => { const q = ((f + i * 9) % 45) / 45; return <path key={i} d="M-60 0Q-20 -16 20 0T80 0" transform={`translate(${px - 40 + (i - 2) * 60} ${py + 110 + 130 * q})`} stroke="#D9E2FF" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.6 * Math.sin(Math.PI * q)} />; })}
    <g transform={`translate(${px} ${py}) rotate(${5 + vive(f, 3, 30)}) scale(1.12)`}><Pez f={f} bate={0.85} luz={0.9} mira={[ph > 0 ? 0.8 : -0.5, f > a.huevos && f < a.seis ? 0.8 : 0]} parpa={parp(f, a.cuida + 6)} /></g>
    {co > 0 && f < a.huevos + 10 && <g transform={`translate(${px + 240} ${mezcla(840, 740, va(f, a.acepta, 40))}) scale(${co * (1 - va(f, a.huevos, 10))})`}><Corazon s={1.3} /></g>}
  </Adentro><SombraTitulo color="#0C1250" />
    <Etiqueta f={f} t0={a.huevos - 2} t1={a.seis - 6} texto="HUEVOS" x={110} y={1370} color="#FF9EC2" a={aPantalla(cam, 470, 1246)} />
    <Contador f={f} t0={a.seis - 2} t1={a.dias + 6} desde={1} hasta={6} x={350} y={1350} rotulo={["DÍAS", "DE GUARDIA"]} formato={(n) => String(Math.round(n))} color="#FF9EC2" cuerpo={66} />
  </Lienzo>;
};

/* ═════════ el mar lo borra ═════════ */
export const Borra: React.FC<E> = ({ f, d, a }) => {
  const k = va(f, a.mar - 4, d - a.mar - 2, CURVA.lineal), cam = camaraEn(f, [{ t: 0, x: CX, y: CY, z: 1.05 }, { t: d + 3, x: CX + 26, y: CY, z: 1.12, r: 2, curva: "lineal" }]), frente = mezcla(-1.5, 1.6, k);
  return <Lienzo><Capa cam={cam}><Arena f={f} /><g transform={`translate(${CX} ${CY})`}><Nido f={f} centro={1 - va(f, a.borra, 16)} conchas={1} borra={0.88 * va(f, a.borra + 2, d - a.borra - 4, CURVA.lineal)} bajo={(i) => 0.8 * lim((frente - Math.cos((i / 28) * 6.283)) * 1.4)} /></g>
    {Array.from({ length: 26 }, (_, i) => { const t = ((f * 1.7 + i * 23) % 70) / 70, y = 430 + i * 42, x = -500 + 1900 * t; return <path key={i} d="M-190 0Q-120 -34 -50 0T90 0T190 -8" transform={`translate(${x} ${y + vive(f, 10, 40, i)})`} stroke={i % 3 ? "#E9FAFF" : "#8FDCF5"} strokeWidth={11 - (i % 3) * 2} strokeLinecap="round" fill="none" opacity={0.75 * Math.sin(Math.PI * t) * lim(k * 5)} />; })}
    {Array.from({ length: 60 }, (_, i) => { const t = ((f * 2 + i * 13) % 50) / 50; return <circle key={i} cx={CX - 420 + ((i * 197) % 800) + 260 * t} cy={CY - 400 + ((i * 131) % 800)} r={4 + (i % 3) * 2} fill="#FFE7B8" opacity={0.85 * Math.sin(Math.PI * t) * lim(k * 3)} />; })}
  </Capa><Agua f={f} tinte="#0A4FA0" op={0.8} /><SombraTitulo color="#06305E" />
    <Etiqueta f={f} t0={a.mar} texto="CORRIENTE" x={110} y={1330} color="#8FDCF5" a={aPantalla(cam, CX - 210, CY + 120)} />
  </Lienzo>;
};

/* ═════════ le toca hacer otro (y vuelve al primer cuadro) ═════════ */
export const Otro: React.FC<E> = ({ f, d, a }) => {
  const g = f - d, t = a.toca - 3;
  if (f < t) {
    const cam = camaraEn(f, [{ t: 0, z: 1.06, x: 540, y: 930 }, { t, z: 1.22, x: 560, y: 920, curva: "lineal" }]), nx = mezcla(1350, -420, va(f, 2, t + 12, CURVA.lineal)), susp = va(f, a.novia, 10);
    return <Lienzo><Mar f={f} c={["#3FC1D8", "#1E86C4", "#154C9A"]} t="#0D3A86" />
      <Capa cam={cam} p={0.6} fondo><Loma p={[[-400, 1190], [0, 1150], [400, 1180], [800, 1146], [1200, 1176], [1600, 1150]]} base="#5AA3C8" sombra="#2A6CA8" canto="#22589A" luz="#A8E0F0" /></Capa>
      <Capa cam={cam} p={0.8}><g transform={`translate(${nx} ${690 + vive(f, 14, 40)}) scale(-.5 .5)`}><Pez f={f} hembra bate={0.8} mira={[0.4, 0.3]} /></g><g transform={`translate(${nx - 175} ${640 + vive(f, 10, 30)})`}><Corazon s={0.8 * brinca(f, a.prox)} /></g></Capa>
      <Capa cam={cam}><Loma p={[[-400, 1260], [-60, 1236], [260, 1256], [560, 1232], [860, 1254], [1160, 1236], [1500, 1258]]} /><ellipse cx={530} cy={1300} rx={310} ry={28} fill="#7C3F33" opacity={0.35} />
        <g transform={`translate(530 ${1000 + 26 * susp + vive(f, 8, 50)}) rotate(${5 * susp}) scale(1.24)`}><Pez f={f} bate={0.15} mira={[mezcla(0.5, -0.15, susp), mezcla(-0.8, -0.25, susp)]} pena={susp} parpa={mezcla(parp(f, a.prox), 0.94, susp)} abre={susp} /></g>
        {f > a.novia && [0, 1, 2].map((i) => { const q = lim((f - a.novia - i * 5) / 26); return q <= 0 ? null : <circle key={i} cx={900 + i * 26} cy={980 - 260 * q} r={12 + i * 6} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - q} />; })}
      </Capa><SombraTitulo color="#0D3A86" />
      <Etiqueta f={f} t0={a.novia - 2} texto="ARENA LISA" x={110} y={1370} a={aPantalla(cam, 300, 1290)} />
    </Lienzo>;
  }
  const L = d - t, u = f - t, k = va(u, 0, L - 14, CURVA.lineal), cam = camaraEn(u, [{ t: 0, x: CX, y: CY - 5, z: 1 }, { t: L - 20, x: CX, y: CY - 5, z: 1.03, curva: "lineal" }, { t: L, x: CX, y: CY - 10, z: 3.4, curva: "camara" }]), an = -2.4 + u * 0.16, ll = va(u, L - 24, 14, CURVA.viaje), rad = R * mezcla(0.78 + 0.28 * Math.sin(u / 4.5), 0, ll);
  return <Lienzo><Capa cam={cam}><Arena f={g} /><g transform={`translate(${CX} ${CY}) rotate(${vive(g, 0.6, 120)})`}><Nido f={g} k={k} centro={va(u, L - 26, 18)} conchas={va(u, L - 28, 18)} /></g>
    <Nube f={f} x={CX + Math.cos(an) * rad} y={CY + Math.sin(an) * rad} k={1 - ll} s={0.5} n={8} dir={Math.cos(an) > 0 ? 1 : -1} />
    <g transform={`translate(${CX + Math.cos(an) * rad + ll * vive(g, 16, 64)} ${CY + Math.sin(an) * rad + ll * vive(g, 10, 47, 1)}) rotate(${mezcla((an * 180) / Math.PI + 180, -24 + vive(g, 20, 80), ll)}) scale(${ESC * mezcla(1.5, 1, ll)})`}><PezArriba f={g} bate={0.9} /></g>
  </Capa><Agua f={g} op={mezcla(0.75, 0.5, ll)} /><SombraTitulo color="#06305E" /></Lienzo>;
};
void Trama; void Estalla;
