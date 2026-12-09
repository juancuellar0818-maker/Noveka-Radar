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
import { petMarket } from "./pet-market";
import { faunaCentroVeterinario } from "./fauna-centro-veterinario";
import { dentSaine } from "./dent-saine";
import { elPalacioDelTenis } from "./el-palacio-del-tenis";
import { apolosTechnology } from "./apolos-technology";
import { accionAnimal } from "./accion-animal";
import { criticalCare } from "./critical-care";
import { clinipet } from "./clinipet";
import { unimedVeterinaria24Horas } from "./unimed-veterinaria-24-horas";
import { jdcelllocal59 } from "./jdcelllocal59";
import { celutodo } from "./celutodo";
import { animalVet } from "./animal-vet";
import { villaAnimal } from "./villa-animal";
import { draVanesaGutierrez } from "./dra-vanesa-gutierrez";
import { draJulianaRojas } from "./dra-juliana-rojas";
import { celuantioquia } from "./celuantioquia";
import { ferreteriaTamayo } from "./ferreteria-tamayo";
import { ferreteriaLa65 } from "./ferreteria-la-65";
import { drCarlosPadilla } from "./dr-carlos-padilla";
import { mobiliarioCali } from "./mobiliario-cali";
import { FOTOS } from "./fotos";

/**
 * Demos personalizadas para prospectos, servidas en /demo/[slug].
 * Solo se llega con el link: no se enlazan desde la landing ni /aliados,
 * no van en el sitemap y llevan noindex. No están en BUSINESSES a propósito,
 * para que no aparezcan en la galería de plantillas.
 */
export interface DemoEntry {
  /** slug del estilo en registry.tsx */
  style: "minimalista" | "editorial" | "oscuro-premium" | "juvenil" | "organico" | "liquid-glass";
  data: BusinessData;
}

/** Pone la primera foto en el hero y el resto en la galería. Si no hay fotos, deja el negocio igual. */
function conFotos(d: BusinessData): BusinessData {
  const fotos = FOTOS[d.slug];
  if (!fotos || fotos.length === 0) return d;
  return {
    ...d,
    hero: { ...d.hero, image: fotos[0] },
    gallery: {
      title: "Conócenos",
      credit: "Fotos de la ficha pública de Google Maps",
      items: fotos.slice(1),
    },
  };
}

const BASE: DemoEntry[] = [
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
  { style: "organico", data: petMarket },
  { style: "juvenil", data: faunaCentroVeterinario },
  { style: "minimalista", data: dentSaine },
  { style: "editorial", data: elPalacioDelTenis },
  { style: "oscuro-premium", data: apolosTechnology },
  { style: "juvenil", data: accionAnimal },
  { style: "minimalista", data: criticalCare },
  { style: "organico", data: clinipet },
  { style: "minimalista", data: unimedVeterinaria24Horas },
  { style: "oscuro-premium", data: jdcelllocal59 },
  { style: "oscuro-premium", data: celutodo },
  { style: "juvenil", data: animalVet },
  { style: "minimalista", data: villaAnimal },
  { style: "editorial", data: draVanesaGutierrez },
  { style: "minimalista", data: draJulianaRojas },
  { style: "juvenil", data: celuantioquia },
  { style: "organico", data: ferreteriaTamayo },
  { style: "oscuro-premium", data: ferreteriaLa65 },
  { style: "minimalista", data: drCarlosPadilla },
  { style: "editorial", data: mobiliarioCali },
];

export const DEMOS: DemoEntry[] = BASE.map((d) => ({ ...d, data: conFotos(d.data) }));

export function getDemo(slug: string): DemoEntry | undefined {
  return DEMOS.find((d) => d.data.slug === slug);
}
