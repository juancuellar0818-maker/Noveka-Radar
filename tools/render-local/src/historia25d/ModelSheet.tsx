// Model sheet: cada personaje en frente, 3/4 y perfil, más sus expresiones. Se dibuja desde cero (canvas).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { CH, CW, dibujarPersonaje, Expr, Pose, REPARTO25D, Vista } from "./personaje2d";

const Celda: React.FC<{ quien: string; vista: Vista; expr: Expr; pose: Pose; dir?: 1 | -1; w: number }> = ({ quien, vista, expr, pose, dir = 1, w }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    dibujarPersonaje(g, REPARTO25D[quien], { vista, expr, pose, t: 1.2, semilla: 5 }, dir);
  });
  return <canvas ref={ref} width={CW} height={CH} style={{ width: w, height: (w * CH) / CW }} />;
};

export const ModelSheet: React.FC<{ hoja: "vistas" | "expresiones" | "poses" }> = ({ hoja }) => {
  const nombres = Object.keys(REPARTO25D);
  const txt: React.CSSProperties = { color: "#F8FAFC", fontFamily: "Inter, Arial", fontSize: 30, fontWeight: 700 };
  if (hoja === "vistas") {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(#0B0F17,#141B2A)", padding: 30 }}>
        <div style={{ ...txt, fontSize: 44, marginBottom: 10 }}>Model sheet · frente / 3/4 / perfil</div>
        {nombres.map((n) => (
          <div key={n} style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 440 }}>
            <div style={{ ...txt, width: 150, alignSelf: "center" }}>{REPARTO25D[n].nombre}</div>
            {(["frente", "tres4", "perfil"] as Vista[]).map((v) => <Celda key={v} quien={n} vista={v} expr="neutral" pose="abajo" w={280} />)}
          </div>
        ))}
      </AbsoluteFill>
    );
  }
  if (hoja === "poses") {
    const ps: [Expr, Pose][] = [["preocupado", "celular"], ["estresado", "cabeza"], ["sorpresa", "bandeja"], ["feliz", "senalar"], ["neutral", "amasar"]];
    return (
      <AbsoluteFill style={{ background: "linear-gradient(#0B0F17,#141B2A)", padding: 30 }}>
        <div style={{ ...txt, fontSize: 44, marginBottom: 10 }}>Gestos en cada vista · frente / 3/4 / perfil</div>
        {ps.map(([e, p]) => (
          <div key={p} style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 360 }}>
            <div style={{ ...txt, width: 150, alignSelf: "center", fontSize: 24 }}>{p}</div>
            {(["frente", "tres4", "perfil"] as Vista[]).map((v) => <Celda key={v} quien={p === "celular" ? "brayan" : "yolanda"} vista={v} expr={e} pose={p} w={225} />)}
          </div>
        ))}
      </AbsoluteFill>
    );
  }
  const ex: [Expr, Pose][] = [["neutral", "abajo"], ["feliz", "abajo"], ["preocupado", "celular"], ["estresado", "cabeza"], ["cansado", "hombros"], ["sorpresa", "abajo"], ["triste", "hombros"], ["duda", "brazos-cruzados"], ["alivio", "abajo"], ["orgullo", "celebrar"], ["neutral", "amasar"], ["feliz", "senalar"]];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#0B0F17,#141B2A)", padding: 30 }}>
      <div style={{ ...txt, fontSize: 44, marginBottom: 10 }}>Yolanda · expresiones y gestos</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {ex.map(([e, p], i) => (
          <div key={i} style={{ width: 330, textAlign: "center" }}>
            <Celda quien="yolanda" vista={i % 3 === 2 ? "tres4" : "frente"} expr={e} pose={p} w={300} />
            <div style={{ ...txt, fontSize: 24, color: "#94A3B8" }}>{e} · {p}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
