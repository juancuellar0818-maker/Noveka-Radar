import type { BusinessData } from "../types";

/**
 * Utilidades para las demos personalizadas (/demo/[slug]).
 * Regla: solo datos reales y verificables del negocio (nombre, dirección,
 * teléfono, redes, calificación pública en Google). Nada de precios ni
 * testimonios inventados.
 */

/** Prueba social real: la calificación pública del negocio en Google Maps. */
export function googleRating(
  rating: string,
  reviews: number,
): BusinessData["testimonials"] {
  return {
    title: "Lo que dicen sus clientes",
    items: [
      {
        quote: `${rating} de 5 estrellas en Google, con ${reviews.toLocaleString("es-CO")} reseñas de clientes reales.`,
        author: "Google Maps",
        detail: "Calificación pública, diciembre de 2026",
        isExample: false,
      },
    ],
  };
}

export const HORARIO_POR_CONFIRMAR = "Horario: pregúntanos por WhatsApp";

export const NOTA_DEMO =
  "Propuesta de sitio web hecha por Noveka para este negocio. Datos tomados de su perfil público.";
