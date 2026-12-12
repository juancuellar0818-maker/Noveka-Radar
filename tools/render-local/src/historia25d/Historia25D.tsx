// Historia 2.5D completa desde un storyboard: cámara, personajes, set, color script, transiciones y subtítulos.
// Sin voz: la narración va como subtítulos grandes palabra por palabra en zona segura.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { REPARTO25D } from "./personaje2d";
import archivoBlack from "@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff";
import inter800 from "@fontsource/inter-tight/files/inter-tight-latin-800-normal.woff";
import { Escena25D } from "./Escena25D";
import { calcularTiempos, camaraEn, gradoEn, personajesEn, setEn, Storyboard, Tiempos } from "./storyboard";

export const FPS = 30;

function useFuentes() {
  const [h] = useState(() => delayRender("fuentes"));
  const [lista, setLista] = useState(false);
  useEffect(() => {
    Promise.all([new FontFace("Archivo Black", `url(${archivoBlack})`).load(), new FontFace("Inter Tight", `url(${inter800})`, { weight: "800" }).load()])
      .then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); setLista(true); })
      .catch(() => setLista(true));
  }, [h]);
  // se libera después de montar la escena 3D (los efectos de los hijos corren antes que este)
  useEffect(() => { if (lista) continueRender(h); }, [lista, h]);
  return lista;
}

/** Subtítulos palabra por palabra: grupos de hasta 3 palabras, la palabra activa en dorado cálido. */
const Subtitulos: React.FC<{ sb: Storyboard; tm: Tiempos; t: number }> = ({ sb, tm, t }) => {
  const actual = tm.palabras.findIndex((p) => t >= p.a && t < p.b + 0.12);
  if (actual < 0) return null;
  const p = tm.palabras[actual];
  const delBeat = tm.palabras.map((x, i) => ({ ...x, i })).filter((x) => x.beat === p.beat);
  const pos = delBeat.findIndex((x) => x.i === actual);
  const ini = Math.floor(pos / 3) * 3;
  const grupo = delBeat.slice(ini, ini + 3);
  const lugar = sb.beats[p.beat].subtitulo ?? "abajo";
  const top = lugar === "arriba" ? 300 : lugar === "centro" ? 860 : 1330;
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px" }}>
      {grupo.map((w) => {
        const activa = w.i === actual;
        const ya = t >= w.a;
        const k = Math.min(1, Math.max(0, (t - w.a) / 0.12));
        return (
          <span key={w.i} style={{
            fontFamily: "'Archivo Black', 'Arial Black', sans-serif", fontSize: 92, lineHeight: 1.08, letterSpacing: -1,
            color: activa ? "#FFD27A" : "#FFF8EC", opacity: ya ? 1 : 0.0,
            transform: `translateY(${(1 - k) * 18}px) scale(${activa ? 1 + 0.06 * (1 - Math.abs(2 * k - 1)) : 1})`,
            WebkitTextStroke: "3px rgba(27,20,16,0.9)", textShadow: "0 6px 0 rgba(27,20,16,0.55), 0 0 28px rgba(0,0,0,0.35)",
          }}>{w.w}</span>
        );
      })}
    </div>
  );
};

/** Pase por humo: bocanadas 2D delante de la cámara que tapan el cuadro y lo vuelven a abrir (motivado por el horno). */
const HumoDelante: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0) return null;
  const nubes = Array.from({ length: 14 }, (_, i) => {
    const x = ((i * 137) % 100) - 10, y = ((i * 71) % 100) - 10;
    const s = 50 + ((i * 53) % 40);
    return <div key={i} style={{ position: "absolute", left: `${x + Math.sin(t + i) * 3}%`, top: `${y - k * 12}%`, width: `${s}%`, height: `${s * 0.6}%`, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(92,86,82,0.95), rgba(92,86,82,0))", transform: `scale(${0.6 + k * 0.9})`, opacity: Math.min(1, k * 1.4) }} />;
  });
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{nubes}</AbsoluteFill>;
};

export const Historia25D: React.FC<{ sb: Storyboard; subtitulos?: boolean }> = ({ sb, subtitulos = true }) => {
  // reparto propio del video (lote de 15): se suma al reparto base antes de dibujar
  if (sb.reparto) Object.assign(REPARTO25D, sb.reparto);
  const fuentesListas = useFuentes();
  const f = useCurrentFrame();
  const t = f / FPS;
  const tm = useMemo(() => calcularTiempos(sb), [sb]);
  const { cam, beat, barrido } = camaraEn(sb, tm, t);
  const grado = gradoEn(sb, tm, t);
  const personajes = personajesEn(sb, tm, t, cam);
  const set = setEn(sb, tm, t);
  // pase por humo alrededor del corte
  let humo = 0;
  const b = tm.beats[beat];
  if (sb.beats[beat].transicion.tipo === "humo" && t > b.b - 0.6) humo = (t - (b.b - 0.6)) / 0.6;
  if (beat > 0 && sb.beats[beat - 1].transicion.tipo === "humo" && t < b.a + 0.7) humo = 1 - (t - b.a) / 0.7;
  return (
    <AbsoluteFill style={{ background: "#05070B" }}>
      <AbsoluteFill style={{ filter: barrido > 0.05 ? `blur(${(barrido * 14).toFixed(1)}px)` : undefined }}>
        {fuentesListas && <Escena25D t={t} semilla={sb.semilla} cam={cam} set={set} personajes={personajes} grado={grado} />}
      </AbsoluteFill>
      {barrido > 0.05 && <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(255,240,220,0) 0%, rgba(255,240,220,${0.25 * barrido}) 50%, rgba(255,240,220,0) 100%)` }} />}
      <HumoDelante k={Math.max(0, Math.min(1, humo))} t={t} />
      {subtitulos && <Subtitulos sb={sb} tm={tm} t={t} />}
      {sb.voz && <Audio src={staticFile(sb.voz.archivo)} />}
      {sb.musica && <Audio src={staticFile(sb.musica.archivo)} volume={(fr) => sb.musica!.volumen * interpolate(fr, [0, 20, Math.max(21, tm.total * FPS - 40), tm.total * FPS], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />}
      {sb.kit && <div style={{ position: "absolute", left: 0, right: 0, top: 118, textAlign: "center", fontFamily: "'Inter Tight', Arial, sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: 1, color: "rgba(255,248,236,0.82)", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>Historia de ejemplo · personajes ficticios</div>}
    </AbsoluteFill>
  );
};

export const duracionHistoria = (sb: Storyboard) => Math.ceil(calcularTiempos(sb).total * FPS);
