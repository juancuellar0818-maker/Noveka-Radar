import type { BusinessData } from "../types";
import { sonrisaClara } from "./sonrisa-clara";
import { fogonDelPenon } from "./fogon-del-penon";
import { barberiaDonErnesto } from "./barberia-don-ernesto";
import { patitasFelices } from "./patitas-felices";
import { laEspiga } from "./la-espiga";
import { auraEstetica } from "./aura-estetica";

/** Todos los negocios disponibles. Para agregar un cliente: crear su archivo y sumarlo aquí. */
export const BUSINESSES: BusinessData[] = [
  sonrisaClara,
  fogonDelPenon,
  barberiaDonErnesto,
  patitasFelices,
  laEspiga,
  auraEstetica,
];

export function getBusiness(slug: string | null | undefined): BusinessData | undefined {
  if (!slug) return undefined;
  return BUSINESSES.find((b) => b.slug === slug);
}
