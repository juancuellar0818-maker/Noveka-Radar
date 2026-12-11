// Hoja del storyboard (imagen): una fila por plano con su cuadro, la frase y sus tiempos, qué se ve
// y por qué, técnica, composición, movimiento, transiciones y el resultado del chequeo de coherencia.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";
import inter600 from "@fontsource/inter-tight/files/inter-tight-latin-600-normal.woff";
import inter800 from "@fontsource/inter-tight/files/inter-tight-latin-800-normal.woff";

export const FILA = 300, CABECERA = 170, ANCHO = 2400;
const C = { fondo: "#05070B", panel: "#0B0F17", texto: "#F8FAFC", medio: "#94A3B8", acento: "#60A5FA", ok: "#4ADE80", mal: "#F87171" };

export const Storyboard: React.FC<{ titulo: string; filas: any[]; carpeta: string; resumen: string }> = ({ titulo, filas, carpeta, resumen }) => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all([new FontFace("SB", `url(${inter600})`, { weight: "600" }).load(), new FontFace("SB", `url(${inter800})`, { weight: "800" }).load()])
      .then((fs) => { fs.forEach((f) => (document.fonts as any).add(f)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const col = (w: number, children: React.ReactNode, st: React.CSSProperties = {}) => <div style={{ width: w, paddingRight: 24, fontSize: 24, lineHeight: 1.3, color: C.texto, ...st }}>{children}</div>;
  return (
    <AbsoluteFill style={{ background: C.fondo, fontFamily: "SB", fontWeight: 600, padding: 40 }}>
      <div style={{ fontSize: 46, fontWeight: 800, color: C.texto }}>{titulo}</div>
      <div style={{ fontSize: 24, color: C.medio, marginTop: 8 }}>{resumen}</div>
      <div style={{ display: "flex", marginTop: 30, fontSize: 20, color: C.medio, textTransform: "uppercase", letterSpacing: 2 }}>
        {[["#", 60], ["Cuadro", 190], ["Frase y tiempos", 430], ["Qué se ve y por qué", 620], ["Técnica · composición", 300], ["Movimiento", 250], ["Transición entra → sale", 300], ["Coherencia", 210]].map(([t, w]) => <div key={t as string} style={{ width: w as number }}>{t}</div>)}
      </div>
      {filas.map((f, i) => (
        <div key={i} style={{ display: "flex", alignItems: "flex-start", height: FILA - 16, marginTop: 16, padding: 16, borderRadius: 20, background: C.panel, border: "1px solid rgba(255,255,255,0.08)" }}>
          {col(60, i + 1, { fontSize: 40, fontWeight: 800, color: C.acento })}
          <div style={{ width: 190 }}><Img src={staticFile(`${carpeta}/plano-${i + 1}.jpg`)} style={{ width: 150, height: 267, objectFit: "cover", borderRadius: 12, border: "1px solid rgba(255,255,255,0.15)" }} /></div>
          {col(430, <><div style={{ fontWeight: 800, fontSize: 27 }}>“{f.frase}”</div><div style={{ color: C.medio, marginTop: 8 }}>{f.ini.toFixed(2)}–{f.fin.toFixed(2)} s ({f.dur.toFixed(1)} s)</div>{f.titular && <div style={{ color: C.acento, marginTop: 8 }}>Titular: {f.titular.texto}</div>}</>)}
          {col(620, <><div style={{ fontWeight: 800 }}>{f.visual}{f.sujeto ? ` · ${f.sujeto}` : ""}</div><div style={{ color: C.medio, marginTop: 6 }}>{f.porque}</div></>)}
          {col(300, <><div style={{ fontWeight: 800, color: f.tecnica === "2d" ? C.texto : C.acento }}>{f.tecnica.toUpperCase()}</div><div style={{ color: C.medio, marginTop: 6 }}>{f.layout}</div><div style={{ color: C.medio }}>{f.fondo3d ?? f.fondo2d}</div></>)}
          {col(250, <><div>{f.anim.tipo}</div><div style={{ color: C.medio, marginTop: 6 }}>{f.anim.easing}{f.anim.secundarias?.length ? ` · +${f.anim.secundarias.join(", ")}` : ""}</div></>)}
          {col(300, <><div>{f.transicion ?? "inicio (cuadro 0)"}</div><div style={{ color: C.medio, marginTop: 6 }}>→ {filas[i + 1]?.transicion ?? "fin"}</div>{f.relacion && <div style={{ color: C.medio }}>({f.relacion})</div>}</>)}
          {col(210, f.coherencia.ok ? <><div style={{ color: C.ok, fontWeight: 800 }}>✓ ilustra</div><div style={{ color: C.medio, fontSize: 20, marginTop: 6 }}>{f.coherencia.cruces?.slice(0, 3).join(" · ")}</div></> : <div style={{ color: C.mal, fontWeight: 800 }}>✗ {f.coherencia.motivo}</div>)}
        </div>
      ))}
    </AbsoluteFill>
  );
};
