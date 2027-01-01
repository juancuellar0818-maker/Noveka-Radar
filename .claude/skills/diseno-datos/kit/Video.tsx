// Composición genérica: escenas del video + título + marca. Cortes secos por defecto (como el original).
import React, { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, useCurrentFrame } from "remotion";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/jetbrains-mono/800.css";
import { Marca, Titulo } from "./interfaz";
import { C, Lienzo, T } from "./base";
import { precargar } from "./menu";

/** Pruebas que bloquean, en cada cuadro del render real: texto dentro de la zona segura y etiqueta que toca su objeto. */
const revisar = (f: number) => {
  const [x0, y0, x1, y1] = T.zonas.segura, mal = (que: string, d: string) => console.error(`QA|${f}|${que}|${d}`);
  console.error(`QA|${f}|latido|${document.querySelectorAll('[data-qa]').length}`);
  document.querySelectorAll('[data-qa="palabra"],[data-qa="etiqueta"]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && (r.left < x0 - 1 || r.right > x1 + 1 || r.top < y0 - 1 || r.bottom > y1 + 1)) mal("fuera-de-zona", `${e.textContent || (e.parentElement as any)?.dataset.texto} [${[r.left, r.top, r.right, r.bottom].map(Math.round)}]`); });
  document.querySelectorAll<SVGGElement>('[data-qa="rotulo"]').forEach((e) => {
    if (e.dataset.tx === undefined || Number(e.dataset.ln) < 1) return;
    const x = Number(e.dataset.tx), y = Number(e.dataset.ty); if (x < 0 || x > 1080 || y < 400 || y > 1600) return mal("etiqueta-sin-objeto", `${e.dataset.texto} apunta fuera (${Math.round(x)},${Math.round(y)})`);
    const o = document.elementsFromPoint(x, y).find((q) => q instanceof SVGElement && q.tagName !== "svg" && !q.closest("[data-qa]")); if (!o || o.closest("[data-fondo]")) mal("etiqueta-sin-objeto", `${e.dataset.texto} (${Math.round(x)},${Math.round(y)}) cae en ${o ? "el fondo" : "nada"}`);
  });
};

export const crear = (ESCENAS: Record<string, React.FC<any>>) => {
  const Video: React.FC<{ plan: any; qa?: string }> = ({ plan, qa }) => {
    const f = useCurrentFrame(); const [h] = useState(() => delayRender("fuentes"));
    useEffect(() => {
      Promise.all([document.fonts.load(`900 75px "Archivo Variable"`, "ÁÑ¿A"), document.fonts.load(`800 34px "JetBrains Mono"`, "A²"), plan?.escenas.some((e: any) => e.id === "menu") ? precargar() : null]).then(() => continueRender(h));
    }, [h]);
    useLayoutEffect(() => { if (qa === "si") revisar(f); });
    if (!plan) return null;
    const e = plan.escenas.find((x: any) => f >= x.ini && f < x.fin) ?? plan.escenas.at(-1), S = ESCENAS[e.id];
    return (
      <AbsoluteFill style={{ background: C.foco, overflow: "hidden" }}>
        <S key={e.id} f={f - e.ini} d={e.dur} a={e.a} />
        {qa !== "sin-titulo" && <Titulo f={f} grupos={plan.grupos} />}
        {plan.marca !== false && <Lienzo><Marca /></Lienzo>}
      </AbsoluteFill>
    );
  };
  return () => <Composition id="DatoVectorial" component={Video as any} width={1080} height={1920} fps={30} durationInFrames={30} defaultProps={{} as any} calculateMetadata={({ props }: any) => ({ durationInFrames: props.plan?.cuadros ?? 30 })} />;
};
