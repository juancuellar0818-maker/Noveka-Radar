// Anuncio Pro (motion graphics): planos del storyboard con transiciones de editor, titulares
// compuestos con el sujeto, subtítulos palabra por palabra y CTA. Un plano = un visual 2D, 3D o mixto.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame } from "remotion";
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
import { clamp, LAYOUTS, norm, SEGURA, SUBS, W, H } from "./diseno.js";
import { camara2D, Ctx, ease, Fondo2D, hexA, rect, suave, TEXTO, tramo } from "./ui";
import { BurbujasChat, ListaPrecios, VISUALES_2D } from "./visuales2d";
import { VISUALES_EXTRA } from "./visuales2d-extra";
import { Escena3D } from "./Escena3D";

const FUENTES: [string, string, FontFaceDescriptors][] = [
  ["Archivo Black", archivoBlack, {}], ["Sora", sora, {}], ["Space Grotesk", spaceGrotesk, {}], ["Inter Tight Black", interBlack, {}],
  ["Inter Tight", inter500, { weight: "500" }], ["Inter Tight", inter600, { weight: "600" }], ["Inter Tight", inter700, { weight: "700" }], ["Inter Tight", inter800, { weight: "800" }],
  ["Instrument Serif", instrument, { style: "italic" }], ["Playfair Display", playfair, { style: "italic" }], ["DM Serif Display", dmSerif, { style: "italic" }],
];

export type AnuncioProProps = { plan: any; audio?: string; musica?: string; sfx?: boolean };

// ── Plano ──
const Plano: React.FC<{ ctx: Ctx; entrada?: { tipo: string; k: number; prev?: any } }> = ({ ctx, entrada }) => {
  const { p, paleta } = ctx;
  const lay = LAYOUTS[p.layout as keyof typeof LAYOUTS];
  const libre = p.tecnica === "2d" && !p.titular && p.rol !== "cta";
  const caja = rect(libre ? { x0: SEGURA.x0 + 10, y0: SEGURA.y0 + 40, x1: SEGURA.x1 - 10, y1: SUBS.y0 - 30 } : lay.sujeto);
  const otro = rect(lay.titular);
  let contenido: React.ReactNode;
  if (p.tecnica === "2d") {
    const V = VISUALES_2D[p.visual] ?? VISUALES_EXTRA[p.visual];
    contenido = (
      <AbsoluteFill>
        <Fondo2D tipo={p.fondo2d} paleta={paleta} semilla={p.semilla} t={ctx.t} u={ctx.u} />
        <AbsoluteFill style={camara2D(p.anim, ctx.u)}>{V ? <V ctx={ctx} caja={caja} /> : null}</AbsoluteFill>
      </AbsoluteFill>
    );
  } else {
    contenido = (
      <AbsoluteFill>
        <Escena3D ctx={ctx} caja={caja} />
        {p.visual === "etiqueta-verifica" && <ListaPrecios ctx={ctx} caja={otro} />}
        {p.visual === "chat-vidrio" && <BurbujasChat ctx={ctx} caja={otro} />}
      </AbsoluteFill>
    );
  }
  // Entradas de corte (sin duración propia): match de forma/color y corte en el movimiento.
  let estilo: React.CSSProperties = {};
  let capa: React.ReactNode = null;
  if (entrada && entrada.k < 1) {
    const k = ease("bezier-noveka", entrada.k);
    if (entrada.tipo === "corte-movimiento") estilo = { transform: `translateX(${(1 - k) * 140}px)` };
    if (entrada.tipo === "match-forma" && entrada.prev) {
      const a = rect(LAYOUTS[entrada.prev.layout as keyof typeof LAYOUTS].sujeto);
      const sx = a.w / caja.w, sy = a.h / caja.h, s = Math.max(0.4, Math.min(2.5, (sx + sy) / 2));
      const dx = a.cx - caja.cx, dy = a.cy - caja.cy;
      estilo = { transform: `translate(${dx * (1 - k)}px, ${dy * (1 - k)}px) scale(${1 + (s - 1) * (1 - k)})`, transformOrigin: `${caja.cx}px ${caja.cy}px` };
    }
    if (entrada.tipo === "match-color" && entrada.prev) {
      const a = rect(LAYOUTS[entrada.prev.layout as keyof typeof LAYOUTS].sujeto);
      const x = a.x + (caja.x - a.x) * k, y = a.y + (caja.y - a.y) * k, w = a.w + (caja.w - a.w) * k, h = a.h + (caja.h - a.h) * k;
      capa = <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 40, background: paleta.acento, opacity: 1 - k, mixBlendMode: "screen" }} />;
    }
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: paleta.fondo[0] }}>
      <AbsoluteFill style={estilo}>{contenido}</AbsoluteFill>
      {capa}
      {p.titular && <Titular ctx={ctx} caja={otro} alinear={lay.alinear} />}
      {p.rol === "cta" && <Cta ctx={ctx} caja={otro} />}
      {/* Grano fino y viñeta también en 2D (el 3D ya los trae del compositor) */}
      {p.tecnica === "2d" && <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />}
    </AbsoluteFill>
  );
};

// ── Titulares: sans display pesada + serif cursiva, escala fija de 3 tamaños ──
function medir(texto: string, fuente: string) {
  const c = (medir as any).c ?? ((medir as any).c = document.createElement("canvas").getContext("2d"));
  c.font = fuente; return c.measureText(texto).width;
}
const Titular: React.FC<{ ctx: Ctx; caja: ReturnType<typeof rect>; alinear: string }> = ({ ctx, caja, alinear }) => {
  const { p, t, tip, paleta } = ctx;
  const texto: string = p.titular.texto, cursiva: string = p.titular.cursiva ?? "";
  const tam = texto.length <= 12 ? tip.escala.L : tip.escala.M;
  // Separa en piezas (sans / serif cursiva) y en líneas que caben en la caja.
  const i0 = cursiva ? texto.indexOf(cursiva) : -1;
  const piezas = i0 >= 0 ? [{ s: texto.slice(0, i0), it: false }, { s: cursiva, it: true }, { s: texto.slice(i0 + cursiva.length), it: false }] : [{ s: texto, it: false }];
  const palabras: { w: string; it: boolean; pegado?: string }[] = [];
  piezas.forEach((pz) => pz.s.split(/(\s+)/).filter((x) => x.trim()).forEach((w) => {
    // "?" o "…" sueltos se pegan a la palabra anterior (sin espacio).
    if (/^[?!.,:;…]+$/.test(w) && palabras.length) palabras[palabras.length - 1].pegado = (palabras[palabras.length - 1].pegado ?? "") + w;
    else palabras.push({ w, it: pz.it });
  }));
  const fuente = (it: boolean) => (it ? `italic ${tam * 1.12}px "${tip.serif}"` : `${tam}px "${tip.sans}"`);
  const lineas: { w: string; it: boolean; pegado?: string }[][] = [[]];
  let ancho = 0;
  palabras.forEach((pw) => {
    const a = medir(pw.w + (pw.pegado ?? "") + " ", fuente(pw.it));
    if (ancho + a > caja.w && lineas.at(-1)!.length) { lineas.push([]); ancho = 0; }
    lineas.at(-1)!.push(pw); ancho += a;
  });
  const alto = lineas.length * tam * 1.08;
  const top = caja.cy - alto / 2;
  const t0 = 0.12, e = p.entradaTexto;
  const k = tramo(t, t0, 0.7);
  return (
    <div style={{ position: "absolute", left: caja.x, top, width: caja.w, textAlign: alinear as any }}>
      {lineas.map((l, li) => {
        const kl = tramo(t, t0 + li * 0.09, 0.65);
        let estiloLinea: React.CSSProperties = {};
        if (e === "mascara") estiloLinea = { transform: `translateY(${(1 - kl) * 110}%)` };
        if (e === "desenfoque") estiloLinea = { filter: `blur(${(1 - kl) * 18}px)`, opacity: kl, transform: `scale(${1.06 - 0.06 * kl})` };
        if (e === "tracking") estiloLinea = { letterSpacing: `${(1 - kl) * 0.35}em`, opacity: clamp(kl * 1.4) };
        if (e === "escala") estiloLinea = { transform: `scale(${1.18 - 0.18 * ease("back-suave", kl)})`, opacity: clamp(kl * 2) };
        if (e === "barrido-luz") estiloLinea = { WebkitMaskImage: `linear-gradient(90deg, #000 ${kl * 120 - 20}%, transparent ${kl * 120}%)`, maskImage: `linear-gradient(90deg, #000 ${kl * 120 - 20}%, transparent ${kl * 120}%)` };
        return (
          <div key={li} style={{ overflow: e === "mascara" ? "hidden" : "visible", lineHeight: 1.08, paddingBottom: e === "mascara" ? tam * 0.06 : 0 }}>
            <div style={{ display: "inline-block", ...estiloLinea }}>
              {l.map((pw, wi) => {
                const kw = e === "subida" ? tramo(t, t0 + (li * 4 + wi) * 0.07, 0.55, "back-suave") : 1;
                return (
                  <span key={wi} style={{
                    display: "inline-block", marginRight: tam * 0.24,
                    fontFamily: pw.it ? tip.serif : tip.sans, fontStyle: pw.it ? "italic" : "normal", fontSize: pw.it ? tam * 1.12 : tam,
                    color: pw.it ? paleta.acento : TEXTO.alto, letterSpacing: pw.it ? 0 : -tam * 0.02,
                    textShadow: `0 ${tam * 0.06}px ${tam * 0.3}px rgba(0,0,0,0.55)`,
                    transform: e === "subida" ? `translateY(${(1 - kw) * 60}px)` : undefined, opacity: e === "subida" ? clamp(kw * 1.5) : 1,
                  }}>{pw.w}{pw.pegado && <span style={{ fontFamily: tip.sans, fontStyle: "normal", fontSize: tam, color: TEXTO.alto }}>{pw.pegado}</span>}</span>
                );
              })}
            </div>
          </div>
        );
      })}
      {e === "barrido-luz" && (
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${k * 140 - 40}%, rgba(255,255,255,0.35) ${k * 140 - 25}%, transparent ${k * 140 - 10}%)`, mixBlendMode: "overlay", pointerEvents: "none" }} />
      )}
    </div>
  );
};

// ── CTA ──
const Cta: React.FC<{ ctx: Ctx; caja: ReturnType<typeof rect> }> = ({ ctx, caja }) => {
  const { p, t, tip, paleta } = ctx;
  const plan = (ctx as any).plan;
  const palabra = plan.cta.palabra, sub = plan.cta.sub;
  const k1 = tramo(t, 0.1, 0.5), k2 = tramo(t, 0.3, 0.7, "back-suave"), k3 = tramo(t, 0.75, 0.6);
  const barrido = tramo(t, 0.9, 0.9, "cubic-inout");
  const tam = tip.escala.L * 1.15;
  return (
    <div style={{ position: "absolute", left: caja.x, top: caja.y, width: caja.w, height: caja.h, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start" }}>
      <div style={{ fontFamily: tip.sans, fontSize: tip.escala.S, color: TEXTO.medio, opacity: k1, transform: `translateY(${(1 - k1) * 20}px)` }}>{plan.cta.antes ?? "Comenta"}</div>
      <div style={{ position: "relative", fontFamily: tip.sans, fontSize: tam, color: TEXTO.alto, lineHeight: 1, letterSpacing: -tam * 0.02, transform: `scale(${0.9 + 0.1 * k2})`, transformOrigin: "0 50%", opacity: clamp(k2 * 2), textShadow: `0 10px 40px rgba(0,0,0,0.5)`,
        WebkitMaskImage: `linear-gradient(90deg, #000 ${k2 * 130 - 30}%, transparent ${k2 * 130}%)` }}>
        {palabra}
        <span style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${barrido * 140 - 40}%, ${hexA(paleta.acento, 0.9)} ${barrido * 140 - 25}%, transparent ${barrido * 140 - 10}%)`, WebkitBackgroundClip: "text", color: "transparent" }}>{palabra}</span>
      </div>
      <svg width={caja.w} height={20} style={{ overflow: "visible", marginTop: 8 }}><path d={`M 4 10 L ${Math.min(caja.w, palabra.length * tam * 0.62)} 10`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k3} stroke={paleta.acento} strokeWidth={6} strokeLinecap="round" /></svg>
      <div style={{ fontFamily: tip.serif, fontStyle: "italic", fontSize: tip.escala.M * 0.8, color: paleta.acento, opacity: k3, marginTop: 10 }}>{sub}</div>
      {void p}
    </div>
  );
};

// ── Subtítulos palabra por palabra (capa aparte, banda fija en zona segura) ──
function paginas(plan: any) {
  const out: any[][] = [];
  for (const p of plan.planos) {
    const ws = plan.words.slice(p.w0, p.w1 + 1);
    const total = ws.reduce((n: number, w: any) => n + w.w.length + 1, 0);
    const partes = Math.max(1, Math.ceil(total / 24));
    const meta = total / partes;
    let cur: any[] = [], n = 0;
    ws.forEach((w: any, i: number) => {
      cur.push(w); n += w.w.length + 1;
      const resto = ws.length - i - 1;
      if (resto > 0 && (n >= meta - 2 || (/[,.?!:]$/.test(w.w) && n >= meta * 0.6)) && out.length + 1 < 1e9) { out.push(cur); cur = []; n = 0; }
    });
    if (cur.length) out.push(cur);
  }
  return out;
}
const Subtitulos: React.FC<{ plan: any; t: number }> = ({ plan, t }) => {
  const pags: any[][] = (plan as any)._pags ?? ((plan as any)._pags = paginas(plan));
  const iPag = pags.findIndex((pg, i) => t >= pg[0].start - 0.08 && (i === pags.length - 1 || t < pags[i + 1][0].start - 0.08));
  if (iPag < 0) return null;
  const pg = pags[iPag];
  const kIn = tramo(t, pg[0].start - 0.08, 0.22);
  const acento = plan.paleta.acento;
  return (
    <div style={{ position: "absolute", left: SUBS.x0, width: SUBS.x1 - SUBS.x0, top: SUBS.y0, height: SUBS.y1 - SUBS.y0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", padding: "14px 26px", borderRadius: 26, background: "rgba(5,7,11,0.42)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.1)", opacity: kIn, transform: `translateY(${(1 - kIn) * 14}px)` }}>
        {pg.map((w, i) => {
          const activo = t >= w.start - 0.03 && t < (pg[i + 1]?.start ?? w.end + 0.25);
          const dicho = t >= w.start - 0.03;
          const kw = tramo(t, w.start - 0.03, 0.14);
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 9px", fontFamily: "Inter Tight", fontWeight: 800, fontSize: 54, lineHeight: 1.25,
              color: activo ? acento : dicho ? TEXTO.alto : "rgba(248,250,252,0.42)", transform: `scale(${activo ? 1 + 0.06 * kw : 1})`, textShadow: "0 3px 14px rgba(0,0,0,0.6)" }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

// ── Transiciones con duración (las de corte se resuelven como "entrada" del plano nuevo) ──
const Transicion: React.FC<{ tipo: string; k: number; A: React.ReactNode; B: React.ReactNode; pa: any; pb: any; acento: string }> = ({ tipo, k, A, B, pa, pb, acento }) => {
  const e = ease("cubic-inout", k);
  const ca = rect(LAYOUTS[pa.layout as keyof typeof LAYOUTS].sujeto), cb = rect(LAYOUTS[pb.layout as keyof typeof LAYOUTS].sujeto);
  const capa = (n: React.ReactNode, st: React.CSSProperties) => <AbsoluteFill style={st}>{n}</AbsoluteFill>;
  switch (tipo) {
    case "mascara-circulo": {
      const R = Math.hypot(W, H) * e;
      return <>{capa(A, {})}{capa(B, { clipPath: `circle(${R}px at ${ca.cx}px ${ca.cy}px)` })}</>;
    }
    case "mascara-forma": {
      // Crece desde la forma del sujeto (rectángulo redondeado) del plano nuevo.
      const sx = cb.w * (0.15 + e * 3), sy = cb.h * (0.15 + e * 3);
      return <>{capa(A, { transform: `scale(${1 + e * 0.08})` })}{capa(B, { clipPath: `inset(${Math.max(0, cb.cy - sy / 2)}px ${Math.max(0, W - cb.cx - sx / 2)}px ${Math.max(0, H - cb.cy - sy / 2)}px ${Math.max(0, cb.cx - sx / 2)}px round ${80 * (1 - e) + 10}px)` })}</>;
    }
    case "zoom-a-traves": {
      const sA = 1 + ease("expo-out", k) * 3.5, sB = 1.25 - 0.25 * e;
      return k < 0.5
        ? capa(A, { transform: `scale(${sA})`, transformOrigin: `${ca.cx}px ${ca.cy}px`, filter: `blur(${k * 24}px)` })
        : capa(B, { transform: `scale(${sB})`, transformOrigin: `${cb.cx}px ${cb.cy}px`, filter: `blur(${(1 - k) * 24}px)` });
    }
    case "barrido-luz": {
      const x = -0.4 + e * 1.8;
      return (
        <>
          {capa(k < 0.5 ? A : B, {})}
          <AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${x * 100 - 25}%, ${hexA("#FFFFFF", 0.0)} ${x * 100 - 18}%, ${hexA(acento, 0.55)} ${x * 100 - 6}%, rgba(255,255,255,0.85) ${x * 100}%, ${hexA(acento, 0.55)} ${x * 100 + 6}%, transparent ${x * 100 + 18}%)`, mixBlendMode: "screen" }} />
        </>
      );
    }
    case "whip-pan":
    case "whip-tilt": {
      const vert = tipo === "whip-tilt";
      const d = ease("quint-inout", k);
      const desp = (q: number) => (vert ? `translateY(${q}px)` : `translateX(${q}px)`);
      const blur = Math.sin(k * Math.PI) * 40;
      const L = vert ? H : W;
      return (
        <>
          <svg width={0} height={0} style={{ position: "absolute" }}><filter id={`mb-${tipo}`}><feGaussianBlur stdDeviation={vert ? `0 ${blur}` : `${blur} 0`} /></filter></svg>
          {capa(A, { transform: desp(-d * L), filter: `url(#mb-${tipo})` })}
          {capa(B, { transform: desp((1 - d) * L), filter: `url(#mb-${tipo})` })}
        </>
      );
    }
    case "cinta": {
      // Una cinta del color de acento cruza en diagonal y deja el plano nuevo detrás.
      const pos = -0.3 + e * 1.6;
      const borde = (q: number) => `polygon(0 0, ${q * 100 + 20}% 0, ${q * 100 - 20}% 100%, 0 100%)`;
      return (
        <>
          {capa(A, {})}
          {capa(B, { clipPath: borde(pos) })}
          <AbsoluteFill style={{ clipPath: `polygon(${pos * 100 + 20}% 0, ${pos * 100 + 26}% 0, ${pos * 100 - 14}% 100%, ${pos * 100 - 20}% 100%)`, background: `linear-gradient(180deg, ${acento}, ${hexA(acento, 0.6)})`, boxShadow: `0 0 40px ${acento}` }} />
        </>
      );
    }
    case "enfoque": {
      // Rack focus: A se desenfoca al máximo, corte, B enfoca (sin fundido de opacidad).
      return k < 0.5 ? capa(A, { filter: `blur(${k * 2 * 28}px)`, transform: `scale(${1 + k * 0.06})` }) : capa(B, { filter: `blur(${(1 - k) * 2 * 28}px)`, transform: `scale(${1.03 - (k - 0.5) * 0.06})` });
    }
    case "empuje-paralaje": {
      const d = ease("quint-inout", k);
      return <>{capa(A, { transform: `translateX(${-d * W * 0.35}px) scale(${1 - d * 0.08})`, filter: `brightness(${1 - d * 0.5})` })}{capa(B, { transform: `translateX(${(1 - d) * W}px)`, boxShadow: "-40px 0 80px rgba(0,0,0,0.6)" })}</>;
    }
    default:
      return capa(B, {});
  }
};

export const AnuncioPro: React.FC<AnuncioProProps> = ({ plan, audio, sfx = true }) => {
  const frame = useCurrentFrame();
  const [listo, setListo] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(FUENTES.map(([fam, url, d]) => new FontFace(fam, `url(${url})`, d).load().then((f) => (document.fonts as any).add(f))))
      .then(() => setListo(true)).catch(() => setListo(true));
  }, []);
  useEffect(() => { if (listo) continueRender(h); }, [listo, h]);
  if (!listo) return null;

  const t = frame / plan.fps;
  const planos = plan.planos;
  let i = planos.findIndex((p: any) => t >= p.ini && t < p.fin);
  if (i < 0) i = planos.length - 1;
  const ctxDe = (p: any): Ctx => { const tt = t - p.ini; return { t: tt, u: clamp(tt / p.dur), dur: p.dur, p, paleta: plan.paleta, tip: plan.tipografia, fps: plan.fps, plan } as any; };
  const p = planos[i];
  const td = (p.transDur ?? 0) / plan.fps;
  const enTrans = i > 0 && td > 0 && t - p.ini < td;
  const kEntrada = i > 0 && (p.transDur ?? 0) === 0 ? clamp((t - p.ini) / 0.4) : 1;
  const actual = <Plano ctx={ctxDe(p)} entrada={kEntrada < 1 ? { tipo: p.transicion, k: kEntrada, prev: planos[i - 1] } : undefined} />;
  return (
    <AbsoluteFill style={{ background: plan.paleta.fondo[0] }}>
      {enTrans ? <Transicion tipo={p.transicion} k={(t - p.ini) / td} A={<Plano ctx={ctxDe(planos[i - 1])} />} B={actual} pa={planos[i - 1]} pb={p} acento={plan.paleta.acento} /> : actual}
      <Subtitulos plan={plan} t={t} />
      {audio && <Audio src={staticFile(audio)} />}
      {sfx && planos.slice(1).map((q: any) => {
        const s = { "whip-pan": "whoosh.wav", "whip-tilt": "whoosh2.wav", "zoom-a-traves": "whoosh.wav", cinta: "whoosh2.wav", "barrido-luz": "riser.wav", "corte-seco": "tick.wav", "match-forma": "tick.wav" }[q.transicion as string];
        return s ? <Sequence key={q.i} from={Math.max(0, Math.round(q.ini * plan.fps) - 3)} durationInFrames={30}><Audio src={staticFile(`sfx/${s}`)} volume={0.35} /></Sequence> : null;
      })}
      {void suave}
    </AbsoluteFill>
  );
};
