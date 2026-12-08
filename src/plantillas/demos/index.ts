import type { BusinessData } from "../types";
import { sharpey } from "./sharpey";
import { elCampin } from "./el-campin";
import { mundoMascotas } from "./mundo-mascotas";
import { zoomarpets } from "./zoomarpets";
import { donCan } from "./don-can";
import { cellzone } from "./cellzone";
import { azusa } from "./azusa";
import { casaDelCemento } from "./casa-del-cemento";
import { santhonet } from "./santhonet";
import { centroFerretero } from "./centro-ferretero";

/**
 * Demos personalizadas para prospectos, servidas en /demo/[slug].
 * Solo se llega con el link: no se enlazan desde la landing ni /aliados,
 * no van en el sitemap y llevan noindex. No están en BUSINESSES a propósito,
 * para que no aparezcan en la galería de plantillas.
 */
export interface DemoEntry {
  /** slug del estilo en registry.tsx */
  style: "minimalista" | "editorial" | "oscuro-premium" | "juvenil" | "organico";
  data: BusinessData;
}

export const DEMOS: DemoEntry[] = [
  { style: "minimalista", data: sharpey },
  { style: "minimalista", data: elCampin },
  { style: "juvenil", data: mundoMascotas },
  { style: "juvenil", data: zoomarpets },
  { style: "organico", data: donCan },
  { style: "oscuro-premium", data: cellzone },
  { style: "editorial", data: azusa },
  { style: "organico", data: casaDelCemento },
  { style: "editorial", data: santhonet },
  { style: "oscuro-premium", data: centroFerretero },
];

export function getDemo(slug: string): DemoEntry | undefined {
  return DEMOS.find((d) => d.data.slug === slug);
}
