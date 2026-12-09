import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para El Palacio Del Tenis (Medellín). Datos de su perfil público. */
export const elPalacioDelTenis: BusinessData = {
  slug: "el-palacio-del-tenis",
  isDemo: false,
  name: "El Palacio Del Tenis",
  category: "Tienda de tenis y ropa",
  city: "Medellín",
  brand: { primary: "#1F3A5F", onPrimary: "#FFFFFF", secondary: "#EFE7DA" },
  logo: { initials: "PT", alt: "El Palacio Del Tenis" },
  hero: {
    eyebrow: "Tenis y ropa · Medellín",
    title: "Los tenis que buscas, en el centro de Medellín.",
    subtitle: "Calzado y ropa sobre la Avenida Carabobo. Escríbenos y te decimos qué hay.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué El Palacio Del Tenis?",
    intro: "Un negocio que ya conocen en Medellín, ahora a un clic.",
    points: [
      { title: "Tenis y ropa", text: "Calzado y ropa en el centro de Medellín." },
      { title: "Pregunta antes de ir", text: "Consulta tallas y disponibilidad por WhatsApp." },
      { title: "Con la confianza de sus clientes", text: "Calificación pública en Google a la vista." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Tenis", description: "Pregunta por las referencias y tallas disponibles." },
      { name: "Ropa", description: "Consulta lo que hay en tienda." },
      { name: "Atención por WhatsApp", description: "Cuéntanos qué buscas y te respondemos." },
      { name: "Visítanos en el centro", description: "Estamos sobre la Avenida Carabobo." },
    ],
  },
  testimonials: googleRating("4,3", 496),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Av. Carabobo, Centro, Medellín, Antioquia." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573116265265",
    whatsappMessage: "Hola, quiero preguntar por unos tenis.",
    phoneLabel: "+57 311 626 5265",
    address: "Av. Carabobo, Centro, Medellín, Antioquia",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Google Maps", href: "https://maps.google.com/?cid=8151495897131002815" },
  ],
  footer: { note: NOTA_DEMO },
};
