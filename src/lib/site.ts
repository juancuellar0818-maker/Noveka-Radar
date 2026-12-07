/**
 * Datos públicos del sitio en un solo lugar.
 * Para cambiar el WhatsApp de Noveka, edita solo WHATSAPP_NUMBER.
 */

/** Número temporal de Noveka (formato internacional, sin + ni espacios). */
export const WHATSAPP_NUMBER = "573178638976";

/** Cómo se muestra el número en pantalla. */
export const WHATSAPP_DISPLAY = "317 863 8976";

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Dominio público. Se define con NEXT_PUBLIC_SITE_URL en Vercel; no se inventa uno.
 * Sin la variable, usa la URL de Vercel o localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "Noveka";
