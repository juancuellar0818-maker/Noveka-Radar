// Hojas de modelo: vistas, expresiones, manos y gente de fondo.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Personaje, REPOSO, GESTOS } from "@kit/personaje";
import { CARAS } from "@kit/caras";
import { NIDIA, OCTAVIO, SAMUEL, LUCIA, gente } from "./reparto";
const EL: any = { nidia: NIDIA, octavio: OCTAVIO, samuel: SAMUEL, lucia: LUCIA };
const NOM: any = { nidia: "NIDIA", octavio: "DON OCTAVIO", samuel: "SAMUEL", lucia: "LUCÍA", gente: "GENTE DEL BARRIO Y DEL SALÓN", manos: "MANOS Y GESTOS" };
const Tt: React.FC<{ x: number; y: number; t: string; s?: number }> = ({ x, y, t, s = 24 }) => <text x={x} y={y} textAnchor="middle" fontFamily="Archivo Variable" fontWeight={700} fontSize={s} fill="#3A2A5A">{t}</text>;
export const Fichas: React.FC<{ quien: string }> = ({ quien }) => {
  const t = EL[quien], e = t ? 1 / t.esc || 1 : 1;
  return <AbsoluteFill style={{ background: "#F3E9D6" }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <text x={50} y={70} fontFamily="Archivo Variable" fontWeight={900} fontSize={44} fill="#1C1230">{NOM[quien]}</text>
    {t && <>{(["frente", "3/4", "perfil", "espalda"]).map((l, i) => <g key={l}><g transform={`translate(${150 + i * 260} 600) scale(${0.56 * e})`}><Personaje tipo={t} f={20} vista={(["f", "f", "p", "e"] as const)[i]} pose={{ ...REPOSO, g: i === 1 ? 0.62 : 0 }} /></g><Tt x={150 + i * 260} y={640} t={l} /></g>)}
      {Object.keys(CARAS).map((c, i) => { const x = 150 + (i % 4) * 260, y = 900 + Math.floor(i / 4) * 310; return <g key={c}><svg x={x - 130} y={y - 215} width={260} height={270} viewBox="-130 -215 260 270"><g transform={`translate(0 180) scale(${0.48 * e})`}><Personaje tipo={t} f={20} pose={{ ...REPOSO, cara: c as any, g: [0, 0.35, -0.35][i % 3] }} sinPiernas /></g></svg><Tt x={x} y={y + 82} t={c} s={22} /></g>; })}</>}
    {quien === "gente" && Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${160 + (i % 4) * 255} ${640 + Math.floor(i / 4) * 590}) scale(.6)`}><Personaje tipo={gente(i, i % 2 === 1)} f={i * 9} pose={{ ...REPOSO, g: (i % 3) * 0.3 - 0.3, cara: (["feliz", "risa", "neutra", "sorpresa"] as const)[i % 4], md: i % 2 ? [170, -520] : [128, -205], gd: i % 2 ? "abierta" : "relajada" }} /></g>)}
    {quien === "manos" && Object.keys(GESTOS).map((g, i) => <g key={g} transform={`translate(${190 + (i % 3) * 340} ${600 + Math.floor(i / 3) * 600})`}><g transform="scale(.62)"><Personaje tipo={[NIDIA, OCTAVIO, { ...SAMUEL, esc: 0.9 }][i % 3]} f={10} pose={{ ...REPOSO, md: [190, -470], gd: g as any, cara: "feliz", g: 0.3 }} /></g><Tt x={0} y={36} t={g} s={28} /></g>)}
  </svg></AbsoluteFill>;
};
