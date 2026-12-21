// Capa de interfaz: título por palabra, etiquetas, contadores, medidas, foco, globo, transiciones y marca.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { C, CURVA, T, Trama, brinca, lim, mezcla, useId, va, vive } from "./base";

const MONO = `"JetBrains Mono", monospace`, TIT = `"Archivo Variable", "Archivo Black", sans-serif`;
const ANCHO_MONO = 0.6; // JetBrains Mono: 600/1000 por letra

/* ── título: una palabra a la vez, ya en su sitio final ── */
export type Grupo = { ini: number; fin: number; lineas: { w: string; f: number; clave?: boolean; color?: string }[][] };
export const Titulo: React.FC<{ f: number; grupos: Grupo[] }> = ({ f, grupos }) => {
  const g = grupos.find((x) => f >= x.ini && f < x.fin); if (!g) return null; const t = T.titulo;
  const cuerpo = Math.min(t.cuerpo, 745 / (0.815 * Math.max(...g.lineas.map((l) => l.map((p) => p.w).join(" ").length)))); // un solo tamaño por bloque: manda la línea más larga
  return (
    <AbsoluteFill data-qa="titulo">
      {g.lineas.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: 0, width: 1080, top: t.tapa_linea1 + i * t.salto_linea - 24, height: 100, lineHeight: "100px", textAlign: "center", whiteSpace: "nowrap", fontFamily: TIT, fontWeight: 900, fontVariationSettings: `"wdth" ${T.fuentes.titulo.ancho_wdth}, "wght" 900`, fontSize: cuerpo, letterSpacing: "0.002em", color: C.titulo }}>
          {l.map((p, j) => { const k = va(f, p.f, t.entrada_cuadros, CURVA.lineal); return <span key={j} data-qa="palabra" style={{ display: "inline-block", marginLeft: j ? "0.24em" : 0, opacity: k, transform: `translateY(${(1 - k) * t.sube_px}px)`, color: p.color ?? (p.clave ? C.clave : undefined), textShadow: "0 3px 14px rgba(4,6,24,.55), 0 1px 3px rgba(4,6,24,.5)" }}>{p.w}</span>; })}
        </div>
      ))}
    </AbsoluteFill>
  );
};
/** Sombra superior que deja leer el título sobre cualquier color. */
export const SombraTitulo: React.FC<{ color?: string; op?: number }> = ({ color = C.noche, op = 0.72 }) => { const id = useId("st"); return <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={op * 0.8} /><stop offset=".55" stopColor={color} stopOpacity={op} /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs><rect data-qa="deco" width="1080" height="640" fill={`url(#${id})`} /></>; };

/* ── etiqueta: monoespaciada, letra a letra, barra lateral y línea al objeto ── */
export const Etiqueta: React.FC<{ f: number; t0: number; t1?: number; texto: string; x: number; y: number; a?: [number, number]; color?: string; cuerpo?: number; objeto?: string }> = ({ f, t0, t1: pide = 1e9, texto, x, y, a, color = C.lima, cuerpo = T.etiqueta.cuerpo, objeto }) => {
  const t1 = Math.max(pide, t0 + T.etiqueta.escribe_max_cuadros + T.etiqueta.sostiene_min_cuadros); // siempre se alcanza a leer completa
  if (f < t0 || f > t1 + 6) return null;
  const n = 1 + Math.floor((f - t0) / Math.min(T.etiqueta.cuadros_por_letra, T.etiqueta.escribe_max_cuadros / texto.length)), sale = f > t1 ? 1 - (f - t1) / 6 : 1, letras = f > t1 ? Math.ceil(texto.length * sale) : lim(n, 0, texto.length);
  const w = texto.length * cuerpo * ANCHO_MONO + 44, h = cuerpo * 1.82, abre = va(f, t0, 5), ln = va(f, t0 + 2, 9, CURVA.viaje);
  const ox = a ? lim(a[0], x + 14, x + w - 14) : 0, oy = a ? (a[1] > y + h / 2 ? y + h : y) : 0;
  return (
    <g data-qa="rotulo" data-ln={ln} data-tx={a?.[0]} data-ty={a?.[1]} data-texto={texto} opacity={Math.min(1, abre * 1.6) * Math.min(1, sale * 2)}>
      {a && <><line data-qa="guia" data-objeto={objeto ?? texto} x1={ox} y1={oy} x2={mezcla(ox, a[0], ln)} y2={mezcla(oy, a[1], ln)} stroke={color} strokeWidth={T.etiqueta.linea} /><circle cx={a[0]} cy={a[1]} r={9 * brinca(f, t0 + 9)} fill={color} /><circle cx={a[0]} cy={a[1]} r={9 + 26 * va(f, t0 + 9, 16)} fill="none" stroke={color} strokeWidth={3} opacity={(1 - va(f, t0 + 9, 16)) * (f > t0 + 9 ? 1 : 0)} /></>}
      <g data-qa="etiqueta"><rect x={x} y={y} width={Math.min(w, 44 + Math.max(1, letras) * cuerpo * ANCHO_MONO)} height={h} fill={C.caja} opacity={0.94} /></g>
      <rect x={x} y={y} width={T.etiqueta.barra} height={h} fill={color} />
      <text x={x + 24} y={y + h / 2 + cuerpo * 0.36} fontFamily={MONO} fontWeight={800} fontSize={cuerpo} fill={color} xmlSpace="preserve">{texto.slice(0, letras)}</text>
    </g>
  );
};
export const anchoEtiqueta = (texto: string, cuerpo = T.etiqueta.cuerpo) => texto.length * cuerpo * ANCHO_MONO + 44;

/* ── contador con unidades que se encienden ── */
export const Contador: React.FC<{ f: number; t0: number; t1: number; desde?: number; hasta: number; x: number; y: number; rotulo: string[]; formato?: (n: number) => string; color?: string; unidades?: number; Unidad?: React.FC<{ on: number; i: number }>; pasoU?: number; ancho?: number; cuerpo?: number }> =
  ({ f, t0, t1, desde = 0, hasta, x, y, rotulo, formato = (n) => String(Math.round(n)).padStart(2, "0"), color = C.lima, unidades = 0, Unidad, pasoU = 26, ancho, cuerpo = T.contador.cuerpo_numero }) => {
    if (f < t0 - 8) return null;
    const k = va(f, t0, t1 - t0, CURVA.viaje), v = mezcla(desde, hasta, k), txt = formato(v), wN = formato(hasta).length * cuerpo * ANCHO_MONO, h = Math.max(T.contador.alto, cuerpo * 1.5), W0 = ancho ?? wN + Math.max(...rotulo.map((r) => r.length)) * T.contador.cuerpo_texto * ANCHO_MONO + 88 + unidades * pasoU;
    const e = brinca(f, t0 - 8), golpe = 1 + 0.09 * Math.exp(-Math.pow((f - t1 - 1) / 4, 2));
    return (
      <g transform={`translate(${x + W0 / 2} ${y + h / 2}) scale(${0.86 + 0.14 * e}) translate(${-W0 / 2} ${-h / 2})`} opacity={va(f, t0 - 8, 4)} data-qa="etiqueta">
        <rect width={W0} height={h} fill={C.caja} opacity={0.95} /><rect width={T.etiqueta.barra} height={h} fill={color} />
        <g transform={`translate(${28 + wN / 2} ${h / 2}) scale(${golpe})`}><text textAnchor="middle" y={cuerpo * 0.36} fontFamily={MONO} fontWeight={800} fontSize={cuerpo} fill={color}>{txt}</text></g>
        {Unidad && Array.from({ length: unidades }, (_, i) => <g key={i} transform={`translate(${44 + wN + (i + 0.5) * pasoU} ${h - 34})`}><Unidad i={i} on={lim(k * unidades - i)} /></g>)}
        {rotulo.map((r, i) => <text key={i} x={48 + wN} y={(unidades ? 34 : h / 2 - (rotulo.length - 1) * 15 + 8) + i * 31} fontFamily={MONO} fontWeight={800} fontSize={T.contador.cuerpo_texto} fill={C.titulo}>{r}</text>)}
      </g>
    );
  };

/* ── línea de medida que se traza ── */
export const Medida: React.FC<{ f: number; t0: number; de: [number, number]; a: [number, number]; marcas?: number; color?: string; punteada?: boolean; dur?: number }> = ({ f, t0, de, a, marcas = 0, color = C.lima, punteada, dur = 16 }) => {
  if (f < t0) return null; const k = va(f, t0, dur, CURVA.viaje), L = Math.hypot(a[0] - de[0], a[1] - de[1]), an = (Math.atan2(a[1] - de[1], a[0] - de[0]) * 180) / Math.PI;
  return <g transform={`translate(${de[0]} ${de[1]}) rotate(${an})`} stroke={color} strokeWidth={5} fill="none"><line x2={L * k} strokeDasharray={punteada ? "18 12" : undefined} /><line y1={-18} y2={18} /><line x1={L * k} x2={L * k} y1={-18} y2={18} />{Array.from({ length: marcas }, (_, i) => { const u = (i + 1) / (marcas + 1); return k > u ? <line key={i} x1={L * u} x2={L * u} y1={-10} y2={10} strokeWidth={4} /> : null; })}</g>;
};

/* ── plano de enfoque: fondo oscuro con centro apenas claro ── */
export const Foco: React.FC<{ f: number; cy?: number; centro?: string; motas?: number }> = ({ f, cy = 900, centro = C.foco_centro, motas = 46 }) => {
  const id = useId("fo");
  return <g data-fondo={1}><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={540} cy={cy} r={1050}><stop offset="0" stopColor={centro} /><stop offset=".6" stopColor={mix(centro, C.foco)} /><stop offset="1" stopColor={C.foco} /></radialGradient></defs><rect x={-400} y={-400} width={1900} height={2800} fill={`url(#${id})`} />
    <Trama caja={[-10, 0, 1100, 1930]} color="#8FA2FF" op={0.07} paso={14} g={{ tipo: "radial", cx: 540, cy, desde: 640, hasta: 120, max: 0.5 }} />
    {Array.from({ length: motas }, (_, i) => { const x = (i * 397.3) % 1080, y = (((i * 611.7) % 1920) - f * (0.25 + (i % 5) * 0.12) + 3840) % 1920; return <circle key={i} cx={x + vive(f, 6, 120 + i, i)} cy={y} r={1.4 + (i % 3) * 0.8} fill="#C9D3FF" opacity={0.18 + 0.16 * Math.sin(f / 17 + i)} />; })}</g>;
};
const mix = (a: string, b: string) => "#" + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, "0")).join("");

/** Lupa: círculo con aro lima que muestra otra escala; al crecer sirve de transición (iris). */
export const Lupa: React.FC<{ x: number; y: number; r: number; aro?: string; grosor?: number; children: React.ReactNode }> = ({ x, y, r, aro = C.lima, grosor = 8, children }) => { const id = useId("lu"); return r <= 0.5 ? null : <g><defs><clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath></defs><g clipPath={`url(#${id})`}>{children}</g><circle cx={x} cy={y} r={r} fill="none" stroke={aro} strokeWidth={grosor} /></g>; };

/** Globo ortográfico. `tierras`: polígonos [lon,lat] (Natural Earth 110m, dominio público). Ningún video trae mapas en el kit. */
export const Globo: React.FC<{ f: number; x: number; y: number; r: number; lon: number; lat: number; tierras: [number, number][][]; punto?: [number, number]; mar?: string; tierra?: string }> = ({ f, x, y, r, lon, lat, tierras, punto, mar = "#2636E0", tierra = C.crema }) => {
  const id = useId("gl"), R = Math.PI / 180, pr = (p: [number, number]) => { const l = (p[0] - lon) * R, b = p[1] * R, b0 = lat * R; return { x: r * Math.cos(b) * Math.sin(l), y: -r * (Math.cos(b0) * Math.sin(b) - Math.sin(b0) * Math.cos(b) * Math.cos(l)), v: Math.sin(b0) * Math.sin(b) + Math.cos(b0) * Math.cos(b) * Math.cos(l) }; };
  const pt = punto && pr(punto);
  return <g transform={`translate(${x} ${y})`}><defs><clipPath id={id}><circle r={r} /></clipPath></defs><circle r={r} fill={mar} /><g clipPath={`url(#${id})`}>{tierras.map((t, i) => { const q = t.map(pr); if (!q.some((s) => s.v > 0)) return null; return <path key={i} fill={tierra} d={"M" + q.map((s) => { const k = s.v < 0 ? r / Math.hypot(s.x, s.y) : 1; return `${(s.x * k).toFixed(1)} ${(s.y * k).toFixed(1)}`; }).join("L") + "Z"} />; })}<Trama caja={[-r, -r, 2 * r, 2 * r]} color="#0D1670" g={{ ang: 45, desde: 0, hasta: r * 1.1, max: 0.8 }} /></g><circle r={r} fill="none" stroke="#8E9BFF" strokeWidth={6} />{pt && pt.v > 0 && <><circle cx={pt.x} cy={pt.y} r={12} fill={C.lima} /><circle cx={pt.x} cy={pt.y} r={12 + (f % 30) * 1.6} fill="none" stroke={C.lima} strokeWidth={3} opacity={1 - (f % 30) / 30} /></>}</g>;
};

/* ── transiciones ── */
/** Destello: 2 cuadros al blanco y cae en ~10. Se usa en golpes de energía (máx. 2 por video). */
export const Destello: React.FC<{ f: number; t: number; max?: number; color?: string }> = ({ f, t, max = 0.9, color = "#fff" }) => { const o = f < t - 1 ? 0 : interpolate(f, [t - 1, t + 1, t + T.ritmo.destello_cuadros], [0, max, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return o > 0.004 ? <rect data-qa="deco" x={-50} y={-50} width={1200} height={2050} fill={color} opacity={o} /> : null; };

export const Marca: React.FC<{ texto?: string }> = ({ texto = "noveka" }) => <text data-qa="deco" x={T.zonas.marca[0]} y={T.zonas.marca[1]} fontFamily={TIT} fontWeight={800} fontSize={30} fill="#fff" opacity={0.42} style={{ fontVariationSettings: `"wdth" 112, "wght" 800` }}>{texto}</text>;
