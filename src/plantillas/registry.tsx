import type { ComponentType } from "react";
import type { TemplateProps, TemplateStyleMeta } from "./types";
import { Minimalista } from "./estilos/Minimalista";
import { Editorial } from "./estilos/Editorial";
import { OscuroPremium } from "./estilos/OscuroPremium";
import { Juvenil } from "./estilos/Juvenil";
import { Organico } from "./estilos/Organico";
import { LiquidGlass } from "./estilos/LiquidGlass";

export interface TemplateStyle extends TemplateStyleMeta {
  Component: ComponentType<TemplateProps>;
}

/**
 * Catálogo de estilos. Para agregar uno nuevo: crear estilos/MiEstilo.tsx,
 * importarlo aquí y sumar una entrada (ver docs/PLANTILLAS.md).
 */
export const STYLES: TemplateStyle[] = [
  {
    slug: "minimalista",
    name: "Minimalista claro",
    summary: "Blanco, mucho aire y una sola línea de color. Transmite orden y confianza.",
    mood: "Sereno, limpio, profesional",
    fonts: "DM Sans (ligera)",
    palette: [
      { label: "Fondo", hex: "#FFFFFF" },
      { label: "Texto", hex: "#14201F" },
      { label: "Líneas", hex: "#E6EBEA" },
      { label: "Marca", hex: "#0F6E66" },
    ],
    bestFor: ["Clínicas", "Odontología", "Consultorios", "Servicios profesionales"],
    defaultBusiness: "sonrisa-clara",
    Component: Minimalista,
  },
  {
    slug: "editorial",
    name: "Editorial / revista",
    summary: "Papel crema, titulares serif enormes, filetes y columnas como en una revista.",
    mood: "Cultivado, con carácter, narrativo",
    fonts: "Newsreader (serif) + Work Sans",
    palette: [
      { label: "Papel", hex: "#F6EFE2" },
      { label: "Tinta", hex: "#1F1A14" },
      { label: "Papel 2", hex: "#EDE3D0" },
      { label: "Marca", hex: "#A63A1F" },
    ],
    bestFor: ["Restaurantes", "Cafés", "Tiendas de autor", "Hoteles boutique"],
    defaultBusiness: "fogon-del-penon",
    Component: Editorial,
  },
  {
    slug: "oscuro-premium",
    name: "Oscuro premium",
    summary: "Negro cálido, dorado y serif de alto contraste. Sin vidrio ni efectos recargados.",
    mood: "Exclusivo, nocturno, de oficio",
    fonts: "Cormorant Garamond + Manrope",
    palette: [
      { label: "Fondo", hex: "#0E0C09" },
      { label: "Texto", hex: "#F2EBDD" },
      { label: "Línea", hex: "#3A3226" },
      { label: "Marca", hex: "#C9A46A" },
    ],
    bestFor: ["Barberías", "Spas", "Joyerías", "Bares y coctelería"],
    defaultBusiness: "barberia-don-ernesto",
    Component: OscuroPremium,
  },
  {
    slug: "juvenil",
    name: "Colorido / juvenil",
    summary: "Colores planos y vivos, bordes gruesos, sombras duras y rebote al aparecer.",
    mood: "Alegre, cercano, con energía",
    fonts: "Bricolage Grotesque + Nunito",
    palette: [
      { label: "Fondo", hex: "#FFF8EC" },
      { label: "Tinta", hex: "#161616" },
      { label: "Amarillo", hex: "#FFD23F" },
      { label: "Marca", hex: "#FF5A36" },
    ],
    bestFor: ["Veterinarias", "Tiendas de mascotas", "Academias", "Comida rápida"],
    defaultBusiness: "patitas-felices",
    Component: Juvenil,
  },
  {
    slug: "organico",
    name: "Orgánico / artesanal",
    summary: "Tierra y salvia, formas de piedra, ondas y grano de papel. Se siente hecho a mano.",
    mood: "Cálido, de barrio, natural",
    fonts: "Fraunces + Karla",
    palette: [
      { label: "Crema", hex: "#F8EFDF" },
      { label: "Arena", hex: "#EEDFC4" },
      { label: "Salvia", hex: "#DCE3CF" },
      { label: "Marca", hex: "#9C4A26" },
    ],
    bestFor: ["Panaderías", "Cafés", "Floristerías", "Productos artesanales"],
    defaultBusiness: "la-espiga",
    Component: Organico,
  },
  {
    slug: "liquid-glass",
    name: "Liquid glass / elegante",
    summary: "Azul noche, paneles de vidrio esmerilado, aurora zafiro y serif en cursiva con acento champaña.",
    mood: "Elegante, moderno, de lujo silencioso",
    fonts: "Manrope + Cormorant Garamond (cursiva)",
    palette: [
      { label: "Fondo", hex: "#05070B" },
      { label: "Vidrio", hex: "#0B0F17" },
      { label: "Zafiro", hex: "#3B82F6" },
      { label: "Marca", hex: "#D9BC85" },
    ],
    bestFor: ["Centros de estética", "Spas", "Consultorios premium", "Inmobiliarias y estudios"],
    defaultBusiness: "aura-estetica",
    Component: LiquidGlass,
  },
];

export function getStyle(slug: string | null | undefined): TemplateStyle | undefined {
  if (!slug) return undefined;
  return STYLES.find((s) => s.slug === slug);
}
