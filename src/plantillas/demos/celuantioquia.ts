import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para CeluAntioquia (Medellín). Datos de su perfil público. */
export const celuantioquia: BusinessData = {
  slug: "celuantioquia",
  isDemo: false,
  name: "CeluAntioquia",
  category: "Tienda de celulares",
  city: "Medellín",
  brand: { primary: "#1D4ED8", onPrimary: "#FFFFFF", secondary: "#DBEAFE" },
  logo: { initials: "CA", alt: "CeluAntioquia" },
  hero: {
    eyebrow: "Celulares · Centro de Medellín",
    title: "Tu próximo celular, en el centro de Medellín.",
    subtitle: "Celulares y accesorios en el C.C. Unión Plaza, local 104. Pregunta por lo que buscas.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué CeluAntioquia?",
    intro: "Un negocio que ya conocen en Medellín, ahora a un clic.",
    points: [
      { title: "Celulares y accesorios", text: "Equipos, fundas, protectores y más en un solo lugar." },
      { title: "Pregunta antes de ir", text: "Consulta disponibilidad por WhatsApp." },
      { title: "Con la confianza de sus clientes", text: "Calificación pública en Google a la vista." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Celulares", description: "Pregunta por los equipos disponibles." },
      { name: "Accesorios", description: "Fundas, protectores, cargadores y más." },
      { name: "Servicio técnico", description: "Consulta por reparación de tu equipo." },
      { name: "Atención por WhatsApp", description: "Cuéntanos qué buscas y te respondemos." },
    ],
  },
  testimonials: googleRating("5,0", 58),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 50 #52-70, C.C. Unión Plaza, local 104, Centro de Medellín." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573016604272",
    whatsappMessage: "Hola CeluAntioquia, quiero información sobre un celular.",
    phoneLabel: "+57 301 660 4272",
    address: "Cra. 50 #52-70, C.C. Unión Plaza, local 104, Centro de Medellín",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/celuantioquia/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=13710538082277158528" },
  ],
  footer: { note: NOTA_DEMO },
};
