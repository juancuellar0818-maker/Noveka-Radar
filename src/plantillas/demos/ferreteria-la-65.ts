import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Ferretería y Materiales La 65 (Medellín). Datos de su perfil público. */
export const ferreteriaLa65: BusinessData = {
  slug: "ferreteria-la-65",
  isDemo: false,
  name: "Ferretería y Materiales La 65",
  category: "Ferretería",
  city: "Medellín",
  brand: { primary: "#FACC15", onPrimary: "#1A1400", secondary: "#2B2300" },
  logo: { initials: "65", alt: "Ferretería y Materiales La 65" },
  hero: {
    eyebrow: "Ferretería · Medellín",
    title: "Todo para tu obra, en la Calle 114.",
    subtitle: "Ferretería y materiales en la Calle 114 #65-02. Se hacen llaves y cambio de claves.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Ferretería y Materiales La 65?",
    intro: "Un negocio que ya conocen en Medellín, ahora a un clic.",
    points: [
      { title: "Materiales y herramientas", text: "Lo que necesitas para tu obra o reparación, en un solo lugar." },
      { title: "Pregunta antes de ir", text: "Consulta disponibilidad por WhatsApp." },
      { title: "Con la confianza de sus clientes", text: "Calificación pública en Google a la vista." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Ferretería en general", description: "Herramientas y materiales para la obra y el hogar." },
      { name: "Llaves", description: "Se hacen llaves y cambio de claves." },
      { name: "Materiales de construcción", description: "Pregunta por lo que necesita tu proyecto." },
      { name: "Atención por WhatsApp", description: "Cuéntanos qué buscas y te respondemos." },
    ],
  },
  testimonials: googleRating("4,6", 44),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cl. 114 #65-02, Medellín, Antioquia." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573137502639",
    whatsappMessage: "Hola La 65, quiero consultar un material.",
    phoneLabel: "+57 313 750 2639",
    address: "Cl. 114 #65-02, Medellín, Antioquia",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/ferreteria_y_materiales_la_65/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=12891524984724028489" },
  ],
  footer: { note: NOTA_DEMO },
};
