// Datos curiosos (formato 4): motion graphics de datos sobre el estándar aprobado (storyboard,
// curvas que van de inicio a fin del plano sin bucles, transiciones motivadas, texto de calidad,
// subtítulos palabra por palabra, zona segura). Más luminoso que el anuncio: cada serie tiene su
// color, siempre sobre la base oscura y los azules de Noveka. Logo discreto arriba a la izquierda.
// El primer cuadro ya tiene texto y movimiento (nunca negro).
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, Sequence, staticFile, useCurrentFrame } from "remotion";
import archivoBlack from "@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff";
import sora from "@fontsource/sora/files/sora-latin-800-normal.woff";
import spaceGrotesk from "@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff";
import interBlack from "@fontsource/inter-tight/files/inter-tight-latin-800-normal.woff";
import inter500 from "@fontsource/inter-tight/files/inter-tight-latin-500-normal.woff";
import inter600 from "@fontsource/inter-tight/files/inter-tight-latin-600-normal.woff";
import inter700 from "@fontsource/inter-tight/files/inter-tight-latin-700-normal.woff";
import inter800 from "@fontsource/inter-tight/files/inter-tight-latin-800-normal.woff";
import instrument from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff";
import playfair from "@fontsource/playfair-display/files/playfair-display-latin-500-italic.woff";
import dmSerif from "@fontsource/dm-serif-display/files/dm-serif-display-latin-400-italic.woff";
import { SEGURA, SUBS, W, H } from "../anuncio/diseno.js";
import { camara2D, clamp, ease, Fondo2D, hexA, Icono, IconoVidrio, mezclar, rng, TEXTO, tramo, Trazo, Vidrio } from "../anuncio/ui";
import { TEMAS } from "./temas";

const FUENTES: [string, string, FontFaceDescriptors][] = [
  ["Archivo Black", archivoBlack, {}], ["Sora", sora, {}], ["Space Grotesk", spaceGrotesk, {}], ["Inter Tight Black", interBlack, {}],
  ["Inter Tight", inter500, { weight: "500" }], ["Inter Tight", inter600, { weight: "600" }], ["Inter Tight", inter700, { weight: "700" }], ["Inter Tight", inter800, { weight: "800" }],
  ["Instrument Serif", instrument, { style: "italic" }], ["Playfair Display", playfair, { style: "italic" }], ["DM Serif Display", dmSerif, { style: "italic" }],
];
const UI = "Inter Tight";

type C = { t: number; u: number; dur: number; p: any; plan: any; ini: number };
type Caja = { x: number; y: number; w: number; h: number; cx: number; cy: number };
const CAJA: Caja = (() => { const x = SEGURA.x0, y = 330, w = SEGURA.x1 - SEGURA.x0, h = 1250 - 330; return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 }; })();
const SIN_SUBS = new Set(["pregunta", "texto-cinetico", "remate"]);

// ── Medida y ajuste de texto (nada se corta ni se sale de la caja) ──
function medir(texto: string, fuente: string) {
  const c = (medir as any).c ?? ((medir as any).c = document.createElement("canvas").getContext("2d"));
  c.font = fuente; return c.measureText(texto).width;
}
type Pieza = { w: string; it: boolean };
function piezas(texto: string, cursiva = ""): Pieza[] {
  const i0 = cursiva ? texto.indexOf(cursiva) : -1;
  const partes = i0 >= 0 ? [{ s: texto.slice(0, i0), it: false }, { s: cursiva, it: true }, { s: texto.slice(i0 + cursiva.length), it: false }] : [{ s: texto, it: false }];
  const out: Pieza[] = [];
  partes.forEach((pz) => pz.s.split(/\s+/).filter(Boolean).forEach((w) => {
    if (/^[?!.,:;…]+$/.test(w) && out.length) out[out.length - 1].w += w; else out.push({ w, it: pz.it });
  }));
  return out;
}
function ajustar(ps: Pieza[], sans: string, serif: string, ancho: number, max: number, min: number, maxLineas: number) {
  for (let tam = max; tam >= min; tam -= 4) {
    const f = (it: boolean) => (it ? `italic ${tam * 1.1}px "${serif}"` : `${tam}px "${sans}"`);
    const lineas: Pieza[][] = [[]]; let a = 0; let cabe = true;
    for (const pw of ps) {
      const wpx = medir(pw.w + " ", f(pw.it));
      if (wpx > ancho) { cabe = false; break; }
      if (a + wpx > ancho && lineas.at(-1)!.length) { lineas.push([]); a = 0; }
      lineas.at(-1)!.push(pw); a += wpx;
    }
    if (cabe && lineas.length <= maxLineas) return { tam, lineas };
  }
  return { tam: min, lineas: [ps] };
}
const fmt = (v: number, dec = 0) => new Intl.NumberFormat("es-CO", { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v);

// ── Texto grande con la entrada del video (una sola por video) ──
const TextoGrande: React.FC<{ c: C; texto: string; cursiva?: string; caja: Caja; max?: number; min?: number; maxLineas?: number; t0?: number; colorCursiva?: string; alinear?: "left" | "center" }> = ({ c, texto, cursiva = "", caja, max, min = 56, maxLineas = 4, t0 = 0.1, colorCursiva, alinear = "left" }) => {
  const { plan, t } = c;
  const tip = plan.tipografia;
  const { tam, lineas } = ajustar(piezas(texto, cursiva), tip.sans, tip.serif, caja.w, max ?? tip.escala.L, min, maxLineas);
  const e = c.p.entradaTexto;
  const alto = lineas.length * tam * 1.1;
  // Lectura guiada: sin subtítulos abajo, la frase se "enciende" palabra a palabra a ritmo de lectura.
  const lectura = c.p.subs === false || SIN_SUBS.has(c.p.visual);
  const N = lineas.reduce((s, l) => s + l.length, 0);
  let j = -1;
  return (
    <div style={{ position: "absolute", left: caja.x, top: caja.cy - alto / 2, width: caja.w, textAlign: alinear }}>
      {lineas.map((l, li) => {
        const kl = tramo(t, t0 + li * 0.1, 0.6);
        let st: React.CSSProperties = {};
        if (e === "mascara") st = { transform: `translateY(${(1 - kl) * 105}%)` };
        if (e === "desenfoque") st = { filter: `blur(${(1 - kl) * 16}px)`, opacity: 0.25 + 0.75 * kl };
        if (e === "tracking") st = { letterSpacing: `${(1 - kl) * 0.3}em`, opacity: 0.3 + 0.7 * kl };
        if (e === "escala") st = { transform: `scale(${1.16 - 0.16 * ease("back-suave", kl)})`, opacity: 0.3 + 0.7 * kl, transformOrigin: alinear === "center" ? "50% 50%" : "0 50%" };
        return (
          <div key={li} style={{ overflow: e === "mascara" ? "hidden" : "visible", lineHeight: 1.1, paddingBottom: tam * 0.05 }}>
            <div style={{ display: "inline-block", ...st }}>
              {l.map((pw, wi) => {
                const kw = e === "subida" ? tramo(t, t0 + (li * 4 + wi) * 0.07, 0.5, "back-suave") : 1;
                j++;
                const tj = t0 + 0.15 + (j / Math.max(1, N)) * Math.max(0.6, c.dur * 0.8 - t0);
                const luz = lectura && c.p.i !== 0 ? 0.5 + 0.5 * clamp((t - tj) / 0.25) : 1; // el título del gancho se lee completo desde el cuadro 0
                return (
                  <span key={wi} style={{ display: "inline-block", marginRight: tam * 0.24, fontFamily: pw.it ? tip.serif : tip.sans, fontStyle: pw.it ? "italic" : "normal",
                    fontSize: pw.it ? tam * 1.1 : tam, color: pw.it ? colorCursiva ?? plan.paleta.acento2 : TEXTO.alto, letterSpacing: pw.it ? 0 : -tam * 0.02,
                    textShadow: `0 ${tam * 0.05}px ${tam * 0.28}px rgba(0,0,0,0.55)`, transform: e === "subida" ? `translateY(${(1 - kw) * 50}px)` : undefined, opacity: (e === "subida" ? 0.3 + 0.7 * clamp(kw) : 1) * luz }}>{pw.w}</span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
const Apoyo: React.FC<{ c: C; texto: string; y: number; t0?: number; tam?: number; color?: string; alinear?: "left" | "center" }> = ({ c, texto, y, t0 = 0.4, tam = 40, color = TEXTO.medio, alinear = "left" }) => {
  const k = tramo(c.t, t0, 0.5);
  return <div style={{ position: "absolute", left: CAJA.x, top: y, width: CAJA.w, textAlign: alinear, fontFamily: UI, fontWeight: 600, fontSize: tam, lineHeight: 1.25, color, opacity: k, transform: `translateY(${(1 - k) * 18}px)` }}>{texto}</div>;
};

// ── Piezas del lenguaje visual de datos ──
const Pregunta: React.FC<{ c: C }> = ({ c }) => {
  const { t, u, plan } = c;
  const hook = c.p.i === 0;
  const tt = hook ? t + 0.45 : t; // en el gancho el texto ya está a medio entrar en el cuadro 0
  const signo = 0.75 + 0.25 * ease("bezier-noveka", u);
  return (
    <>
      <div style={{ position: "absolute", right: 40, top: 360, fontFamily: plan.tipografia.serif, fontStyle: "italic", fontSize: 760, lineHeight: 1, color: hexA(plan.paleta.acento2, 0.16), transform: `rotate(${mezclar(10, -4, u)}deg) scale(${signo})`, transformOrigin: "70% 60%" }}>?</div>
      <TextoGrande c={{ ...c, t: tt }} texto={c.p.datos.texto} cursiva={c.p.datos.cursiva} caja={CAJA} maxLineas={4} />
    </>
  );
};

const lento = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
/** Contador de rodillo: cada cifra gira como un odómetro (el brillo cambia suave, sin parpadeo). */
const Odometro: React.FC<{ v: number; vel: number; final: number; dec: number; prefijo: string; sufijo: string; tam: number }> = ({ v, vel, final, dec, prefijo, sufijo, tam }) => {
  const x = Math.max(0, v) * Math.pow(10, dec);
  const N = Math.round(final * Math.pow(10, dec));
  const paso = tam;
  const n = String(N).length;
  const cols: React.ReactNode[] = [];
  for (let pos = n - 1; pos >= 0; pos--) {
    const p10 = Math.pow(10, pos);
    const base = Math.floor(x / p10) % 10;
    const resto = x % p10;
    // Odómetro exacto: una cifra solo gira mientras la de abajo pasa de 9 a 0 (nunca se lee una cifra que no es).
    const frac = pos === 0 ? x - Math.floor(x) : resto >= p10 - 1 ? resto - (p10 - 1) : 0;
    const giro = base + frac;
    const rapidez = (vel * Math.pow(10, dec)) / p10; // cifras por cuadro en esta columna
    const borroso = Math.max(rapidez > 0.25 ? Math.min(tam * 0.03, rapidez * tam * 0.02) : 0, pos > 0 && frac > 0 ? tam * 0.05 * Math.sin(Math.PI * frac) : 0); // desenfoque de movimiento: sin parpadeo
    const alcanzado = pos <= dec || x >= p10 - 1; // cifras a la izquierda aún no alcanzadas: tenues, sin cambiar el ancho
    cols.push(
      <span key={`d${pos}`} style={{ display: "inline-block", height: paso, overflow: "hidden", verticalAlign: "top", opacity: alcanzado ? 1 : 0.16 }}>
        <span style={{ display: "flex", flexDirection: "column", transform: `translateY(${-giro * paso}px)`, filter: borroso ? `blur(${borroso.toFixed(1)}px)` : undefined }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((dd, i) => <span key={i} style={{ height: paso, lineHeight: `${paso}px` }}>{dd}</span>)}
        </span>
      </span>,
    );
    if (pos === dec && dec > 0) cols.push(<span key="coma">,</span>);
    else if (pos > dec && (pos - dec) % 3 === 0) cols.push(<span key={`m${pos}`} style={{ opacity: x >= p10 - 1 ? 1 : 0.16 }}>.</span>);
  }
  return <span style={{ display: "inline-flex", alignItems: "flex-start", lineHeight: `${paso}px`, fontVariantNumeric: "tabular-nums" }}>{prefijo && <span>{prefijo}</span>}{cols}{sufijo && <span>{sufijo}</span>}</span>;
};

const NumeroGrande: React.FC<{ c: C }> = ({ c }) => {
  const { t, dur, plan, p } = c;
  const d = p.datos;
  const hook = p.i === 0;
  // El contador dura casi todo el plano (la animación cabe exacta en el plano, sin quedarse quieta).
  const kDe = (tt: number) => (hook ? lento(clamp((tt + 0.35) / (dur * 0.85))) : lento(clamp((tt - 0.1) / (dur * 0.75))));
  const k = kDe(t);
  const desde = d.desde ?? (hook ? Math.round(d.valor * 0.82) : 0);
  const v = mezclar(desde, d.valor, k);
  const vel = Math.abs(v - mezclar(desde, d.valor, kDe(t - 1 / plan.fps))); // unidades por cuadro
  const final = `${d.prefijo ?? ""}${fmt(d.valor, d.decimales ?? 0)}${d.sufijo ?? ""}`;
  let tam = 300; while (tam > 120 && medir(final, `${tam}px "${plan.tipografia.sans}"`) > CAJA.w) tam -= 10;
  const kl = tramo(t, hook ? 0 : dur * 0.35, 0.6);
  const y0 = CAJA.cy - (tam * 1.05 + 130) / 2 - 60;
  return (
    <>
      <div style={{ position: "absolute", left: CAJA.x, top: y0, width: CAJA.w, fontFamily: plan.tipografia.sans, fontSize: tam, lineHeight: 1, color: TEXTO.alto, letterSpacing: -tam * 0.03, textShadow: `0 0 ${60 * k}px ${hexA(plan.paleta.acento2, 0.45)}`, transform: `scale(${1 + 0.05 * c.u})`, transformOrigin: "0 50%" }}>
        <Odometro v={v} vel={vel} final={d.valor} dec={d.decimales ?? 0} prefijo={d.prefijo ?? ""} sufijo={d.sufijo ?? ""} tam={tam} />
      </div>
      <svg width={CAJA.w} height={30} style={{ position: "absolute", left: CAJA.x, top: y0 + tam * 1.05, overflow: "visible" }}>
        <Trazo d={`M4 15 H${Math.min(CAJA.w - 4, medir(final, `${tam}px "${plan.tipografia.sans}"`))}`} k={k} color={plan.paleta.acento2} ancho={10} />
      </svg>
      <div style={{ position: "absolute", left: CAJA.x, top: y0 + tam * 1.05 + 60, width: CAJA.w, fontFamily: UI, fontWeight: 700, fontSize: 52, lineHeight: 1.2, color: TEXTO.alto, opacity: hook ? 0.4 + 0.6 * kl : kl, transform: `translateY(${(1 - kl) * 20}px)` }}>{d.etiqueta}</div>
    </>
  );
};

const LadoALado: React.FC<{ c: C }> = ({ c }) => {
  const { t, dur, plan, p } = c;
  const { a, b, unidad = "" } = p.datos;
  const maxV = Math.max(a.valor, b.valor) || 1;
  const anchoT = (CAJA.w - 60) / 2, altoT = 760;
  const Tarjeta = ({ x, d, i }: { x: number; d: any; i: number }) => {
    const t0 = (p.i === 0 ? -0.3 : 0.1) + i * 0.25;
    const kIn = tramo(t, t0, 0.55, "back-suave");
    const kBar = ease("cubic-inout", clamp((t - t0 - 0.3) / (dur * 0.85)));
    const gana = d.valor === maxV;
    const color = gana ? plan.paleta.acento2 : plan.paleta.acento;
    const hBar = 380 * (d.valor / maxV) * kBar;
    return (
      <div style={{ position: "absolute", left: x, top: CAJA.y + 60, width: anchoT, height: altoT, opacity: clamp(0.35 + kIn), transform: `translateY(${(1 - kIn) * 50}px)` }}>
        <Vidrio style={{ inset: 0 }} radio={36} tinte={color} fuerte={gana}>
          {d.icono && <div style={{ position: "absolute", left: 34, top: 34 }}><Icono nombre={d.icono} tam={70} color={color} k={kIn} ancho={1.6} /></div>}
          <div style={{ position: "absolute", left: 34, top: 130, right: 30, fontFamily: UI, fontWeight: 700, fontSize: 40, lineHeight: 1.15, color: TEXTO.alto }}>{d.etiqueta}</div>
          <div style={{ position: "absolute", left: 34, right: 30, bottom: 30 + hBar + 20, fontFamily: plan.tipografia.sans, fontSize: 84, color: gana ? color : TEXTO.alto, lineHeight: 1 }}>{fmt(d.valor * kBar, d.decimales ?? 0)}<span style={{ fontSize: 40, color: TEXTO.medio }}>{unidad ? ` ${unidad}` : ""}</span></div>
          <div style={{ position: "absolute", left: 34, right: 34, bottom: 30, height: hBar, borderRadius: 18, background: `linear-gradient(180deg, ${color}, ${hexA(color, 0.35)})`, boxShadow: gana ? `0 0 40px ${hexA(color, 0.5)}` : "none" }} />
        </Vidrio>
      </div>
    );
  };
  const kVs = tramo(t, 0.35, 0.5, "back-suave");
  return (
    <>
      <Tarjeta x={CAJA.x} d={a} i={0} />
      <Tarjeta x={CAJA.x + anchoT + 60} d={b} i={1} />
      <div style={{ position: "absolute", left: CAJA.cx - 48, top: CAJA.y + 60 + altoT / 2 - 48, width: 96, height: 96, borderRadius: 96, background: BASE_FONDO, border: `1px solid ${hexA("#FFFFFF", 0.2)}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UI, fontWeight: 800, fontSize: 36, color: TEXTO.alto, transform: `scale(${kVs})` }}>vs</div>
    </>
  );
};
const BASE_FONDO = "#0B0F17";

const GraficoBarras: React.FC<{ c: C }> = ({ c }) => {
  const { t, dur, plan, p } = c;
  const { barras, unidad = "", destacar } = p.datos;
  const maxV = Math.max(...barras.map((x: any) => x.valor)) || 1;
  const fila = Math.min(150, (CAJA.h - 120) / barras.length);
  return (
    <>
      {p.datos.titulo && <Apoyo c={c} texto={p.datos.titulo} y={CAJA.y} t0={0} tam={44} color={TEXTO.alto} />}
      {barras.map((x: any, i: number) => {
        const t0 = 0.2 + i * 0.18;
        const k = ease("cubic-inout", clamp((t - t0) / (dur * 0.65)));
        const kIn = tramo(t, t0 - 0.1, 0.4);
        const dest = destacar === i;
        const color = dest ? plan.paleta.acento2 : hexA(plan.paleta.acento, 0.75);
        const y = CAJA.y + 110 + i * fila;
        const largo = (CAJA.w - 40) * (x.valor / maxV) * k;
        return (
          <div key={i} style={{ position: "absolute", left: CAJA.x, top: y, width: CAJA.w, opacity: kIn }}>
            <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 36, color: dest ? TEXTO.alto : TEXTO.medio }}>{x.etiqueta}</div>
            <div style={{ position: "relative", height: fila * 0.42, marginTop: 10 }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: largo, borderRadius: 14, background: `linear-gradient(90deg, ${hexA(color, 0.55)}, ${color})`, boxShadow: dest ? `0 0 34px ${hexA(color, 0.55)}` : "none" }} />
              <div style={{ position: "absolute", left: Math.min(largo + 16, CAJA.w - 200), top: "50%", transform: "translateY(-50%)", fontFamily: plan.tipografia.sans, fontSize: 46, color: dest ? plan.paleta.acento2 : TEXTO.alto }}>{fmt(x.valor * k, x.decimales ?? 0)}{unidad}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const GraficoLinea: React.FC<{ c: C }> = ({ c }) => {
  const { t, dur, plan, p } = c;
  const pts: { x: string; y: number }[] = p.datos.puntos;
  const minY = Math.min(...pts.map((q) => q.y)), maxY = Math.max(...pts.map((q) => q.y));
  const w = CAJA.w, h = 640, top = CAJA.y + 150;
  const P = pts.map((q, i) => ({ x: (i / Math.max(1, pts.length - 1)) * (w - 80) + 40, y: h - 60 - ((q.y - minY) / Math.max(1e-6, maxY - minY)) * (h - 160) }));
  const d = P.map((q, i) => `${i ? "L" : "M"}${q.x} ${q.y}`).join(" ");
  const k = ease("cubic-inout", clamp((t - 0.2) / (dur * 0.6)));
  return (
    <>
      {p.datos.titulo && <Apoyo c={c} texto={p.datos.titulo} y={CAJA.y} t0={0} tam={44} color={TEXTO.alto} />}
      <svg width={w} height={h} style={{ position: "absolute", left: CAJA.x, top, overflow: "visible" }}>
        <Trazo d={`M20 ${h - 40} H${w - 20}`} k={tramo(t, 0, 0.5)} color={hexA("#FFFFFF", 0.25)} ancho={2} />
        <path d={`${d} L${P.at(-1)!.x} ${h - 40} L${P[0].x} ${h - 40} Z`} fill={hexA(plan.paleta.acento2, 0.12 * k)} />
        <Trazo d={d} k={k} color={plan.paleta.acento2} ancho={9} />
        {P.map((q, i) => { const ki = tramo(t, 0.2 + (i / Math.max(1, P.length - 1)) * dur * 0.6, 0.3, "back-suave"); return <circle key={i} cx={q.x} cy={q.y} r={Math.max(0, 14 * ki)} fill={i === P.length - 1 ? plan.paleta.acento2 : TEXTO.alto} />; })}
      </svg>
      {pts.map((q, i) => <div key={i} style={{ position: "absolute", left: CAJA.x + P[i].x - 80, width: 160, top: top + h - 20, textAlign: "center", fontFamily: UI, fontWeight: 600, fontSize: 30, color: TEXTO.medio, opacity: tramo(t, 0.3 + i * 0.1, 0.4) }}>{q.x}</div>)}
    </>
  );
};

const Pictograma: React.FC<{ c: C }> = ({ c }) => {
  const { t, dur, plan, p } = c;
  const { total, destacados, icono } = p.datos;
  const n = Math.min(total, 20);
  const cols = n <= 10 ? 5 : 5, filas = Math.ceil(n / cols);
  const celda = Math.min((CAJA.w - 40) / cols, 170);
  const bloque = filas * celda * 1.1 + (p.datos.etiqueta ? 110 : 0);
  const x0 = CAJA.cx - (cols * celda) / 2, y0 = CAJA.cy - bloque / 2 - 30;
  const hook = p.i === 0;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const fila = Math.floor(i / cols), col = i % cols;
        const kIn = hook ? clamp(0.5 + tramo(t, i * 0.03, 0.4)) : tramo(t, 0.1 + i * 0.05, 0.4, "back-suave");
        const kOn = tramo(t, dur * 0.2 + (i / Math.max(1, destacados)) * dur * 0.7, 0.4);
        const on = i < destacados;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + col * celda, top: y0 + fila * celda * 1.1, width: celda, height: celda, transform: `scale(${0.7 + 0.3 * kIn})`, opacity: kIn }}>
            <Icono nombre={icono} tam={celda * 0.86} color={on && kOn > 0.5 ? plan.paleta.acento2 : hexA("#FFFFFF", 0.35)} ancho={1.7} k={1} style={{ filter: on ? `drop-shadow(0 0 ${18 * kOn}px ${hexA(plan.paleta.acento2, 0.6)})` : undefined }} />
          </div>
        );
      })}
      {p.datos.etiqueta && <Apoyo c={c} texto={p.datos.etiqueta} y={y0 + filas * celda * 1.1 + 30} t0={hook ? 0 : dur * 0.4} tam={50} color={TEXTO.alto} alinear="center" />}
    </>
  );
};

const MapaSimple: React.FC<{ c: C }> = ({ c }) => {
  const { t, dur, plan, p } = c;
  const pts: { x: number; y: number; etiqueta: string }[] = p.datos.puntos;
  const w = CAJA.w, h = 760, top = CAJA.y + 80;
  const r = rng(p.semilla ?? 1);
  const pasos = 26;
  return (
    <>
      <Vidrio style={{ left: CAJA.x, top, width: w, height: h }} radio={40}>
        <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: pasos * 30 }, (_, i) => { const gx = (i % pasos) / (pasos - 1), gy = Math.floor(i / pasos) / 29; const v = r(); return <circle key={i} cx={30 + gx * (w - 60)} cy={30 + gy * (h - 60)} r={3} fill={hexA("#FFFFFF", 0.06 + v * 0.06)} />; })}
          {p.datos.ruta && pts.length > 1 && <Trazo d={pts.map((q, i) => `${i ? "L" : "M"}${q.x * w} ${q.y * h}`).join(" ")} k={ease("cubic-inout", clamp((t - 0.4) / (dur * 0.5)))} color={plan.paleta.acento2} ancho={5} />}
        </svg>
        {pts.map((q, i) => {
          const k = tramo(t, 0.2 + i * 0.3, 0.5, "back-suave");
          return (
            <div key={i} style={{ position: "absolute", left: q.x * w - 22, top: q.y * h - 22, transform: `scale(${k})` }}>
              <div style={{ width: 44, height: 44, borderRadius: 44, background: plan.paleta.acento2, boxShadow: `0 0 0 ${14 * k}px ${hexA(plan.paleta.acento2, 0.18)}` }} />
              <div style={{ position: "absolute", left: 58, top: 0, whiteSpace: "nowrap", fontFamily: UI, fontWeight: 700, fontSize: 36, color: TEXTO.alto }}>{q.etiqueta}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 24, bottom: 18, fontFamily: UI, fontWeight: 500, fontSize: 22, color: TEXTO.medio }}>Esquema, no a escala</div>
      </Vidrio>
    </>
  );
};

const IconoDato: React.FC<{ c: C }> = ({ c }) => {
  const { t, plan, p } = c;
  const k = tramo(t, 0.05, Math.max(0.9, c.dur * 0.6));
  const tam = 360;
  return (
    <>
      <IconoVidrio nombre={p.datos.icono} tam={tam} paleta={{ ...plan.paleta, acento: plan.paleta.acento2 }} k={k} activo={tramo(t, 0.5, 0.6)} style={{ left: CAJA.cx - tam / 2, top: CAJA.y + 80, transform: `scale(${0.85 + 0.15 * ease("back-suave", k)})` }} />
      <TextoGrande c={c} texto={p.datos.texto} cursiva={p.datos.cursiva} caja={{ ...CAJA, y: CAJA.y + 500, h: 380, cy: CAJA.y + 690 }} max={plan.tipografia.escala.M} min={48} maxLineas={3} t0={0.35} alinear="center" />
      {/* Segunda acción: etiquetas cortas que aparecen alrededor del icono, una por una, a lo largo del plano */}
      {(p.datos.chips ?? []).slice(0, 4).map((txt: string, i: number, arr: string[]) => {
        const ti = 0.7 + (i / Math.max(1, arr.length)) * c.dur * 0.65;
        const kc = tramo(t, ti, 0.45, "back-suave");
        const pos = [[0, 0.02], [0.62, 0.1], [0.02, 0.33], [0.6, 0.38]][i];
        return (
          <div key={i} style={{ position: "absolute", left: CAJA.x + pos[0] * CAJA.w, top: CAJA.y + pos[1] * 1000, opacity: clamp(kc * 1.5), transform: `translateY(${(1 - kc) * 30}px) scale(${0.85 + 0.15 * kc})`, transformOrigin: "0 0" }}>
            <Vidrio style={{ position: "relative", padding: "16px 26px" }} radio={30} tinte={plan.paleta.acento2}>
              <span style={{ fontFamily: UI, fontWeight: 700, fontSize: 34, color: TEXTO.alto, whiteSpace: "nowrap" }}>{txt}</span>
            </Vidrio>
          </div>
        );
      })}
    </>
  );
};

const Veredicto: React.FC<{ c: C }> = ({ c }) => {
  const { t, plan, p } = c;
  const v = p.datos.veredicto as "mito" | "verdad" | "depende";
  const color = plan.veredictoColor ?? plan.paleta.acento2;
  const palabra = { mito: "MITO", verdad: "VERDAD", depende: "DEPENDE" }[v];
  const k = ease("resorte", clamp((t - 0.15) / 0.55));
  let tam = 230; while (tam > 120 && medir(palabra, `${tam}px "${plan.tipografia.sans}"`) > CAJA.w - 120) tam -= 10;
  const kFlash = clamp(1 - (t - 0.2) / 0.35);
  return (
    <>
      <AbsoluteFill style={{ background: hexA(color, 0.18 * clamp(kFlash) * (t > 0.15 ? 1 : 0)) }} />
      <div style={{ position: "absolute", left: CAJA.cx, top: CAJA.y + 300, transform: `translate(-50%,-50%) rotate(${mezclar(-6, -2, c.u)}deg) scale(${mezclar(1.7, 1, k) + 0.05 * c.u})`, opacity: clamp((t - 0.1) / 0.12), padding: "20px 46px", border: `8px solid ${color}`, borderRadius: 28, boxShadow: `0 0 60px ${hexA(color, 0.45)}, inset 0 0 0 4px ${hexA(color, 0.35)}` }}>
        <div style={{ fontFamily: plan.tipografia.sans, fontSize: tam, lineHeight: 1, color, letterSpacing: tam * 0.02 }}>{palabra}</div>
      </div>
      {p.datos.explica && <TextoGrande c={c} texto={p.datos.explica} cursiva={p.datos.cursiva} caja={{ ...CAJA, y: CAJA.y + 520, h: 360, cy: CAJA.y + 700 }} max={plan.tipografia.escala.M} min={46} maxLineas={4} t0={0.6} colorCursiva={color} alinear="center" />}
    </>
  );
};

const TextoCinetico: React.FC<{ c: C }> = ({ c }) => {
  const { t, plan, p } = c;
  const words: any[] = p.palabras;
  const destacar: string[] = (p.datos.destacar ?? []).map((x: string) => x.toLowerCase());
  const ps = piezas(p.datos.texto);
  const { tam, lineas } = ajustar(ps.map((x) => ({ ...x, it: destacar.includes(x.w.toLowerCase().replace(/[^a-záéíóúñü0-9]/g, "")) })), plan.tipografia.sans, plan.tipografia.serif, CAJA.w, plan.tipografia.escala.L, 56, 5);
  let idx = 0;
  const hook = p.i === 0;
  return (
    <div style={{ position: "absolute", left: CAJA.x, width: CAJA.w, top: CAJA.cy - (lineas.length * tam * 1.1) / 2 }}>
      {lineas.map((l, li) => (
        <div key={li} style={{ lineHeight: 1.1 }}>
          {l.map((pw, wi) => {
            const j = idx++;
            const t0 = hook ? (words[j]?.t0 ?? j * 0.3) - 0.4 : (words[j]?.t0 ?? j * 0.3) - 0.1;
            const k = clamp(tramo(t, t0, 0.35, "back-suave"));
            return <span key={wi} style={{ display: "inline-block", marginRight: tam * 0.24, fontFamily: pw.it ? plan.tipografia.serif : plan.tipografia.sans, fontStyle: pw.it ? "italic" : "normal", fontSize: pw.it ? tam * 1.1 : tam, color: pw.it ? plan.paleta.acento2 : TEXTO.alto, opacity: hook && j < 2 ? Math.max(0.6, k) : 0.15 + 0.85 * k, transform: `translateY(${(1 - k) * 40}px)`, letterSpacing: pw.it ? 0 : -tam * 0.02 }}>{pw.w}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

const Remate: React.FC<{ c: C }> = ({ c }) => {
  const { plan, p } = c;
  return (
    <>
      {/* Bucle: el signo de la pregunta del gancho vuelve y crece durante todo el remate */}
      <div style={{ position: "absolute", right: 30, top: CAJA.y + 200, fontFamily: plan.tipografia.serif, fontStyle: "italic", fontSize: 820, lineHeight: 1, color: hexA(plan.paleta.acento2, 0.05 + 0.13 * c.u), transform: `rotate(${mezclar(-8, 6, c.u)}deg) scale(${0.7 + 0.35 * c.u})`, transformOrigin: "70% 60%" }}>?</div>
      <TextoGrande c={c} texto={p.datos.texto} cursiva={p.datos.cursiva} caja={{ ...CAJA, h: 620, cy: CAJA.y + 360 }} max={plan.tipografia.escala.M * 1.15} min={52} maxLineas={4} t0={0.1} />
      {p.datos.cta && <Apoyo c={c} texto={p.datos.cta} y={CAJA.y + 760} t0={0.9} tam={42} color={plan.paleta.acento} />}
      <svg width={CAJA.w} height={20} style={{ position: "absolute", left: CAJA.x, top: CAJA.y + 830, overflow: "visible" }}><Trazo d={`M4 10 H${CAJA.w * 0.6}`} k={clamp((c.t - 0.9) / Math.max(0.5, c.dur - 1.1))} color={plan.paleta.acento2} ancho={6} /></svg>
    </>
  );
};

// ── Tema ilustrado (protagonista del formato): la escena viene del archivo del video en src/dato/temas ──
const Sello: React.FC<{ c: C; v: "mito" | "verdad" | "depende" }> = ({ c, v }) => {
  const color = c.plan.veredictoColor ?? c.plan.paleta.acento2;
  const palabra = { mito: "MITO", verdad: "VERDAD", depende: "DEPENDE" }[v];
  const t0 = c.p.sello_t ?? 0.2;
  const k = ease("resorte", clamp((c.t - t0) / 0.5));
  return (
    <div style={{ position: "absolute", right: 1080 - SEGURA.x1 + 10, top: c.p.cta ? 470 : 345, transform: `rotate(${mezclar(-10, -5, c.u)}deg) scale(${mezclar(1.8, 1, k)})`, transformOrigin: "100% 0", opacity: clamp((c.t - t0) / 0.1), padding: "12px 30px", border: `7px solid ${color}`, borderRadius: 22, background: "rgba(5,7,11,0.55)", boxShadow: `0 0 40px ${hexA(color, 0.5)}` }}>
      <div style={{ fontFamily: c.plan.tipografia.sans, fontSize: 112, lineHeight: 1, color, letterSpacing: 2 }}>{palabra}</div>
    </div>
  );
};
const Tema: React.FC<{ c: C }> = ({ c }) => {
  const { p, plan } = c;
  const E = TEMAS[plan.temaModulo]?.[p.escena];
  return (
    <>
      {E ? <E c={c} /> : null}
      {p.titulo && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,11,0.85) 0%, rgba(5,7,11,0.55) 26%, transparent 36%)" }} />}
      {p.titulo && <div style={{ position: "absolute", inset: 0, opacity: clamp((c.dur - 0.2 - c.t) / 0.3) }}><TextoGrande c={c} texto={p.titulo} cursiva={p.cursiva} caja={{ x: CAJA.x, y: 340, w: CAJA.w, h: 250, cx: CAJA.cx, cy: 465 }} max={plan.tipografia.escala.M * 1.1} min={56} maxLineas={3} t0={p.i === 0 ? -1.6 : 0} /></div>}
      {p.sello && <Sello c={c} v={p.sello} />}
      {p.cta && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,11,0.8) 0%, rgba(5,7,11,0.4) 18%, transparent 26%)", opacity: clamp((c.t - Math.min(1.2, c.dur * 0.4)) / 0.5) }} />}
      {p.cta && (() => {
        // CTA de crecimiento en una píldora opaca: se lee sobre cualquier ilustración (rayos, brillos) sin taparla.
        const k = ease("bezier-noveka", clamp((c.t - Math.min(1.2, c.dur * 0.4)) / 0.45));
        return (
          <div style={{ position: "absolute", top: 350, left: 0, width: 1080, display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
            <div style={{ maxWidth: 900, whiteSpace: "nowrap", padding: "14px 28px", borderRadius: 999, background: "rgba(5,7,11,0.9)", border: `1px solid ${hexA(plan.paleta.acento, 0.55)}`, color: TEXTO.alto, fontFamily: plan.tipografia.sans, fontWeight: 700, fontSize: p.cta.length > 34 ? 32 : 36, lineHeight: 1.2, textAlign: "center", boxShadow: `0 0 28px ${hexA(plan.paleta.acento, 0.25)}` }}>{p.cta}</div>
          </div>
        );
      })()}
    </>
  );
};

const PIEZAS: Record<string, React.FC<{ c: C }>> = {
  tema: Tema, pregunta: Pregunta, "numero-grande": NumeroGrande, "lado-a-lado": LadoALado, "grafico-barras": GraficoBarras, "grafico-linea": GraficoLinea,
  pictograma: Pictograma, "mapa-simple": MapaSimple, "icono-dato": IconoDato, veredicto: Veredicto, "texto-cinetico": TextoCinetico, remate: Remate,
};

// ── Fondo: base Noveka con el color de la serie; "puntos" es propio de este formato ──
const Fondo: React.FC<{ c: C }> = ({ c }) => {
  const { p, plan, t, u } = c;
  if (p.fondo2d === "puntos") {
    const r = rng(p.semilla);
    return (
      <AbsoluteFill style={{ background: `radial-gradient(110% 70% at ${30 + r() * 40}% 30%, ${plan.paleta.fondo[1]} 0%, ${plan.paleta.fondo[0]} 72%)` }}>
        <AbsoluteFill style={{ backgroundImage: `radial-gradient(${hexA("#FFFFFF", 0.09)} 2px, transparent 2.5px)`, backgroundSize: "54px 54px", backgroundPosition: `${u * 30}px ${-t * 12}px`, maskImage: "radial-gradient(80% 60% at 50% 45%, #000 30%, transparent 80%)", WebkitMaskImage: "radial-gradient(80% 60% at 50% 45%, #000 30%, transparent 80%)" }} />
        <AbsoluteFill style={{ background: `radial-gradient(45% 30% at 70% 80%, ${hexA(plan.paleta.acento2, 0.22)}, transparent 70%)` }} />
      </AbsoluteFill>
    );
  }
  return <Fondo2D tipo={p.fondo2d === "brillo" ? "brillo" : p.fondo2d} paleta={plan.paleta} semilla={p.semilla} t={t} u={u} />;
};

const Plano: React.FC<{ c: C; entrada?: { tipo: string; k: number } }> = ({ c, entrada }) => {
  const V = PIEZAS[c.p.visual];
  let estilo: React.CSSProperties = {};
  let capa: React.ReactNode = null;
  if (entrada && entrada.k < 1) {
    const k = ease("bezier-noveka", entrada.k);
    if (entrada.tipo === "corte-movimiento") estilo = { transform: `translateX(${(1 - k) * 140}px)` };
    if (entrada.tipo === "match-color") capa = <AbsoluteFill style={{ background: c.plan.paleta.acento2, opacity: (1 - k) * 0.7, mixBlendMode: "screen" }} />;
  }
  // Escenas 3D: la cámara vive dentro de three.js (dolly, órbita, zoom macro); aquí no se agrega deriva 2D.
  if (c.p.e3d) return (
    <AbsoluteFill style={{ overflow: "hidden", background: c.plan.paleta.fondo[0], ...estilo }}>
      {V ? <V c={c} /> : null}
      {capa}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: c.plan.paleta.fondo[0] }}>
      <Fondo c={c} />
      {/* Luz de ambiente que cruza el plano una sola vez (de un lado al otro, sin volver) */}
      <AbsoluteFill style={{ background: `radial-gradient(38% 26% at ${mezclar(c.p.i % 2 ? 115 : -15, c.p.i % 2 ? -15 : 115, c.u)}% ${55 + (c.p.i % 3) * 8}%, ${hexA(c.plan.paleta.acento2, 0.3)}, transparent 72%)` }} />
      <AbsoluteFill style={{ ...camara2D(c.p.anim, c.u), ...estilo }}>
        {/* deriva lineal de todo el plano: siempre hay movimiento, en una sola dirección (sin bucles) */}
        <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * c.u})`, transformOrigin: `${CAJA.cx}px ${CAJA.cy}px` }}>{V ? <V c={c} /> : null}</AbsoluteFill>
      </AbsoluteFill>
      {capa}
      <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 58%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

const Transicion: React.FC<{ tipo: string; k: number; A: React.ReactNode; B: React.ReactNode; color: string }> = ({ tipo, k, A, B, color }) => {
  const e = ease("cubic-inout", k);
  const capa = (n: React.ReactNode, st: React.CSSProperties) => <AbsoluteFill style={st}>{n}</AbsoluteFill>;
  switch (tipo) {
    case "mascara-circulo": return <>{capa(A, {})}{capa(B, { clipPath: `circle(${Math.hypot(W, H) * e}px at ${CAJA.cx}px ${CAJA.cy}px)` })}</>;
    case "zoom-a-traves": return k < 0.5 ? capa(A, { transform: `scale(${1 + ease("expo-out", k) * 3})`, transformOrigin: `${CAJA.cx}px ${CAJA.cy}px`, filter: `blur(${k * 24}px)` }) : capa(B, { transform: `scale(${1.25 - 0.25 * e})`, transformOrigin: `${CAJA.cx}px ${CAJA.cy}px`, filter: `blur(${(1 - k) * 24}px)` });
    case "barrido-luz": { const x = -0.4 + e * 1.8; return <>{capa(k < 0.5 ? A : B, {})}<AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${x * 100 - 22}%, ${hexA(color, 0.5)} ${x * 100 - 6}%, rgba(255,255,255,0.85) ${x * 100}%, ${hexA(color, 0.5)} ${x * 100 + 6}%, transparent ${x * 100 + 22}%)`, mixBlendMode: "screen" }} /></>; }
    case "whip-pan": case "whip-tilt": {
      const vert = tipo === "whip-tilt"; const d = ease("quint-inout", k); const L = vert ? H : W; const blur = Math.sin(k * Math.PI) * 30;
      const mv = (q: number) => (vert ? `translateY(${q}px)` : `translateX(${q}px)`);
      return <>{capa(A, { transform: mv(-d * L), filter: `blur(${blur}px)` })}{capa(B, { transform: mv((1 - d) * L), filter: `blur(${blur}px)` })}</>;
    }
    // Pasar a través sin desenfoque: A crece hacia la cámara y se desvanece; B llega desde un poco más lejos.
    case "atraves": return <>{capa(B, { transform: `scale(${1.1 - 0.1 * e})`, transformOrigin: `${CAJA.cx}px ${CAJA.cy}px`, opacity: clamp(k * 1.6) })}{capa(A, { transform: `scale(${1 + 0.5 * ease("expo-out", k)})`, transformOrigin: `${CAJA.cx}px ${CAJA.cy}px`, opacity: 1 - clamp(k * 1.9) })}</>;
    case "fundido": return <>{capa(A, {})}{capa(B, { opacity: e })}</>;
    case "enfoque": return k < 0.5 ? capa(A, { filter: `blur(${k * 2 * 26}px)` }) : capa(B, { filter: `blur(${(1 - k) * 2 * 26}px)` });
    case "cinta": { const pos = -0.3 + e * 1.6; return <>{capa(A, {})}{capa(B, { clipPath: `polygon(0 0, ${pos * 100 + 20}% 0, ${pos * 100 - 20}% 100%, 0 100%)` })}<AbsoluteFill style={{ clipPath: `polygon(${pos * 100 + 20}% 0, ${pos * 100 + 26}% 0, ${pos * 100 - 14}% 100%, ${pos * 100 - 20}% 100%)`, background: color, boxShadow: `0 0 40px ${color}` }} /></>; }
    case "empuje": { const d = ease("quint-inout", k); return <>{capa(A, { transform: `translateX(${-d * W * 0.35}px) scale(${1 - d * 0.08})`, filter: `brightness(${1 - d * 0.5})` })}{capa(B, { transform: `translateX(${(1 - d) * W}px)`, boxShadow: "-40px 0 80px rgba(0,0,0,0.6)" })}</>; }
    case "empuje-vertical": { const d = ease("quint-inout", k); return <>{capa(A, { transform: `translateY(${-d * H * 0.3}px) scale(${1 - d * 0.08})`, filter: `brightness(${1 - d * 0.5})` })}{capa(B, { transform: `translateY(${(1 - d) * H}px)`, boxShadow: "0 -40px 80px rgba(0,0,0,0.6)" })}</>; }
    default: return capa(B, {});
  }
};

const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");
// ── Subtítulos palabra por palabra (banda fija en zona segura) ──
const Subtitulos: React.FC<{ plan: any; t: number }> = ({ plan, t }) => {
  const p = plan.planos.find((q: any) => t >= q.ini && t < q.fin) ?? plan.planos.at(-1);
  if (SIN_SUBS.has(p.visual) || p.subs === false) return null;
  const ws = plan.words.slice(p.w0, p.w1 + 1);
  const paginas: any[][] = []; let cur: any[] = [], n = 0;
  ws.forEach((w: any) => { if (n + w.w.length > 26 && cur.length) { paginas.push(cur); cur = []; n = 0; } cur.push(w); n += w.w.length + 1; });
  if (cur.length) paginas.push(cur);
  // Ninguna página termina en una palabra de enlace ("la", "a los", "sin"): esa palabra pasa a la página siguiente.
  const ENLACE = new Set(["el", "la", "los", "las", "un", "una", "de", "del", "a", "al", "en", "y", "o", "que", "se", "su", "sus", "sin", "con", "por", "para", "no", "ni", "lo", "le", "es", "muy", "tan", "sobre", "casi", "como", "más", "mas"]);
  for (let i = 0; i < paginas.length - 1; i++) {
    let mov = 0;
    while (paginas[i].length > 1 && mov < 2 && ENLACE.has(norm(paginas[i][paginas[i].length - 1].w))) { paginas[i + 1].unshift(paginas[i].pop()); mov++; }
  }
  // La primera página de cada plano entra con el corte (sin huecos sin texto); las demás, justo antes de su primera palabra.
  const entra = (i: number) => i === 0 ? Math.min(paginas[0][0].start - 0.08, Math.max(p.ini ?? 0, paginas[0][0].start - 0.6)) : paginas[i][0].start - 0.08;
  const iPg = paginas.findIndex((g, i) => t >= entra(i) && (i === paginas.length - 1 || t < entra(i + 1)));
  const pg = iPg >= 0 ? paginas[iPg] : undefined;
  if (!pg) return null;
  const kIn = tramo(t, entra(iPg), 0.2);
  // Cada página lleva un ancla: la del plano si está en la página; si no, la palabra con más contenido (la más larga, sin artículos ni nexos).
  const VACIAS = new Set(["porque", "cuando", "aunque", "tiene", "tienen", "hacia", "desde", "entre", "sobre", "donde", "también", "pero", "para", "como", "esta", "este", "todos", "todo", "casi"]);
  const anclaPg = pg.some((w: any) => p.ancla && norm(w.w) === norm(p.ancla)) ? norm(p.ancla) : [...pg].map((w: any) => norm(w.w)).filter((x) => x.length >= 4 && !VACIAS.has(x)).sort((a, b) => b.length - a.length)[0];
  return (
    <div style={{ position: "absolute", left: SUBS.x0, width: SUBS.x1 - SUBS.x0, top: SUBS.y0, height: SUBS.y1 - SUBS.y0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", padding: "14px 26px", borderRadius: 26, background: "rgba(5,7,11,0.45)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.1)", transform: `translateY(${(1 - kIn) * 12}px)` }}>
        {pg.map((w, i) => {
          const activo = t >= w.start - 0.03 && t < (pg[i + 1]?.start ?? w.end + 0.25);
          const dicho = t >= w.start - 0.03;
          // Solo la palabra ancla del plano lleva acento y subrayado; la que suena se marca con brillo blanco (sin subrayado, para no confundirla con el ancla).
          const ancla = !!anclaPg && norm(w.w) === anclaPg;
          return <span key={i} style={{ display: "inline-block", margin: "0 9px", fontFamily: UI, fontWeight: 800, fontSize: ancla ? 58 : 52, lineHeight: 1.25, color: ancla ? plan.paleta.acento2 : activo ? "#FFFFFF" : dicho ? TEXTO.alto : "rgba(248,250,252,0.62)", textShadow: activo ? "0 0 16px rgba(255,255,255,0.45), 0 3px 14px rgba(0,0,0,0.6)" : "0 3px 14px rgba(0,0,0,0.6)", borderBottom: ancla && dicho ? `4px solid ${hexA(plan.paleta.acento2, 0.9)}` : "4px solid transparent" }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

// ── Marca y serie (discretos, dentro de la zona segura) y rótulo de fuente ──
const Cabecera: React.FC<{ plan: any; t: number }> = ({ plan, t }) => {
  const k = clamp(0.5 + t / 0.6);
  return (
    <>
    {/* Velo suave detrás de la cabecera: la luz de la escena no se come el logo ni el chip de la serie. */}
    {(getInputProps() as any)?.qaEtiquetas !== "punto" && <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 520, background: "linear-gradient(180deg, rgba(5,7,11,0.78) 0%, rgba(5,7,11,0.5) 55%, rgba(5,7,11,0) 100%)", pointerEvents: "none" }} />}
    <div style={{ position: "absolute", left: SEGURA.x0, top: 262, display: "flex", alignItems: "center", gap: 18, opacity: k }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: UI, fontWeight: 800, fontSize: 30, color: hexA("#F8FAFC", 0.82), letterSpacing: -0.3, padding: "8px 18px 8px 14px", borderRadius: 40, background: "rgba(11,15,23,0.82)", border: "1px solid rgba(255,255,255,0.12)", backdropFilter: "blur(20px)" }}>
        <div style={{ width: 14, height: 14, borderRadius: 14, background: "#3B82F6", boxShadow: "0 0 12px #3B82F6" }} />noveka
      </div>
      <div style={{ padding: "8px 18px", borderRadius: 40, border: `1px solid ${hexA(plan.paleta.acento2, 0.5)}`, background: "rgba(11,15,23,0.82)", backdropFilter: "blur(20px)", fontFamily: UI, fontWeight: 700, fontSize: 26, color: plan.paleta.acento2 }}>
        {plan.nombreSerie}{plan.subtema && plan.serie === "dato_del_dia" ? ` · ${plan.subtema.replace("_", " ")}` : ""}
      </div>
    </div>
    </>
  );
};
const RotuloFuente: React.FC<{ plan: any; t: number }> = ({ plan, t }) => {
  const p = plan.planos.find((q: any) => t >= q.ini && t < q.fin) ?? plan.planos.at(-1);
  if (!plan.fuente || !["revelacion", "remate"].includes(p.rol)) return null;
  const k = tramo(t - p.ini, 0.3, 0.4);
  return <div style={{ position: "absolute", left: SEGURA.x0, width: SEGURA.x1 - SEGURA.x0, top: SUBS.y0 - 104, opacity: k }}><span style={{ display: "inline-block", padding: "6px 14px", borderRadius: 20, background: "rgba(5,7,11,0.6)", border: "1px solid rgba(248,250,252,0.12)", fontFamily: UI, fontWeight: 600, fontSize: 26, color: TEXTO.medio }}>{plan.fuente}</span></div>;
};

export const DatoCurioso: React.FC<{ plan: any; audio?: string }> = ({ plan, audio }) => {
  const frame = useCurrentFrame();
  const [listo, setListo] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(FUENTES.map(([fam, url, d]) => new FontFace(fam, `url(${url})`, d).load().then((f) => (document.fonts as any).add(f)))).then(() => setListo(true)).catch(() => setListo(true));
  }, []);
  useEffect(() => { if (listo) continueRender(h); }, [listo, h]);
  if (!listo) return null;
  const t = frame / plan.fps;
  const planos = plan.planos;
  let i = planos.findIndex((p: any) => t >= p.ini && t < p.fin);
  if (i < 0) i = planos.length - 1;
  const cDe = (p: any): C => { const tt = t - p.ini; return { t: tt, u: clamp(tt / p.dur), dur: p.dur, p, plan, ini: p.ini }; };
  const p = planos[i];
  const td = (p.transDur ?? 0) / plan.fps;
  const enTrans = i > 0 && td > 0 && t - p.ini < td;
  const kEntrada = i > 0 && (p.transDur ?? 0) === 0 ? clamp((t - p.ini) / 0.4) : 1;
  const actual = <Plano c={cDe(p)} entrada={kEntrada < 1 ? { tipo: p.transicion, k: kEntrada } : undefined} />;
  const fx = (seg: number, archivo: string, vol: number, key: string) => <Sequence key={key} from={Math.max(0, Math.round(seg * plan.fps))} durationInFrames={45}><Audio src={staticFile(`sfx/${archivo}`)} volume={vol} /></Sequence>;
  const sfxTrans: Record<string, string> = { "whip-pan": "whoosh.wav", "whip-tilt": "whoosh2.wav", "zoom-a-traves": "whoosh.wav", cinta: "whoosh2.wav", "barrido-luz": "riser.wav", "corte-seco": "tick.wav", "empuje": "whoosh2.wav", "empuje-vertical": "whoosh.wav", "mascara-circulo": "whoosh2.wav" };
  const rev = planos.find((q: any) => q.rol === "revelacion");
  return (
    <AbsoluteFill style={{ background: plan.paleta.fondo[0] }}>
      {enTrans ? <Transicion tipo={p.transicion} k={(t - p.ini) / td} A={<Plano c={cDe(planos[i - 1])} />} B={actual} color={plan.paleta.acento2} /> : actual}
      <Subtitulos plan={plan} t={t} />
      <RotuloFuente plan={plan} t={t} />
      <Cabecera plan={plan} t={t} />
      {(getInputProps() as any)?.qaEtiquetas === "punto" && <svg width={1080} height={40} style={{ position: "absolute", left: 0, top: 0 }}>{Object.values((getInputProps() as any).qaCodigos ?? {}).map((v: any, i: number) => <rect key={i} x={10 + i * 24} y={8} width={16} height={16} fill={`rgb(255,0,${v})`} shapeRendering="crispEdges" />)}</svg>}
      {audio && <Audio src={staticFile(audio)} />}
      {fx(0, "tick.wav", 0.3, "inicio")}
      {planos.slice(1).map((q: any) => (sfxTrans[q.transicion] ? fx(q.ini - 0.1, sfxTrans[q.transicion], 0.4, `t${q.i}`) : null))}
      {planos.filter((q: any) => q.visual === "numero-grande").map((q: any) => fx(q.ini + (q.i === 0 ? q.dur * 0.25 : q.dur * 0.5), "tick.wav", 0.45, `n${q.i}`))}
      {planos.filter((q: any) => q.visual === "veredicto").map((q: any) => fx(q.ini + 0.2, "impacto.wav", 0.55, `v${q.i}`))}
      {planos.filter((q: any) => q.sello).map((q: any) => fx(q.ini + (q.sello_t ?? 0.2), "impacto.wav", 0.5, `s${q.i}`))}
      {rev && rev.ini > 1.2 && fx(rev.ini - 1.0, "riser.wav", 0.25, "riser")}
    </AbsoluteFill>
  );
};
