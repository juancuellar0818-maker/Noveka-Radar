// Storyboard en tabla: una fila por beat con miniatura (cuadro real del render a mitad del beat).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Storyboard } from "./storyboard";

export type FilaSB = { img: string; img2?: string; desde: number; hasta: number; expresiones: string };
const ALTO_FILA = 300, CAB = 150;
export const altoTabla = (n: number) => CAB + n * ALTO_FILA + 40;

const MOV: Record<string, string> = {
  "dolly-entrada": "Dolly de entrada", "dolly-salida": "Dolly de salida", truck: "Truck lateral", "push-in": "Push-in", "pull-out": "Pull-out",
  grua: "Grúa (baja y revela)", "rack-focus": "Rack focus", "dolly-zoom": "Dolly zoom", orbita: "Órbita corta", detalle: "Plano detalle",
};

export const StoryboardTabla: React.FC<{ sb: Storyboard; filas: FilaSB[] }> = ({ sb, filas }) => {
  const c: React.CSSProperties = { fontFamily: "Inter, Arial", color: "#F8FAFC", fontSize: 17, lineHeight: 1.3 };
  const gris: React.CSSProperties = { color: "#94A3B8" };
  const col = (w: number, extra: React.CSSProperties = {}) => ({ width: w, padding: "10px 10px", boxSizing: "border-box" as const, ...extra });
  return (
    <AbsoluteFill style={{ background: "#0B0F17", padding: 20, ...c }}>
      <div style={{ fontSize: 34, fontWeight: 800, marginBottom: 6 }}>Storyboard · {sb.titulo}</div>
      <div style={{ ...gris, fontSize: 18, marginBottom: 14 }}>Historia 2.5D sin voz · {sb.palabrasPorSegundo} palabras/s · miniaturas = cuadros reales a 1/3 y 2/3 de cada beat</div>
      <div style={{ display: "flex", fontWeight: 700, borderBottom: "1px solid rgba(148,163,184,0.35)", ...gris }}>
        <div style={col(190)}>Miniaturas</div><div style={col(110)}>Tiempos</div><div style={col(270)}>Frase</div><div style={col(300)}>Zona · qué se ve · por qué</div>
        <div style={col(190)}>Cámara</div><div style={col(160)}>Expresión</div><div style={col(170)}>Luz y color</div><div style={col(170)}>Transición</div>
      </div>
      {sb.beats.map((b, i) => {
        const f = filas[i];
        return (
          <div key={b.id} style={{ display: "flex", height: ALTO_FILA, borderBottom: "1px solid rgba(148,163,184,0.18)", alignItems: "flex-start" }}>
            <div style={col(190, { display: "flex", gap: 6 })}>
              {f?.img && <img src={f.img} style={{ width: 84, height: 149, borderRadius: 6, objectFit: "cover" }} />}
              {f?.img2 && <img src={f.img2} style={{ width: 84, height: 149, borderRadius: 6, objectFit: "cover" }} />}
            </div>
            <div style={col(110)}><b>{b.id}</b><br /><span style={gris}>{f ? `${f.desde.toFixed(1)}–${f.hasta.toFixed(1)} s` : ""}</span><br /><span style={gris}>{f ? `${(f.hasta - f.desde).toFixed(1)} s` : ""}</span></div>
            <div style={col(270, { fontWeight: 700, fontSize: 19 })}>{b.frase}</div>
            <div style={col(300)}><b>{[b.zona, ...(b.zonasExtra ?? [])].join(" → ")}</b><br />{b.que}<br /><span style={gris}>{b.porque}</span></div>
            <div style={col(190)}><b>{MOV[b.camara.mov] ?? b.camara.mov}</b>{b.camara.enMano ? <><br /><span style={gris}>en mano {Math.round(b.camara.enMano * 100)} %</span></> : null}{b.camara.focoHasta ? <><br /><span style={gris}>rack focus</span></> : null}<br /><span style={gris}>fov {b.camara.desde.fov}→{b.camara.hasta.fov}</span></div>
            <div style={col(160)}>{f?.expresiones}</div>
            <div style={col(170)}><b>{b.hora}</b><br />{b.luz}<br /><span style={gris}>sat {b.grado.sat} · calidez {b.grado.calidez}</span></div>
            <div style={col(170)}><b>{b.transicion.tipo}</b><br /><span style={gris}>{b.transicion.desc}</span></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
