import type { CSSProperties } from "react";
import type { BusinessData } from "../types";

/** Enlace de WhatsApp (wa.me) con mensaje prellenado. No usa ninguna API. */
export function whatsappHref(data: BusinessData): string {
  const phone = data.contact.whatsapp.replace(/\D/g, "");
  const text = encodeURIComponent(data.contact.whatsappMessage);
  return `https://wa.me/${phone}?text=${text}`;
}

/** Variables CSS con los colores de marca del negocio. Cada estilo decide dónde usarlas. */
export function brandVars(data: BusinessData): CSSProperties {
  return {
    "--brand": data.brand.primary,
    "--on-brand": data.brand.onPrimary,
    "--brand-2": data.brand.secondary ?? data.brand.primary,
  } as CSSProperties;
}

export const SECTION_IDS = {
  top: "inicio",
  value: "por-que",
  services: "servicios",
  proof: "opiniones",
  faq: "preguntas",
  contact: "contacto",
} as const;
