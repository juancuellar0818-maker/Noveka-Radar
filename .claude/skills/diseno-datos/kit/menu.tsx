// Final "menú": el personaje del video rompe la cuarta pared, su video se vuelve miniatura y pasan las de los otros, para invitar a escribirle a Noveka.
// El personaje y el fondo los dibuja cada video; aquí solo vive la técnica. Cómo usarlo: references/final-menu.md
import React from "react";
import { CURVA, Lienzo, T, brinca, lim, mezcla, sacude, useId, va, vive } from "./base";
import { Foco, SombraTitulo } from "./interfaz";
import ajolote from "./miniaturas/ajolote.jpg";
import cachalote from "./miniaturas/cachalote.jpg";
import colibri from "./miniaturas/colibri.jpg";
import crispetas from "./miniaturas/crispetas.jpg";
import gato from "./miniaturas/gato.jpg";
import pezGlobo from "./miniaturas/pez-globo.jpg";
import plantas from "./miniaturas/plantas.jpg";

/** Catálogo de miniaturas (540 × 720, sin título). Cada video nuevo agrega la suya. */
export const MINIS: Record<string, { img: string; nombre: string }> = {
  colibri: { img: colibri, nombre: "EL COLIBRÍ" }, ajolote: { img: ajolote, nombre: "EL AJOLOTE" }, cachalote: { img: cachalote, nombre: "LOS CACHALOTES" }, gato: { img: gato, nombre: "EL GATO" },
  "pez-globo": { img: pezGlobo, nombre: "EL PEZ GLOBO" }, crispetas: { img: crispetas, nombre: "LAS CRISPETAS" }, plantas: { img: plantas, nombre: "LAS PLANTAS" },
};
/** Se espera antes del primer cuadro para que ninguna miniatura salga en blanco. */
export const precargar = () => Promise.all(Object.values(MINIS).map((m) => { const i = new Image(); i.src = m.img; return i.decode(); }));

const MONO = `"JetBrains Mono", monospace`, CW = 480, CH = 640, CX = 540, CY = 890, PASO = 430;
const Tarjeta: React.FC<{ id: string; op?: number }> = ({ id, op = 1 }) => { const k = useId("mn"), m = MINIS[id], w = m.nombre.length * 34 * 0.6 + 48; return <g opacity={op}>
  <defs><clipPath id={k}><rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} /></clipPath></defs><rect x={-CW / 2} y={-CH / 2 + 16} width={CW} height={CH} rx={34} fill="#04071C" opacity={0.6} />
  <g clipPath={`url(#${k})`}><image href={m.img} x={-CW / 2} y={-CH / 2} width={CW} height={CH} preserveAspectRatio="xMidYMid slice" /><rect x={-CW / 2} y={CH / 2 - 84} width={w} height={62} fill="#0D1420" opacity={0.94} /><rect x={-CW / 2} y={CH / 2 - 84} width={7} height={62} fill="#D9F942" /><text x={-CW / 2 + 28} y={CH / 2 - 41} fontFamily={MONO} fontWeight={800} fontSize={34} fill="#D9F942">{m.nombre}</text></g>
  <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={4} /></g>; };

type A = { oye: number; si: number; quieres: number; este: number; escoge: number; escribele: number; noveka: number };
export type Actor = { habla: number; toca: number; mira: [number, number]; parpadeo: number };
/** `personaje` se dibuja de frente, centrado en 0,0 y de unos 700 px de alto; `punta` es el punto que toca el vidrio (px desde su centro). */
export const MenuNoveka: React.FC<{ f: number; d: number; a: A; actual: string; otros: string[]; fondo: React.ReactNode; personaje: (p: Actor) => React.ReactNode; punta?: [number, number]; grande?: number; boton?: string }> = ({ f, a, actual, otros, fondo, personaje, punta = [0, 190], grande = 1.2, boton = "ESCRÍBENOS UN MENSAJE" }) => {
  const id = useId("me"), cartas = [actual, ...otros], n = cartas.length;
  const llega = va(f, -4, 16, CURVA.camara), cierra = va(f, a.quieres - 4, 20, CURVA.viaje), abre = va(f, a.escoge - 12, 12, CURVA.camara), cta = va(f, a.escribele - 5, 14, CURVA.camara);
  const ritmo = Math.max(9, (a.escribele - a.escoge - 4) / 4), golpes = [0, 1, 2, 3].map((i) => a.escoge + i * ritmo), paso = golpes.reduce((s, t) => s + va(f, t, 8, CURVA.camara), 0), ultimo = golpes.filter((t) => f >= t).at(-1) ?? -99;
  const toc = (t: number) => Math.exp(-Math.pow((f - t) / 2.2, 2)), toca = Math.min(1, toc(a.si) + toc(a.si + 8)), pulsa = toc(a.noveka + 4);
  const callado = (f > a.si - 12 && f < a.si) || (f > a.quieres - 14 && f < a.quieres) || (f > a.escoge - 18 && f < a.escoge) || f > a.noveka + 16 || f < 1, habla = callado ? 0 : lim(0.5 + 0.5 * Math.sin(f * 0.95) + 0.2 * Math.sin(f * 0.37));
  const s0 = mezcla(0.3, grande, llega) * (1 + 0.16 * toca), esc = mezcla(s0, 0.54, cierra), x = mezcla(540 + 60 * (1 - llega), 800, cierra) + vive(f, 7, 50), y = mezcla(mezcla(560, 810, llega), 1120, cierra) + vive(f, 9, 34) + 56 * pulsa - 26 * cta;
  const r = { x: mezcla(0, CX - CW / 2, cierra), y: mezcla(0, CY - CH / 2, cierra), w: mezcla(1080, CW, cierra), h: mezcla(1920, CH, cierra) }, ver = va(f, a.quieres + 8, 10, CURVA.lineal);
  const fila = `translate(${CX} ${CY - 40 * cta}) scale(${mezcla(1, 0.92, cta)})`, marco = 1 + 0.05 * Math.exp(-Math.pow((f - ultimo - 2) / 3, 2));
  return <Lienzo><Foco f={f} cy={900} centro="#2746C8" motas={60} />
    {cierra > 0.3 && <g transform={fila}>{cartas.map((c, i) => { let q = (((i - paso) % n) + n) % n; if (q > n / 2) q -= n; const l = Math.abs(q); if (l > 2.2) return null; if (i === 0 && ver <= 0) return null; const op = i === 0 ? ver : abre; return <g key={c} transform={`translate(${(q * PASO * mezcla(1.5, 1, i ? abre : 1)).toFixed(1)} 0) scale(${(1 - 0.24 * lim(l)).toFixed(3)})`} opacity={lim(op)}><Tarjeta id={c} /><rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} fill="#060A28" opacity={0.5 * lim(l)} /></g>; })}
      {ver >= 1 && <rect x={(-CW / 2 - 12) * marco} y={(-CH / 2 - 12) * marco} width={(CW + 24) * marco} height={(CH + 24) * marco} rx={44} fill="none" stroke="#D9F942" strokeWidth={10} />}</g>}
    {ver < 1 && <g opacity={1 - ver}><defs><clipPath id={id}><rect x={r.x} y={r.y} width={r.w} height={r.h} rx={34 * cierra} /></clipPath></defs><g clipPath={`url(#${id})`}><g transform={`translate(${r.x} ${r.y + (r.h - 1920 * (r.w / 1080)) / 2}) scale(${r.w / 1080})`}>{fondo}</g></g>{cierra > 0 && <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={34 * cierra} fill="none" stroke="#fff" strokeWidth={6 * cierra} />}</g>}
    <SombraTitulo color="#0E1A5C" op={0.6} />
    {cta > 0 && <g transform={`translate(540 1392) scale(${(Math.min(1.06, brinca(f, a.escribele - 4)) * (1 - 0.06 * pulsa)).toFixed(3)})`} data-qa="etiqueta"><rect x={-340} y={-50} width={680} height={108} rx={54} fill="#0B1B66" /><rect x={-340} y={-58} width={680} height={108} rx={54} fill="#3B82F6" /><path d="M-290 -38H290" stroke="#fff" strokeOpacity={0.45} strokeWidth={8} strokeLinecap="round" /><text textAnchor="middle" y={12} fontFamily={`"Archivo Variable", sans-serif`} fontWeight={900} fontSize={39} fill="#fff" style={{ fontVariationSettings: `"wdth" 112, "wght" 900` }}>{boton}</text></g>}
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(vive(f, 2.4, 60) + sacude(f, a.si, 3)).toFixed(2)}) scale(${esc.toFixed(3)})`}>{personaje({ habla, toca: Math.max(toca, pulsa * 0.6), mira: f > a.escoge - 4 && f < a.escribele ? [-0.9, -0.4] : f >= a.escribele && f < a.noveka + 14 ? [-0.5, 0.9] : [0, 0], parpadeo: f % 64 > 60 ? 1 : 0 })}</g>
    {[a.si, a.si + 8].map((t) => { const k = va(f, t, 16); return f < t || k >= 1 ? null : <g key={t} transform={`translate(${540 + punta[0] * grande} ${810 + punta[1] * grande})`} fill="none" stroke="#fff" data-qa="deco">{[1, 0.6].map((q) => <circle key={q} r={230 * k * q} strokeWidth={12 * (1 - k)} />)}</g>; })}
    {ultimo > 0 && f - ultimo < 9 && <g stroke="#D9F942" strokeWidth={8} strokeLinecap="round" opacity={1 - (f - ultimo) / 9} data-qa="deco">{[-1, 1].map((q) => <path key={q} d={`M${CX + q * (CW / 2 + 44)} ${CY - 34}l${q * 26} 34l${-q * 26} 34`} fill="none" />)}</g>}
  </Lienzo>;
};
export const SEGURA = T.zonas.segura;
