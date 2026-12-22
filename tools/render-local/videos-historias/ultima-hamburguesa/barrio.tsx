// El set: la cuadra del puesto de Nidia. Metros. x derecha, y arriba, z hacia la calle. La fachada está en z=0.
import React from "react";
import { azar, lim, vive } from "@kit/base";
import { Ci, Escena, Forma, Lin, Luz, mz, P, R, TINTA, Tx, V3 } from "@kit/mundo";
import { Aviso, Botella, Moto, Perro } from "./cosas";
export type Hora = "noche" | "dia" | "oscuro" | "tarde";
export const LUZ: Record<Hora, Luz> = {
  noche: { amb: [0.56, 0.5, 0.86], focos: [{ p: [0, 2.35, 0.9], c: [0.72, 0.56, 0.22], r: 2.3 }, { p: [0, 2.5, -1.3], c: [0.62, 0.5, 0.2], r: 2.2 }, { p: [-3.1, 2.9, 2.4], c: [0.3, 0.24, 0.1], r: 2.4 }, { p: [4.6, 2.6, 7.6], c: [0.36, 0.26, 0.1], r: 3 }, { p: [-4, 2.6, 7.6], c: [0.36, 0.26, 0.1], r: 3 }], sombra: [0.12, 0.5], sombraOp: 0.42 },
  dia: { amb: [1.0, 0.98, 0.98], focos: [{ p: [0, 2.4, -1.2], c: [0.02, 0.02, 0], r: 2 }], sombra: [0.55, 0.3], sombraOp: 0.34 },
  tarde: { amb: [0.92, 0.8, 0.84], focos: [{ p: [0, 2.35, 0.8], c: [0.3, 0.2, 0.04], r: 2.4 }, { p: [0, 2.5, -1.4], c: [0.24, 0.16, 0.04], r: 2 }], sombra: [0.5, 0.35], sombraOp: 0.36 },
  oscuro: { amb: [0.36, 0.36, 0.72], focos: [], sombra: [0.2, -0.3], sombraOp: 0.4 },
};
/** Mezcla dos luces (para apagar bombillos o abrir la reja). */
export const luzEntre = (a: Hora, b: Hora, k: number): Luz => { const A = LUZ[a], B = LUZ[b], q = lim(k), m = (x: number, y: number) => x + (y - x) * q, es = (F: Luz["focos"], w: number) => F.map((x) => ({ ...x, c: x.c.map((v) => v * w) as V3 })); return { amb: A.amb.map((v, i) => m(v, B.amb[i])) as V3, focos: [...es(A.focos, 1 - q), ...es(B.focos, q)], sombra: [m(A.sombra[0], B.sombra[0]), m(A.sombra[1], B.sombra[1])], sombraOp: m(A.sombraOp, B.sombraOp) }; };
const FX: V3 = [1, 0, 0], FY: V3 = [0, 1, 0], BX: V3 = [-1, 0, 0], PZ: V3 = [0, 0, -1];
export type Op = { hora: Hora; f: number; reja?: number; bombillos?: number; aviso?: boolean; sinGente?: boolean; adentro?: boolean; encendida?: boolean; rico?: number; canasta?: boolean };

const cielo = (E: Escena, h: Hora, f: number) => {
  const c = { noche: ["#1A1650", "#4A2C8C", "#C0528E", "#FF9A6B"], dia: ["#2F9BE8", "#6CC4F4", "#BDE8F7", "#FFF0C9"], tarde: ["#4A3AA0", "#C25A9A", "#FF9A6B", "#FFD98A"], oscuro: ["#120E3A", "#2A1E68", "#5A3A86", "#8A4E86"] }[h], y = E.px([E.cam.p[0] + E.f[0] * 60, 1.5, E.cam.p[2] + E.f[2] * 60]).y, r = azar(12), px = (E.cam.p[0] - E.cam.m[0] * 0.5) * 14;
  E.poner(-200 * E.dir, [0, 0, 0], <g><defs><linearGradient id="cielo" gradientUnits="userSpaceOnUse" x1="0" y1={y - 1250} x2="0" y2={y + 40}>{c.map((q, i) => <stop key={q} offset={[0, 0.45, 0.8, 1][i]} stopColor={q} />)}</linearGradient></defs><rect x={-60} y={-60} width={1200} height={2040} fill="url(#cielo)" />
    {h !== "dia" && h !== "tarde" && Array.from({ length: 60 }, (_, i) => { const a = r(), b = r(), q = r(); return <circle key={i} cx={a * 1300 - 110 - px * 0.3} cy={y - 200 - b * 1000} r={1.6 + q * 2.6} fill="#FFF3D6" opacity={0.35 + 0.5 * Math.abs(Math.sin(f / 24 + i * 1.7))} />; })}
    {(h === "noche" || h === "oscuro") && <g transform={`translate(${830 - px * 0.5} ${y - 760})`}><circle r={150} fill="#FFE9B0" opacity={0.13} /><circle r={78} fill="#FFF1C8" stroke={TINTA} strokeWidth={7} /><circle cx={-22} cy={-14} r={14} fill="#EBD39A" /><circle cx={24} cy={18} r={19} fill="#EBD39A" /><circle cx={14} cy={-34} r={8} fill="#EBD39A" /></g>}
    {[[180, 640, 1.1], [760, 520, 0.85], [470, 860, 0.7], [1010, 900, 1]].map(([x, d, s], i) => <g key={i} transform={`translate(${((x + f * 0.22 * s + 300) % 1500) - 200 - px * 0.6} ${y - d}) scale(${s})`} fill={h === "dia" ? "#FFFFFF" : mz(c[1], "#FFB0C8", 0.35)} stroke={TINTA} strokeWidth={h === "dia" ? 6 : 5} opacity={h === "dia" ? 1 : 0.75}><path d="M-120 20Q-150 -20 -96 -34Q-80 -84 -26 -70Q14 -112 58 -66Q112 -70 112 -26Q150 -10 124 20Z" strokeLinejoin="round" /></g>)}
  </g>, 0);
};
const lomas = (E: Escena, h: Hora, lado: 1 | -1) => {
  const z = -34 * lado, o: V3 = [lado > 0 ? -60 : 60, 0, z], u = lado > 0 ? FX : BX, r = azar(5), noc = h !== "dia" && h !== "tarde", cc = noc ? ["#4B3590", "#36286E"] : h === "dia" ? ["#7CC47E", "#4FA565"] : ["#9A6AA8", "#6E4A92"];
  const L = (x: number, b: number, a: number, s: number) => b + a * Math.sin(x / 9 + s) + a * 0.5 * Math.sin(x / 4.1 + s * 2);
  const linea = (b: number, a: number, s: number) => [[0, 0], [0, 0], ...Array.from({ length: 41 }, (_, i) => [i * 3, L(i * 3, b, a, s)]), [120, 0], [120, 0], [60, 0]];
  const luces: Forma[] = Array.from({ length: 90 }, () => { const x = 30 + r() * 60, y = L(x, 8, 1.6, 2) * (0.2 + r() * 0.72); return R(x, y, 0.42, 0.42, noc ? ["#FFD98A", "#FFB45E", "#FFF0C0"][Math.floor(r() * 3)] : ["#F6E3C0", "#F0A080", "#E8C070"][Math.floor(r() * 3)], { nl: true, s: noc ? false : TINTA, sw: 0.06 }); });
  E.plano(z - 4 * lado, o, u, FY, [P(linea(12, 2.6, 0.4), cc[0], { nl: true, sw: 0.14, curva: true })], { bl: 0 });
  E.plano(z, o, u, FY, [P(linea(8, 1.6, 2), cc[1], { nl: true, sw: 0.14, curva: true }), ...luces, ...[-1.6, 0, 1.6].flatMap((d) => [R(59.8 + d + lado * 4, L(60, 8, 1.6, 2) - 0.6, 0.24, 2.6 - Math.abs(d) * 0.3, "#FFF6E3", { nl: true, sw: 0.06 }), R(59.2 + d + lado * 4, L(60, 8, 1.6, 2) + 0.9 - Math.abs(d) * 0.2, 1.44, 0.24, "#FFF6E3", { nl: true, sw: 0.06 })])], { bl: 0 });
};
const ventana = (x: number, y: number, w: number, h: number, luz: boolean, marco: string, dia: boolean): Forma[] => [R(x - 0.07, y - 0.07, w + 0.14, h + 0.14, marco), R(x, y, w, h, luz ? "#FFD36B" : dia ? "#8FD4F0" : "#3A3480", { f2: luz ? "#FF9F45" : dia ? "#CDEFF7" : "#5648A8", nl: luz }), P([[x + w * 0.12, y + h * 0.5], [x + w * 0.5, y + h * 0.95], [x + w * 0.72, y + h * 0.95], [x + w * 0.12, y + h * 0.3]], "#FFFFFF", { s: false, o: 0.22, nl: true }), Lin([[x + w / 2, y], [x + w / 2, y + h]], marco, 0.05), Lin([[x, y + h * 0.55], [x + w, y + h * 0.55]], marco, 0.05), Lin([[x + w / 2, y], [x + w / 2, y + h]], TINTA, 0.012, { o: 0.5 })];
const maticas = (x: number, y: number, w: number, s: number): Forma[] => { const r = azar(s), o: Forma[] = []; for (let i = 0; i < 9; i++) { const a = x + (i / 8) * w; o.push(Ci(a, y + 0.1 + r() * 0.08, 0.09 + r() * 0.03, ["#2FA866", "#3CC07A", "#23905A"][i % 3], { sw: 0.014 })); } for (let i = 0; i < 6; i++) o.push(Ci(x + 0.06 + r() * (w - 0.12), y + 0.1 + r() * 0.14, 0.042, ["#FF5A7A", "#FFD23F", "#FF8A3C", "#FFFFFF"][i % 4], { sw: 0.01 })); o.push(R(x - 0.05, y - 0.12, w + 0.1, 0.17, "#C8643A", { r: 0.03 })); return o; };
/** Casa de barrio: dos pisos, zócalo, puerta, balcón con matas, teja. lado 1 mira a la calle desde nuestra acera; -1 es la acera de enfrente. */
const casa = (E: Escena, x: number, z: number, w: number, h: number, col: string, col2: string, s: number, lado: 1 | -1, hora: Hora, local?: string) => {
  const r = azar(s * 31), o: V3 = [lado > 0 ? x : x + w, 0, z], u = lado > 0 ? FX : BX, dia = hora === "dia" || hora === "tarde", F: Forma[] = [], ve = () => !dia && r() < 0.62, zo = z + 0.001 * lado, m = "#FFF1D6";
  F.push(R(0, 0, w, h, col, { f2: mz(col, "#FFFFFF", 0.1) }), R(0, 0, w, 0.72, col2, { tr: mz(col2, "#1A0E38", 0.3), trk: 0.7 }), R(0, 0.72, w, 0.07, m), R(0, h * 0.5 + 0.08, w, 0.12, m));
  for (let i = 0; i < 5; i++) { const a = r() * w * 0.9, b = 1 + r() * (h - 1.6); F.push(Lin([[a, b], [a + 0.18, b]], mz(col, "#2A1540", 0.22), 0.022), Lin([[a + 0.06, b - 0.08], [a + 0.26, b - 0.08]], mz(col, "#2A1540", 0.22), 0.022)); }
  const n = Math.max(1, Math.round(w / 1.45)), g = w / n;
  if (local) { const lw = w * 0.86, lx = w * 0.07; F.push(R(lx, 0.05, lw, 2.05, dia ? "#7FC9E6" : "#FFC65A", { f2: dia ? "#D6F2F7" : "#FF9A4A", nl: !dia })); for (let i = 0; i < 9; i++) F.push(R(lx + 0.12 + (i % 5) * lw * 0.185, 0.72 + Math.floor(i / 5) * 0.55, 0.2, 0.22 + r() * 0.12, ["#E8354A", "#2F8BE6", "#1FB88A", "#7C4DFF"][i % 4], { r: 0.03, sw: 0.014 })); F.push(R(lx, 0.62, lw, 0.08, "#8A4A2A"), R(lx, 1.2, lw, 0.06, "#8A4A2A"), R(lx + lw * 0.4, 0.05, 0.7, 1.95, col2), R(lx + lw * 0.4 + 0.1, 1.0, 0.5, 0.8, dia ? "#CDEFF7" : "#FFE9A0", { nl: !dia }), R(lx - 0.05, 2.12, lw + 0.1, 0.5, col2, { r: 0.06 }), Tx(local, w / 2, 2.27, 0.27, "#FFF6E3", { borde: TINTA, bw: 0.05, ancho: 105 })); }
  else for (let i = 0; i < n; i++) { const a = i * g + g / 2; if (i === s % n) F.push(R(a - 0.44, 0, 0.88, 2.02, m), R(a - 0.36, 0, 0.72, 1.92, col2), R(a - 0.25, 1.1, 0.5, 0.6, mz(col2, "#FFFFFF", 0.16)), R(a - 0.25, 0.25, 0.5, 0.62, mz(col2, "#FFFFFF", 0.16)), Ci(a + 0.26, 0.98, 0.035, "#FFD23F")); else F.push(...ventana(a - 0.34, 0.98, 0.68, 0.92, ve(), m, dia), ...[-0.32, -0.16, 0, 0.16, 0.32].map((d) => Lin([[a + d, 0.95], [a + d, 1.93]], "#2A2140", 0.022)), ...maticas(a - 0.36, 0.92, 0.72, s + i)); }
  for (let i = 0; i < n; i++) { const a = i * g + g / 2; F.push(...ventana(a - 0.36, h * 0.5 + 0.35, 0.72, h * 0.5 - 0.85, ve(), m, dia), R(a - 0.62, h * 0.5 + 0.35, 0.22, h * 0.5 - 0.85, col2), R(a + 0.4, h * 0.5 + 0.35, 0.22, h * 0.5 - 0.85, col2), ...[0, 1, 2, 3].flatMap((k) => [-0.6, 0.42].map((d) => Lin([[a + d, h * 0.5 + 0.5 + k * 0.2], [a + d + 0.18, h * 0.5 + 0.5 + k * 0.2]], mz(col2, "#1A0E38", 0.4), 0.02)))); }
  E.plano(zo, o, u, FY, F);
  // balcón y alero con teja (salen de la fachada)
  const by = h * 0.5 + 0.12, bz0 = lado > 0 ? z : z - 0.42;
  if (s % 2) { E.caja(z + 0.3 * lado, [x + 0.15, by - 0.1, bz0], [w - 0.3, 0.1, 0.42], m); E.plano(z + 0.43 * lado, [lado > 0 ? x + 0.15 : x + w - 0.15, by, z + 0.42 * lado], u, FY, [...Array.from({ length: Math.floor((w - 0.3) / 0.14) }, (_, i) => Lin([[i * 0.14 + 0.05, 0], [i * 0.14 + 0.05, 0.42]], col2, 0.028)), R(0, 0.42, w - 0.3, 0.06, col2), ...maticas(0.3, 0.52, w * 0.34, s + 9), ...maticas(w * 0.55, 0.52, w * 0.26, s + 4)]); }
  E.caja(z + 0.32 * lado, [x - 0.08, h, lado > 0 ? z - 0.1 : z - 0.4], [w + 0.16, 0.2, 0.5], "#D9653A", { [lado > 0 ? "fr" : "at"]: Array.from({ length: Math.ceil(w / 0.2) }, (_, i) => Ci(0.1 + i * 0.2, 0.06, 0.1, i % 2 ? "#E87C48" : "#C9552E", { ry: 0.1, sw: 0.014 })) });
};
const piso = (E: Escena, hora: Hora) => {
  const z0 = -150 * E.dir, dia = hora === "dia" || hora === "tarde", cx = E.cam.p[0], a: Forma[] = [], b: Forma[] = [], c: Forma[] = [], r = azar(8), g = dia ? "#A9A3B8" : "#7F74B4", v = dia ? "#E2CDB0" : "#C7A8B4";
  a.push(R(-30, -30, 60, 60, g, { s: false }));
  for (let j = 0; j < 13; j++) for (let i = -9; i < 10; i++) { const x = i * 0.78 + (j % 2) * 0.39 + Math.round(cx / 0.78) * 0.78, q = r(); a.push(R(x + 0.02, -(2.62 + j * 0.44) - 0.4, 0.74, 0.4, mz(g, q > 0.5 ? "#FFFFFF" : "#2A1A5A", 0.03 + q * 0.13), { r: 0.07, s: mz(g, "#1A0E38", 0.5), sw: 0.018 })); }
  E.plano(z0, [0, -0.13, 0], FX, PZ, a, { dos: true, bl: 0 });
  for (let j = 0; j < 3; j++) for (let i = -7; i < 8; i++) { const q = r(); b.push(R(i * 0.86 + (j % 2) * 0.4, -(j * 0.8) - 0.8, 0.86, 0.8, mz(v, q > 0.5 ? "#FFFFFF" : "#5A2A5A", 0.02 + q * 0.12), { s: mz(v, "#1A0E38", 0.45), sw: 0.018 })); }
  E.plano(z0 + 0.1 * E.dir, [0, 0, 0], FX, PZ, [R(-30, -2.4, 60, 2.4, v, { s: false }), ...b, Lin([[-0.9, -1.5], [-0.72, -1.66], [-0.78, -1.9]], mz(v, "#1A0E38", 0.5), 0.016), Lin([[2.2, -0.6], [2.42, -0.8], [2.36, -1.02], [2.6, -1.2]], mz(v, "#1A0E38", 0.5), 0.016)], { dos: true, bl: 0 });
  E.plano(z0 + 0.2 * E.dir, [-30, -0.13, 2.4], FX, FY, [R(0, 0, 60, 0.13, "#FFC531", { s: TINTA }), ...Array.from({ length: 24 }, (_, i) => R(18 + i, 0, 0.5, 0.13, "#F4F0E6", { sw: 0.012 }))], { bl: 0 });
  for (let j = 0; j < 2; j++) for (let i = -9; i < 9; i++) c.push(R(i, -(8.4 + j * 0.8) - 0.8, 1, 0.8, mz(v, "#2A1A5A", r() * 0.12), { s: mz(v, "#1A0E38", 0.45), sw: 0.018 }));
  E.plano(z0 + 0.15 * E.dir, [0, 0, 0], FX, PZ, c, { dos: true, bl: 0 });
  if (!dia && hora === "noche") E.plano(z0 + 0.3 * E.dir, [0, 0.003, 0], FX, PZ, [Ci(0, -1.5, 3, "#FFB347", { ry: 1.7, halo: true, nl: true, o: 0.34 }), Ci(4.6, -6.6, 2.4, "#FFB347", { ry: 1.3, halo: true, nl: true, o: 0.3 }), Ci(-4, -6.6, 2.4, "#FFB347", { ry: 1.3, halo: true, nl: true, o: 0.3 })], { dos: true, bl: 0 });
};
const palma = (E: Escena, x: number, z: number, h: number, f: number, s = 1) => {
  E.plano(z, [x, 0, z], FX, FY, [P([[-0.13, 0], [-0.08, h * 0.5], [0.02, h], [0.12, h], [0.06, h * 0.5], [0.12, 0]], "#A8734A", { curva: true, tr: "#6B3A2A" }), ...Array.from({ length: 9 }, (_, i) => Lin([[-0.09, 0.3 + i * h * 0.1], [0.09, 0.34 + i * h * 0.1]], "#6B3A2A", 0.022))], { dos: true });
  E.ficha(z + 0.01, [x + 0.07, h, z], <g>{[-168, -140, -20, 6, -112, -60, -86].map((a, i) => <g key={i} transform={`rotate(${a + vive(f, 3.4, 95, i + x)})`}><path d="M0 0Q190 -120 430 60Q300 20 250 44Q210 0 160 30Q120 -14 70 16Z" fill={E.lit(i % 2 ? "#2FA866" : "#3CC07A", [x, h, z])} stroke={TINTA} strokeWidth={12} strokeLinejoin="round" /><path d="M20 0Q190 -80 380 34" stroke={E.lit("#1B7A4E", [x, h, z])} strokeWidth={7} fill="none" /></g>)}{[-24, 8, 34].map((q) => <circle key={q} cx={q} cy={16} r={24} fill={E.lit("#B8763A", [x, h, z])} stroke={TINTA} strokeWidth={10} />)}</g>, 0.9 * s);
};
const farol = (E: Escena, x: number, z: number, on: boolean) => { E.plano(z, [x, 0, z], FX, FY, [R(-0.045, 0, 0.09, 3, "#2F6B5E"), R(-0.1, 0, 0.2, 0.34, "#2F6B5E", { r: 0.03 }), P([[-0.15, 3], [-0.2, 3.36], [0.2, 3.36], [0.15, 3]], on ? "#FFE9A0" : "#D8E6F0", { nl: on }), P([[-0.26, 3.36], [0, 3.58], [0.26, 3.36]], "#2F6B5E")], { dos: true }); if (on) E.plano(z + 0.02, [x, 3.15, z], FX, FY, [Ci(0, 0, 1.15, "#FFD98A", { halo: true, nl: true, o: 0.5 })], { dos: true }); };
/** Guirnalda de bombillos o banderines entre dos puntos, con comba. */
const guirnalda = (E: Escena, a: V3, b: V3, n: number, comba: number, tipo: "luz" | "bandera", f: number, on = 1) => {
  const q = (k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - comba * 4 * k * (1 - k) + Math.sin(f / 40 + k * 5) * 0.02, a[2] + (b[2] - a[2]) * k], z = (a[2] + b[2]) / 2, L = E.poli(Array.from({ length: 25 }, (_, i) => q(i / 24)), false); if (!L) return;
  const c = ["#FF5A7A", "#FFD23F", "#1FB88A", "#2F8BE6", "#FF8A3C", "#FFFFFF"];
  E.poner(z + 0.05 * E.dir, q(0.5), <g><path d={L} fill="none" stroke={TINTA} strokeWidth={4} />{Array.from({ length: n }, (_, i) => { const p = q((i + 0.5) / n), s = E.px(p); if (s.z < 0.4 || s.x < -90 || s.x > 1170) return null; const k = s.s / 500; if (tipo === "luz") { const v = i / n < on ? 0.75 + 0.25 * Math.sin(f / 7 + i * 2.1) : 0; return <g key={i} transform={`translate(${s.x} ${s.y}) scale(${k})`}>{v > 0 && <circle r={95} fill="#FFC65A" opacity={0.17 * v} />}{v > 0 && <circle r={54} fill="#FFD98A" opacity={0.26 * v} />}<path d="M-10 -8h20v16h-20Z" fill={TINTA} /><circle cy={22} r={21} fill={v > 0 ? mz("#FFC65A", "#FFF6D8", v) : "#8A86B8"} stroke={TINTA} strokeWidth={7} /></g>; } return <path key={i} transform={`translate(${s.x} ${s.y}) scale(${k}) rotate(${vive(f, 7, 60, i)})`} d="M-50 -4H50L0 92Z" fill={E.lit(c[i % 6], p, 1.1)} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" />; })}</g>);
};
/** El local de Nidia: interior completo, mostrador, reja, toldo y letrero. */
const local = (E: Escena, o: Op) => {
  const { f, hora } = o, noc = hora === "noche" || hora === "oscuro", on = o.bombillos ?? 1, Y0 = 0.98, X = 1.55, Zb = -2.7, plan = o.encendida !== false;
  // interior: pared del fondo, laterales, techo, piso
  const azu: Forma[] = []; for (let j = 0; j < 6; j++) for (let i = 0; i < 13; i++) azu.push(R(i * 0.36, 0.9 + j * 0.2 - 0.0, 0.36, 0.2, (i * 7 + j * 3) % 5 ? "#FFF1DC" : ["#FFB9A8", "#9FE0D0"][(i + j) % 2], { s: "#D9A890", sw: 0.014 }));
  E.plano(Zb, [-2.3, 0, Zb], FX, FY, [R(0, 0, 4.6, 2.9, "#FF8A5C", { f2: "#F0705A" }), ...azu, R(0, 2.1, 4.6, 0.07, "#8A3F2A"),
    // repisa con salsas y tablero de precios
    R(2.45, 1.62, 1.75, 0.07, "#9A5A34"), R(0.35, 1.5, 1.3, 0.95, "#8A4A2A", { r: 0.03 }), R(0.42, 1.57, 1.16, 0.81, "#1F4A44", { tr: "#17383A", trk: 0.6 }), Tx("MENÚ", 1.0, 2.2, 0.15, "#FFF1CE", { nl: false }), ...["Sencilla", "Especial", "La Nidia"].flatMap((q, i) => [Tx(q, 0.8, 2.0 - i * 0.15, 0.095, "#FFF1CE", { peso: 700 }), Lin([[1.24, 2.02 - i * 0.15], [1.46, 2.02 - i * 0.15]], "#FFD23F", 0.022)]),
    Ci(3.9, 2.42, 0.2, "#FFF6E3", { sw: 0.03 }), Lin([[3.9, 2.42], [3.9 + 0.12 * Math.sin(f / 200), 2.42 + 0.12 * Math.cos(f / 200)]], TINTA, 0.022), Lin([[3.9, 2.42], [3.98, 2.42]], TINTA, 0.026)]);
  ([["#E8354A", 0.2], ["#FFC531", 0.42], ["#3CC07A", 0.62], ["#FFF1DC", 0.85], ["#E8354A", 1.05], ["#8A4A2A", 1.3]] as any).forEach(([c, x]: any, i: number) => E.ficha(Zb + 0.15 + i * 0.001, [0.15 + x, 1.69, Zb + 0.12], <Botella L={(q) => E.lit(q, [x, 1.8, Zb])} c={c} />, 1.05 + (i % 2) * 0.15));
  for (const s of [-1, 1] as const) E.plano(Zb + 0.05, [s * 2.3, 0, s < 0 ? 0 : Zb], [0, 0, s < 0 ? -1 : 1], FY, [R(0, 0, 2.7, 2.9, "#E8644F"), R(0, 0, 2.7, 0.9, "#1E8F8A"), R(0, 0.9, 2.7, 0.06, "#FFF1D6")], { dos: true });
  E.plano(Zb + 0.04, [-2.3, 2.9, 0], FX, [0, 0, -1], [R(0, 0, 4.6, 2.7, "#C9523F"), ...[0.6, 1.3, 2].map((y) => R(0, y, 4.6, 0.12, "#8A3F2A"))], { dos: true });
  E.plano(Zb + 0.03, [-2.3, 0, 0], FX, [0, 0, -1], Array.from({ length: 48 }, (_, i) => R((i % 8) * 0.575, Math.floor(i / 8) * 0.45, 0.575, 0.45, (i + Math.floor(i / 8)) % 2 ? "#FFF1D6" : "#E8644F", { sw: 0.012 })), { dos: true });
  // nevera de gaseosas y plancha con campana
  E.caja(-1.95, [1.35, 0, -2.6], [0.8, 1.95, 0.65], "#E8354A", { fr: [R(0.07, 0.2, 0.66, 1.3, noc && on ? "#BFF0FF" : "#7FBFD8", { r: 0.04, nl: noc && on > 0.2 }), ...Array.from({ length: 12 }, (_, i) => R(0.13 + (i % 4) * 0.145, 0.28 + Math.floor(i / 4) * 0.42, 0.1, 0.26, ["#FF8A3C", "#7C4DFF", "#3CC07A", "#FFD23F"][(i * 3) % 4], { r: 0.03, sw: 0.012 })), Lin([[0.07, 0.62], [0.73, 0.62]], "#FFFFFF", 0.02), Lin([[0.07, 1.04], [0.73, 1.04]], "#FFFFFF", 0.02), Tx("FRÍO", 0.4, 1.63, 0.2, "#FFF6E3"), P([[0.13, 0.7], [0.36, 1.46], [0.48, 1.46], [0.2, 0.6]], "#FFFFFF", { s: false, nl: true, o: 0.3 })] });
  E.caja(-1.9, [-2.2, 0, -2.65], [1.5, 0.92, 0.75], "#B9BED8", { fr: [R(0.08, 0.1, 1.34, 0.5, "#8E94B8", { r: 0.03 }), ...[0.25, 0.6, 0.95, 1.25].map((x) => Ci(x, 0.75, 0.055, "#E8354A"))], ar: [R(0.06, 0.06, 1.38, 0.62, "#3A3450"), ...[0.3, 0.68, 1.08].flatMap((x) => [Ci(x, 0.36, 0.17, plan ? "#7A3A24" : "#4A3450", { ry: 0.14 })])] });
  E.caja(-1.95, [-2.2, 2.05, -2.65], [1.5, 0.4, 0.6], "#9AA2C4", { fr: [R(0.1, 0.1, 1.3, 0.08, "#6E76A0")] });
  if (plan) E.ficha(-1.86, [-1.45, 0.98, -2.25], <g>{Array.from({ length: 5 }, (_, i) => { const k = (f / 46 + i / 5) % 1; return <ellipse key={i} cx={-260 + i * 120 + vive(f, 14, 50, i)} cy={-k * 420} rx={26 + k * 54} ry={22 + k * 40} fill="#FFF3E0" opacity={0.2 * Math.sin(k * 3.14)} />; })}</g>);
  // bombillos colgantes adentro
  [-0.75, 0.75].forEach((x, i) => { const si = on > 0.3 + i * 0.4; E.plano(-1.2 + i * 0.01, [x + vive(f, 0.012, 80, i), 2.9, -1.2], FX, FY, [Lin([[0, 0], [0, -0.42]], TINTA, 0.02), P([[-0.2, -0.6], [-0.06, -0.4], [0.06, -0.4], [0.2, -0.6]], "#1E8F8A"), Ci(0, -0.62, 0.075, si ? "#FFF1C0" : "#7A76A8", { nl: true }), ...(si ? [Ci(0, -0.62, 0.62, "#FFC65A", { halo: true, nl: true, o: 0.5 })] : [])], { dos: true }); });
  // fachada con hueco de atención
  const lad: Forma[] = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) lad.push(R(-X + i * 0.345, j * 0.185, 0.345, 0.185, (i + j) % 2 ? "#18A6A0" : "#FFF1D6", { s: TINTA, sw: 0.014 }));
  const muro = (atras: boolean) => [R(-2.3, 0, 5.1, 3.55, atras ? "#E8644F" : "#FFB52E", { f2: atras ? "#D9553F" : "#FF8F3C", hoyo: [[-X, Y0, X * 2, 1.35], [1.82, 0, 0.8, 2.05]] }), ...(atras ? [] : [...lad, R(-2.3, 0, 0.62, 0.3, "#E8644F"), Lin([[-2.1, 1.3], [-1.85, 1.3]], "#D9701F", 0.022), Lin([[-2.05, 1.2], [-1.75, 1.2]], "#D9701F", 0.022), R(-X - 0.08, Y0 - 0.02, 0.08, 1.4, "#8A3F2A"), R(X, Y0 - 0.02, 0.08, 1.4, "#8A3F2A"), R(-X - 0.08, Y0 + 1.33, X * 2 + 0.16, 0.08, "#8A3F2A")])];
  // estante bajo el mostrador (se ve desde adentro)
  const est: Forma[] = [];
  if (E.dir < 0) { const r = azar(17); est.push(R(-X, 0.06, X * 2, 0.84, "#8A3F2A"), R(-X + 0.05, 0.11, X * 2 - 0.1, 0.74, "#5A2430"), R(-X, 0.46, X * 2, 0.05, "#C9783E")); for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const x = -X + 0.12 + i * 0.32, y = j ? 0.51 : 0.11, q = (i * 5 + j * 2) % 4, h = 0.16 + r() * 0.1; est.push(...(q === 0 ? [P([[x, y], [x, y + 0.1], [x + 0.06, y + 0.17], [x + 0.18, y + 0.17], [x + 0.24, y + 0.1], [x + 0.24, y]], "#E79A3C", { sw: 0.014 }), Lin([[x + 0.07, y + 0.12], [x + 0.15, y + 0.13]], "#FFD58A", 0.016)] : q === 1 ? [R(x, y, 0.24, h, "#FFF1D6", { sw: 0.014 }), R(x, y + h * 0.4, 0.24, 0.05, "#E8354A", { sw: 0.01 })] : q === 2 ? [0, 1, 2].map((d) => R(x + d * 0.08, y, 0.07, 0.24, ["#3CC07A", "#FF8A3C", "#7C4DFF"][d], { r: 0.02, sw: 0.012 })) : [R(x, y, 0.22, 0.2, "#2F8BE6", { sw: 0.014 }), R(x + 0.05, y + 0.06, 0.12, 0.08, "#FFF6E3", { sw: 0.01 })])); } }
  E.plano(0, [0, 0, 0], FX, FY, muro(false)); E.plano(0, [0, 0, -0.02], BX, FY, (muro(true) as any[]).map((q) => q.hoyo ? { ...q, x: -2.8, hoyo: [[-X, Y0, X * 2, 1.35], [-2.62, 0, 0.8, 2.05]] } : q).concat(est));
  // canasta de gaseosas: el banquito de los niños
  const hue = [0.06, 0.22, 0.38].map((x) => R(x, 0.05, 0.12, 0.11, "#8A1E3A"));
  if (o.canasta !== false) E.caja(0.95, [0.3, 0, 0.78], [0.56, 0.22, 0.44], "#E8354A", { fr: hue, at: hue });
  // puerta lateral
  E.plano(0.01, [1.82, 0, 0], FX, FY, [R(0, 0, 0.8, 2.05, "#1E6FB8"), R(0.12, 1.05, 0.56, 0.8, noc && on > 0.5 ? "#FFD36B" : "#7FC9E6", { nl: noc && on > 0.5 }), R(0.12, 0.2, 0.56, 0.66, "#3A8FD8"), Ci(0.68, 0.98, 0.04, "#FFD23F"), R(0.22, 1.3, 0.36, 0.24, "#FFF6E3", { sw: 0.016 }), Tx(on > 0.2 ? "ABIERTO" : "CERRADO", 0.4, 1.385, 0.072, on > 0.2 ? "#1B7A4E" : "#C41E3A", { ancho: 80 })]);
  // mostrador
  E.caja(0.22, [-X - 0.12, Y0 - 0.1, -0.42], [X * 2 + 0.24, 0.1, 0.86], "#D98A4A", { techo: "#F0AE68", fr: [Lin([[0.1, 0.05], [1.2, 0.05]], "#B0652E", 0.012), Lin([[1.6, 0.04], [3, 0.05]], "#B0652E", 0.012)], ar: [0.2, 0.42, 0.63].flatMap((y, i) => [Lin([[0.1 + i * 0.3, y], [1.1 + i * 0.25, y + 0.015]], "#D58E48", 0.013), Lin([[1.6 + i * 0.2, y - 0.03], [3.0, y]], "#D58E48", 0.013)]) });
  E.plano(0.225, [-X - 0.12, Y0 - 0.1, 0.36], FX, FY, [R(0.05, -0.1, X * 2 + 0.14, 0.1, "#2A1540", { s: false, o: 0.32, nl: true })]);
  // servilletero y salsas sobre el mostrador
  E.ficha(0.22 + 0.02 * E.dir, [-1.32, Y0, 0.12], <Botella L={(q) => E.lit(q, [-1.3, 1.1, 0.2])} c="#E8354A" />, 1.15); E.ficha(0.22 + 0.021 * E.dir, [-1.17, Y0, 0.16], <Botella L={(q) => E.lit(q, [-1.2, 1.1, 0.2])} c="#FFC531" />, 1.05);
  E.caja(0.22 + 0.02 * E.dir, [1.2, Y0, 0.02], [0.24, 0.17, 0.16], "#C9CEE4", { fr: [R(0.03, 0.03, 0.18, 0.1, "#FFFFFF", { sw: 0.01 })] });
  if (o.aviso) E.ficha(0.05, [X + 0.02, 1.75, 0.06], <Aviso L={(q) => E.lit(q, [1.5, 1.7, 0.2])} />, 0.56);
  // reja enrollable
  if (o.reja) { const h = 1.35 * lim(o.reja), n = 11, tir = (c: string, c2: string): Forma[] => [...Array.from({ length: n }, (_, i) => R(-X, Y0 + 1.35 - h + (i * h) / n, X * 2, h / n, i % 2 ? c : c2, { s: "#4A4470", sw: 0.014 })), R(-X, Y0 + 1.35 - h - 0.03, X * 2, 0.08, "#6E76A0")]; E.plano(0.03, [0, 0, -0.06], FX, FY, tir("#A9AFCF", "#959CC0")); E.plano(-0.05, [0, 0, -0.1], BX, FY, tir("#8088B4", "#6E76A4")); }
  // toldo inclinado y faldón
  const N = 11, tw = (X * 2 + 0.5) / N, tx = -X - 0.25, vu = Math.sin(f / 26) * 0.012;
  E.plano(0.9, [tx, 2.86, 0.02], FX, [0, -0.36, 0.93], Array.from({ length: N }, (_, i) => R(i * tw, 0, tw, 1.16, i % 2 ? "#FFF6E3" : "#E8354A")), { dos: true });
  E.plano(1.15, [tx, 2.44, 1.1 + vu], FX, FY, Array.from({ length: N }, (_, i) => P([[i * tw, 0.04], [(i + 1) * tw, 0.04], [(i + 1) * tw, -0.16], [(i + 0.86) * tw, -0.24], [(i + 0.5) * tw, -0.27], [(i + 0.14) * tw, -0.24], [i * tw, -0.16]], i % 2 ? "#FFF6E3" : "#E8354A")), { dos: true });
  // letrero
  const nb = 15; E.caja(0.3, [-1.42, 2.93, 0.02], [2.84, 0.66, 0.16], "#3A1E78", { fr: [R(0.07, 0.07, 2.7, 0.52, "#5A2EB0", { r: 0.05 }), Tx("NIDIA", 0.83, 0.18, 0.39, on > 0.1 && noc ? "#FFE27A" : "#FFD23F", { nl: true, borde: TINTA, bw: 0.075, ancho: 112 }), Tx("HAMBUR", 2.02, 0.35, 0.17, "#FFF6E3", { nl: true, borde: TINTA, bw: 0.045, ancho: 105 }), Tx("GUESAS", 2.02, 0.16, 0.17, "#FFF6E3", { nl: true, borde: TINTA, bw: 0.045, ancho: 105 }), ...Array.from({ length: nb * 2 }, (_, i) => { const a = i < nb, x = 0.06 + (((i % nb) + 0.5) * 2.72) / nb, si = on > 0.1 && (Math.floor(f / 9) + i) % 3 !== 0; return Ci(x, a ? 0.625 : 0.035, 0.03, si ? "#FFF3C0" : "#B07A3A", { nl: true, sw: 0.012 }); })] });
};
/** Monta la cuadra completa vista por la cámara de E. */
export const barrio = (E: Escena, o: Op) => {
  const { hora, f } = o, noc = hora === "noche" || hora === "oscuro", frente = E.dir > 0;
  cielo(E, hora, f); lomas(E, hora, frente ? 1 : -1); piso(E, hora);
  if (frente) {
    [[-7.5, 5.6, "#8A6AD8"], [-3.6, 4.9, "#E87C9A"], [0.4, 5.3, "#5AB0C8"], [4.2, 5.8, "#E8A04A"]].forEach(([x, h, c], i) => { E.plano(-7 + i * 0.01, [x as number, 0, -7], FX, FY, [R(0, 0, 3.7, h as number, mz(c as string, noc ? "#3A2880" : "#CDE8F0", 0.4)), ...[0.5, 1.6, 2.7].flatMap((a, k) => [3.0, 4.2].map((b, m) => R(a, b, 0.55, 0.7, noc && (k + m + i) % 3 ? "#FFD36B" : "#7F8FD0", { nl: true, sw: 0.03 })))]); });
    casa(E, -5.95, 0, 3.6, 4.5, "#FF7FA0", "#2F5FD0", 3, 1, hora); casa(E, 2.85, 0, 3.4, 4.15, "#35C2B0", "#D9553F", 7, 1, hora); casa(E, -9.7, 0, 3.7, 4.1, "#FFC94A", "#1E8F6A", 4, 1, hora); casa(E, 6.3, 0, 3.6, 4.7, "#B48AF0", "#E8644F", 6, 1, hora);
    palma(E, -3.0, 0.9, 3.9, f); farol(E, 3.35, 2.15, noc && (o.bombillos ?? 1) >= 0);
    E.ficha(1.9, [3.0, 0, 1.75], <Moto L={(q) => E.lit(q, [3, 0.4, 1.7])} />, 1.05);
    guirnalda(E, [-5.5, 3.9, 0.9], [1, 3.75, 1.9], 13, 0.25, "bandera", f); guirnalda(E, [1, 3.75, 1.9], [5.5, 4.1, 0.9], 9, 0.25, "bandera", f);
    guirnalda(E, [-1.9, 2.62, 1.25], [1.9, 2.62, 1.25], 11, 0.1, "luz", f, noc ? o.bombillos ?? 1 : 0);
  } else {
    const L: [number, number, number, string, string, number, string?][] = [[-7.6, 3.4, 4.5, "#FFC94A", "#C8443A", 5, "TIENDA"], [-4.2, 3.2, 4.9, "#5AB8F0", "#E8354A", 9], [-1.0, 3.3, 4.3, "#FF8A6A", "#1E6FB8", 4, "PANADERÍA"], [2.3, 3.2, 4.8, "#8EDB8A", "#7C3FC0", 3], [5.5, 3.5, 4.4, "#F59AC0", "#1E8F8A", 8, "SALSA"]];
    L.forEach(([x, w, h, c, c2, s, l]) => casa(E, x, 9.9, w, h, c, c2, s, -1, hora, l));
    palma(E, 3.4, 8.9, 4.2, f); palma(E, -3.9, 8.9, 3.8, f + 30); farol(E, 1.9, 8.6, noc); farol(E, -5, 8.6, noc);
    E.ficha(8.3, [-2.1, -0.02, 8.3], <Moto L={(q) => E.lit(q, [-2, 0.4, 8.3])} c="#FFC531" />, 1);
    guirnalda(E, [-5, 4.0, 8.4], [0.2, 3.9, 4.2], 13, 0.35, "bandera", f); guirnalda(E, [0.2, 3.9, 4.2], [5, 4.0, 8.4], 13, 0.35, "bandera", f);
    guirnalda(E, [-1.9, 2.62, 1.25], [1.9, 2.62, 1.25], 11, 0.1, "luz", f, noc ? o.bombillos ?? 1 : 0);
  }
  local(E, o);
};
export const PerroEn = (E: Escena, x: number, z: number, f: number, triste = false, mira = 1) => { E.sombra(z - 0.01, [x, 0, z], 0.22, 0.6); E.ficha(z, [x, 0, z], <Perro L={(q) => E.lit(q, [x, 0.3, z])} f={f} triste={triste} mira={mira} />, 1.1); };
void React;
