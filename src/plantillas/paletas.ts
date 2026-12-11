/**
 * Paletas de color curadas por estilo, para que un posible cliente vea la plantilla
 * lo más parecida posible a su negocio. Cada paleta cambia el color de marca (botones,
 * acentos) y, según el estilo, el fondo y los tonos de apoyo.
 *
 * Las variables (`vars`) son las que cada estilo ya declara en su raíz (--bg, --paper, …);
 * se aplican con un <style> de mayor especificidad, sin tocar el contenido del negocio.
 * Contraste: ver `scripts/check-paletas.mjs` (texto de botón y texto de acento, AA 4.5:1).
 */
import type { BusinessData } from "./types";

export interface Palette {
  id: string;
  /** Nombre corto en español. */
  name: string;
  primary: string;
  /** Color del texto sobre `primary`. */
  onPrimary: string;
  secondary?: string;
  /** Variables CSS propias del estilo (fondos, tintas, líneas). */
  vars?: Record<string, string>;
  /** Colores de la muestra (chip): marca + fondo. */
  swatch: [string, string];
}

/** Valor reservado: la marca original del negocio, sin cambios. */
export const ORIGINAL_PALETTE_ID = "original";

const MIN_BASE = { "--bg": "#FFFFFF", "--ink": "#14201F", "--muted": "#4B5B59" };

export const PALETTES: Record<string, Palette[]> = {
  minimalista: [
    { id: "verde", name: "Verde clínico", primary: "#0F6E66", onPrimary: "#FFFFFF", swatch: ["#0F6E66", "#FFFFFF"], vars: { ...MIN_BASE, "--alt": "#F4F8F7", "--line": "#E6EBEA" } },
    { id: "azul", name: "Azul sereno", primary: "#1E4FC4", onPrimary: "#FFFFFF", swatch: ["#1E4FC4", "#F3F6FD"], vars: { "--bg": "#FFFFFF", "--ink": "#0F172A", "--muted": "#475569", "--alt": "#F3F6FD", "--line": "#E2E8F5" } },
    { id: "vino", name: "Vino", primary: "#9F1239", onPrimary: "#FFFFFF", swatch: ["#9F1239", "#FDF3F5"], vars: { "--bg": "#FFFFFF", "--ink": "#1F1417", "--muted": "#5B4249", "--alt": "#FDF3F5", "--line": "#F1E1E5" } },
    { id: "naranja", name: "Terracota", primary: "#B4440E", onPrimary: "#FFFFFF", swatch: ["#B4440E", "#FFF7F1"], vars: { "--bg": "#FFFFFF", "--ink": "#1F1712", "--muted": "#5E4B3F", "--alt": "#FFF7F1", "--line": "#F2E4D9" } },
    { id: "violeta", name: "Violeta", primary: "#6D28D9", onPrimary: "#FFFFFF", swatch: ["#6D28D9", "#F7F4FE"], vars: { "--bg": "#FFFFFF", "--ink": "#18122B", "--muted": "#52476B", "--alt": "#F7F4FE", "--line": "#E8E1F7" } },
    { id: "grafito", name: "Grafito", primary: "#1F2937", onPrimary: "#FFFFFF", swatch: ["#1F2937", "#F4F5F7"], vars: { "--bg": "#FFFFFF", "--ink": "#111827", "--muted": "#4B5563", "--alt": "#F4F5F7", "--line": "#E5E7EB" } },
  ],
  editorial: [
    { id: "rojo", name: "Rojo teja", primary: "#A63A1F", onPrimary: "#FFFFFF", swatch: ["#A63A1F", "#F6EFE2"], vars: { "--paper": "#F6EFE2", "--paper2": "#EDE3D0", "--ink": "#1F1A14", "--muted": "#52483C", "--rule": "#1F1A14" } },
    { id: "tinta", name: "Azul tinta", primary: "#1E3A8A", onPrimary: "#FFFFFF", swatch: ["#1E3A8A", "#EEF0F6"], vars: { "--paper": "#EEF0F6", "--paper2": "#E1E5EF", "--ink": "#121A33", "--muted": "#434B66", "--rule": "#121A33" } },
    { id: "bosque", name: "Verde bosque", primary: "#2F5D3A", onPrimary: "#FFFFFF", swatch: ["#2F5D3A", "#F1F1E4"], vars: { "--paper": "#F1F1E4", "--paper2": "#E4E6D2", "--ink": "#15200F", "--muted": "#444E3A", "--rule": "#15200F" } },
    { id: "granate", name: "Granate", primary: "#8B1E3F", onPrimary: "#FFFFFF", swatch: ["#8B1E3F", "#F8EDEC"], vars: { "--paper": "#F8EDEC", "--paper2": "#EEDAD8", "--ink": "#2A1216", "--muted": "#5E4044", "--rule": "#2A1216" } },
    { id: "ocre", name: "Ocre", primary: "#7A4E00", onPrimary: "#FFFFFF", swatch: ["#7A4E00", "#F8F0DA"], vars: { "--paper": "#F8F0DA", "--paper2": "#EDE0BC", "--ink": "#241A07", "--muted": "#5C4A24", "--rule": "#241A07" } },
    { id: "pizarra", name: "Pizarra", primary: "#334155", onPrimary: "#FFFFFF", swatch: ["#334155", "#F2F3F4"], vars: { "--paper": "#F2F3F4", "--paper2": "#E4E7EA", "--ink": "#141A22", "--muted": "#475262", "--rule": "#141A22" } },
  ],
  "oscuro-premium": [
    { id: "dorado", name: "Dorado", primary: "#C9A46A", onPrimary: "#14100A", swatch: ["#C9A46A", "#0E0C09"], vars: { "--bg": "#0E0C09", "--bg2": "#17130E", "--bg3": "#1E1912", "--ink": "#F2EBDD", "--muted": "#B5AA95", "--line": "#3A3226" } },
    { id: "plata", name: "Plata", primary: "#C5CCD8", onPrimary: "#0B0E14", swatch: ["#C5CCD8", "#0B0D11"], vars: { "--bg": "#0B0D11", "--bg2": "#12151B", "--bg3": "#181C24", "--ink": "#EEF1F6", "--muted": "#A4ACBA", "--line": "#2C323D" } },
    { id: "esmeralda", name: "Esmeralda", primary: "#5FD3A0", onPrimary: "#04140D", swatch: ["#5FD3A0", "#08110D"], vars: { "--bg": "#08110D", "--bg2": "#0E1A14", "--bg3": "#13241B", "--ink": "#E8F3EC", "--muted": "#9DB5A8", "--line": "#243A2F" } },
    { id: "cobre", name: "Cobre", primary: "#E39063", onPrimary: "#190B04", swatch: ["#E39063", "#120B08"], vars: { "--bg": "#120B08", "--bg2": "#1B110C", "--bg3": "#241711", "--ink": "#F6EBE4", "--muted": "#BCA698", "--line": "#43291D" } },
    { id: "rosa", name: "Rosa palo", primary: "#EBA7BD", onPrimary: "#1A0A10", swatch: ["#EBA7BD", "#12090D"], vars: { "--bg": "#12090D", "--bg2": "#1B0F15", "--bg3": "#25151D", "--ink": "#F7EAEE", "--muted": "#BDA3AC", "--line": "#41242F" } },
    { id: "zafiro", name: "Zafiro", primary: "#86B4FF", onPrimary: "#050B18", swatch: ["#86B4FF", "#080C14"], vars: { "--bg": "#080C14", "--bg2": "#0E1420", "--bg3": "#141C2C", "--ink": "#ECF1FA", "--muted": "#9FAAC0", "--line": "#252F45" } },
  ],
  juvenil: [
    { id: "naranja", name: "Naranja pop", primary: "#B93A0E", onPrimary: "#FFFFFF", swatch: ["#B93A0E", "#FFF8EC"], vars: { "--paper": "#FFF8EC", "--ink": "#161616", "--y": "#FFD23F", "--c2": "#7BDFF2", "--c3": "#B8F2A6", "--c4": "#FFB5D0", "--band": "#FFEBC2" } },
    { id: "violeta", name: "Violeta y limón", primary: "#6D28D9", onPrimary: "#FFFFFF", swatch: ["#6D28D9", "#F8F4FF"], vars: { "--paper": "#F8F4FF", "--ink": "#171321", "--y": "#D6F23F", "--c2": "#FFB3E1", "--c3": "#B8F2D8", "--c4": "#FFD79A", "--band": "#EADFFF" } },
    { id: "menta", name: "Menta", primary: "#0B7A5A", onPrimary: "#FFFFFF", swatch: ["#0B7A5A", "#F1FBF6"], vars: { "--paper": "#F1FBF6", "--ink": "#0F1A15", "--y": "#FFE066", "--c2": "#9DE7F5", "--c3": "#B8F2A6", "--c4": "#FFB8C6", "--band": "#D7F5E4" } },
    { id: "fucsia", name: "Fucsia", primary: "#C0176A", onPrimary: "#FFFFFF", swatch: ["#C0176A", "#FFF4F8"], vars: { "--paper": "#FFF4F8", "--ink": "#1D0F16", "--y": "#FFD23F", "--c2": "#8EE1F2", "--c3": "#C7F2A0", "--c4": "#FFB5D0", "--band": "#FFDDEA" } },
    { id: "azul", name: "Azul eléctrico", primary: "#1D4ED8", onPrimary: "#FFFFFF", swatch: ["#1D4ED8", "#F2F6FF"], vars: { "--paper": "#F2F6FF", "--ink": "#0F1630", "--y": "#FFD23F", "--c2": "#8DE3F5", "--c3": "#C2F2A6", "--c4": "#FFC0D9", "--band": "#DCE6FF" } },
    { id: "rojo", name: "Rojo cereza", primary: "#C81E1E", onPrimary: "#FFFFFF", swatch: ["#C81E1E", "#FFF6F1"], vars: { "--paper": "#FFF6F1", "--ink": "#1B1210", "--y": "#FFD84A", "--c2": "#9BE5F2", "--c3": "#B8F2A6", "--c4": "#FFB5C2", "--band": "#FFE3D6" } },
  ],
  organico: [
    { id: "terracota", name: "Terracota", primary: "#9C4A26", onPrimary: "#FFFFFF", swatch: ["#9C4A26", "#F8EFDF"], vars: { "--cream": "#F8EFDF", "--sand": "#EEDFC4", "--sage": "#DCE3CF", "--ink": "#2B2218", "--muted": "#5A4B3A", "--card": "#FFF9EE", "--warm": "#FBF4E6" } },
    { id: "oliva", name: "Oliva", primary: "#4D6020", onPrimary: "#FFFFFF", secondary: "#C9D68A", swatch: ["#4D6020", "#F5F3E3"], vars: { "--cream": "#F5F3E3", "--sand": "#E8E4C8", "--sage": "#D5DFC0", "--ink": "#222616", "--muted": "#505339", "--card": "#FBFAEE", "--warm": "#F8F7E9" } },
    { id: "ciruela", name: "Ciruela", primary: "#7A2E55", onPrimary: "#FFFFFF", secondary: "#E3B5CC", swatch: ["#7A2E55", "#F8EDF0"], vars: { "--cream": "#F8EDF0", "--sand": "#EFD9DF", "--sage": "#E2D6E4", "--ink": "#2A1520", "--muted": "#5E4350", "--card": "#FFF6F8", "--warm": "#FBF1F4" } },
    { id: "pizarra", name: "Azul pizarra", primary: "#2F5D7C", onPrimary: "#FFFFFF", secondary: "#A9C9DD", swatch: ["#2F5D7C", "#EEF3F4"], vars: { "--cream": "#EEF3F4", "--sand": "#DDE7EA", "--sage": "#D4E3DF", "--ink": "#16242C", "--muted": "#3F5560", "--card": "#F7FAFA", "--warm": "#F2F7F8" } },
    { id: "mostaza", name: "Mostaza", primary: "#7C5200", onPrimary: "#FFFFFF", secondary: "#EBC45E", swatch: ["#7C5200", "#FAF1D8"], vars: { "--cream": "#FAF1D8", "--sand": "#F0E0B2", "--sage": "#E2E4C2", "--ink": "#2A2008", "--muted": "#5F4E22", "--card": "#FFF9E8", "--warm": "#FCF5E0" } },
    { id: "cafe", name: "Café", primary: "#5A3A26", onPrimary: "#FFFFFF", secondary: "#C9A58A", swatch: ["#5A3A26", "#F3EBE2"], vars: { "--cream": "#F3EBE2", "--sand": "#E6D7C6", "--sage": "#DAD9C8", "--ink": "#241912", "--muted": "#58463A", "--card": "#FAF4EC", "--warm": "#F7F0E6" } },
  ],
  "liquid-glass": [
    { id: "champana", name: "Champaña", primary: "#D9BC85", onPrimary: "#0B0F17", swatch: ["#D9BC85", "#05070B"], vars: { "--bg": "#05070B", "--bg2": "#0B0F17", "--s1": "#1D4ED8", "--s2": "#3B82F6", "--s3": "#60A5FA" } },
    { id: "zafiro", name: "Zafiro", primary: "#7DB1FF", onPrimary: "#05070B", swatch: ["#7DB1FF", "#05070B"], vars: { "--bg": "#05070B", "--bg2": "#0B0F17", "--s1": "#1D4ED8", "--s2": "#3B82F6", "--s3": "#60A5FA" } },
    { id: "esmeralda", name: "Esmeralda", primary: "#5EEAD4", onPrimary: "#031210", swatch: ["#5EEAD4", "#050A09"], vars: { "--bg": "#050A09", "--bg2": "#0A1412", "--s1": "#047857", "--s2": "#10B981", "--s3": "#34D399" } },
    { id: "rosa", name: "Rosa", primary: "#F5B5CE", onPrimary: "#14070C", swatch: ["#F5B5CE", "#0A0509"], vars: { "--bg": "#0A0509", "--bg2": "#140B10", "--s1": "#9D174D", "--s2": "#EC4899", "--s3": "#F9A8D4" } },
    { id: "violeta", name: "Violeta", primary: "#C4B5FD", onPrimary: "#0B0716", swatch: ["#C4B5FD", "#07050D"], vars: { "--bg": "#07050D", "--bg2": "#0F0B1A", "--s1": "#5B21B6", "--s2": "#8B5CF6", "--s3": "#C4B5FD" } },
    { id: "ambar", name: "Ámbar", primary: "#F2C57C", onPrimary: "#140C02", swatch: ["#F2C57C", "#0A0704"], vars: { "--bg": "#0A0704", "--bg2": "#140F08", "--s1": "#B45309", "--s2": "#F59E0B", "--s3": "#FCD34D" } },
  ],
};

export function getPalettes(styleSlug: string): Palette[] {
  return PALETTES[styleSlug] ?? [];
}

export function findPalette(styleSlug: string, id: string | null | undefined): Palette | undefined {
  if (!id || id === ORIGINAL_PALETTE_ID) return undefined;
  return getPalettes(styleSlug).find((p) => p.id === id);
}

/** Datos del negocio con los colores de marca de la paleta (sin tocar el original). */
export function applyBrand(data: BusinessData, palette: Palette | undefined): BusinessData {
  if (!palette) return data;
  return {
    ...data,
    brand: { primary: palette.primary, onPrimary: palette.onPrimary, secondary: palette.secondary ?? data.brand.secondary },
  };
}

/** CSS que fija las variables del estilo. `[data-pal]` gana por especificidad a la raíz `.tpl-*`. */
export function paletteCss(palette: Palette | undefined): string {
  if (!palette?.vars) return "";
  const body = Object.entries(palette.vars).map(([k, v]) => `${k}:${v}`).join(";");
  return `[data-pal] > [class^="tpl-"],[data-pal] > [class*=" tpl-"]{${body}}`;
}
