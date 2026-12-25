// Hojas de modelo de esta historia.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Personaje, REPOSO } from "@kit/personaje";
import { HERNAN, CARMEN, QUINTO, SOFI, LUZ_E, vecino } from "./reparto";
const EL: any = { hernan: HERNAN, carmen: CARMEN, quinto: QUINTO, sofi: SOFI, luz: LUZ_E };
export const Fichas: React.FC<{ quien: string }> = ({ quien }) => {
  const L = quien === "todos" ? Object.values(EL) : [0, 1, 2, 3, 4, 5].map(vecino);
  return <AbsoluteFill style={{ background: "#F3E9D6" }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{(L as any[]).map((t, i) => (["f", "f", "p", "e", "f"] as const).map((v, j) => <g key={`${i}${j}`} transform={`translate(${115 + j * 212} ${330 + i * 318}) scale(${0.4 / (t.esc && t.esc < 0.8 ? 0.8 : 1)})`}><Personaje tipo={t} f={20 + i * 7} vista={v} pose={{ ...REPOSO, g: j === 1 ? 0.62 : 0, cara: j === 4 ? "risa" : j === 1 ? "sorpresa" : "feliz" }} /></g>))}</svg></AbsoluteFill>;
};
