// Prueba técnica del Paso 1: tres tomas fijas que muestran el 2.5D (set real + personaje 2D en el espacio).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Escena25D, PoseCamara } from "./Escena25D";
import { PersonajeEnSet } from "./Personaje3D";
import { Hora } from "./SetPanaderia";

const TOMAS: { cam: PoseCamara; hora: Hora; personajes: PersonajeEnSet[]; quemado?: number; llena?: number }[] = [
  // 0: fachada desde la acera de enfrente
  { hora: "manana", cam: { pos: [0.5, 1.7, 13.2], mira: [0.5, 2.1, 4], fov: 50, foco: [-0.2, 1.2, 4.7] }, personajes: [{ quien: "yolanda", pos: [-0.2, 0.06, 4.7], rumbo: 0.2, expr: "neutral", pose: "abajo" }] },
  // 1: mostrador, Yolanda detrás de la vitrina (la vitrina la tapa de la cintura para abajo)
  { hora: "dia", cam: { pos: [0.9, 1.75, 3.4], mira: [0.6, 1.2, -1.2], fov: 44, foco: [1.5, 1.6, -1.3] }, personajes: [{ quien: "yolanda", pos: [1.5, 0, -1.3], rumbo: 0, expr: "preocupado", pose: "celular", mira: -0.3 }, { quien: "brayan", pos: [-0.6, 0, -1.4], rumbo: 0.5, expr: "duda", pose: "brazos-cruzados" }] },
  // 2: horno en 3/4, de noche, humo y pan quemado
  { hora: "noche", quemado: 1, llena: 0.2, cam: { pos: [0.6, 1.45, 0.6], mira: [-2.2, 1.0, -2.5], fov: 44, foco: [-1.9, 1.3, -2.0] }, personajes: [{ quien: "yolanda", pos: [-1.9, 0, -2.0], rumbo: -2.2, expr: "estresado", pose: "cabeza" }] },
];

export const Prueba25D: React.FC<{ toma: number; efectos?: any }> = ({ toma, efectos }) => {
  const f = useCurrentFrame();
  const tm = TOMAS[toma] ?? TOMAS[0];
  return (
    <AbsoluteFill style={{ background: "#05070B" }}>
      <Escena25D t={f / 30} semilla={311} cam={tm.cam} set={{ t: f / 30, hora: tm.hora, hornoQuemado: tm.quemado, vitrinaLlena: tm.llena ?? 1, nombre: "PANADERÍA YOLY", efectos }} personajes={tm.personajes} />
    </AbsoluteFill>
  );
};
