// Montaje: tomas + subtítulos + acabado (viñeta, luz general y grano fino) + pruebas por cuadro.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, useCurrentFrame } from "remotion";
import "@fontsource-variable/archivo/wdth.css";
import { azar, brinca } from "./base";
import { TINTA } from "./mundo";
export type Toma = React.FC<{ f: number; d: number; a: Record<string, number>; F: number }>;
const Y_SUB = 1372; // línea fija, dentro de la zona segura (hasta 1536)
const Subtitulos: React.FC<{ f: number; grupos: any[] }> = ({ f, grupos }) => {
  const g = grupos.find((x) => f >= x.ini && f < x.fin); if (!g) return null;
  return <div data-qa="subtitulo" style={{ position: "absolute", left: 90, right: 90, top: Y_SUB - 60, height: 120, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, fontFamily: "Archivo Variable", fontStretch: "106%", fontWeight: 900, fontSize: 74, letterSpacing: -1 }}>
    {g.p.filter((p: any) => f >= p.f - 1).map((p: any, i: number) => { const k = brinca(f, p.f - 1), v = true; return <span key={i} data-qa="palabra" style={{ whiteSpace: "nowrap", opacity: v ? 1 : 0, transform: `translateY(${(1 - k) * 16}px) scale(${0.86 + 0.14 * k})`, color: p.clave ? "#FFD23F" : "#FFFFFF", WebkitTextStroke: `15px ${TINTA}`, paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(20,10,46,.55)" }}>{p.w}</span>; })}
  </div>;
};
const usarGrano = () => useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!, im = x.createImageData(256, 256), r = azar(99); for (let i = 0; i < 65536; i++) { const v = r() * 255; im.data.set([v, v, v, 255], i * 4); } x.putImageData(im, 0, 0); return c.toDataURL(); }, []);
export const Acabado: React.FC<{ f: number }> = ({ f }) => { const g = usarGrano(), k = Math.floor(f / 2); return <>
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 66% at 50% 46%, rgba(20,8,48,0) 58%, rgba(20,8,48,.42) 100%)" }} />
  <AbsoluteFill style={{ backgroundImage: `url(${g})`, backgroundPosition: `${(k * 97) % 256}px ${(k * 61) % 256}px`, mixBlendMode: "overlay", opacity: 0.09 }} /></>; };
const revisar = (f: number) => {
  console.error(`QA|${f}|latido|1`);
  document.querySelectorAll('[data-qa="palabra"]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && (r.left < 60 || r.right > 1020)) console.error(`QA|${f}|fuera-de-zona|${e.textContent} [${Math.round(r.left)},${Math.round(r.right)}]`); });
  const s = document.querySelector('[data-qa="subtitulo"]'); if (!s) return; const ps = [...document.querySelectorAll('[data-qa="palabra"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width); if (!ps.length) return;
  const x0 = Math.min(...ps.map((r) => r.left)), x1 = Math.max(...ps.map((r) => r.right)), y0 = 1325, y1 = 1415;
  document.querySelectorAll('[data-cara]').forEach((e) => { const r = e.getBoundingClientRect(), w = Math.min(x1, r.right) - Math.max(x0, r.left), h = Math.min(y1, r.bottom) - Math.max(y0, r.top); if (w > 20 && h > 12) console.error(`QA|${f}|tapa-cara|${(e as any).dataset.cara} [${Math.round(r.top)}-${Math.round(r.bottom)}]`); });
};
export const crear = (TOMAS: Record<string, Toma>, Fichas: React.FC<any>) => {
  const Historia: React.FC<{ plan: any; qa?: string }> = ({ plan, qa }) => {
    const f = useCurrentFrame(), [h] = useState(() => delayRender("fuentes"));
    useEffect(() => { document.fonts.load(`900 74px "Archivo Variable"`, "ÁÑ¿A").then(() => continueRender(h)); }, [h]);
    useLayoutEffect(() => { if (qa === "si") revisar(f); });
    if (!plan) return null; const e = plan.tomas.find((x: any) => f >= x.ini && f < x.fin) ?? plan.tomas.at(-1), S = TOMAS[e.id];
    return <AbsoluteFill style={{ background: "#120A2A", overflow: "hidden" }}>
      <S key={e.id} f={f - e.ini} d={e.dur} a={e.a} F={f} /><Acabado f={f} /><Subtitulos f={f} grupos={plan.grupos} />
      <div style={{ position: "absolute", top: 118, left: 0, right: 0, textAlign: "center", fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 25, color: "#fff", opacity: 0.62, textShadow: "0 2px 5px rgba(20,10,46,.9)" }}>Historia de ejemplo · personajes ficticios</div>
    </AbsoluteFill>;
  };
  const F2: React.FC<any> = (p) => { const [h] = useState(() => delayRender("fuentes")); useEffect(() => { document.fonts.load(`900 40px "Archivo Variable"`).then(() => continueRender(h)); }, [h]); return <Fichas {...p} />; };
  return () => <><Composition id="Historia" component={Historia as any} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={{} as any} calculateMetadata={({ props }: any) => ({ durationInFrames: props.plan?.cuadros ?? 30 })} /><Composition id="Fichas" component={F2} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ quien: "nidia" }} /></>;
};
