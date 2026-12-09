import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Apolo's Technology (Cali). Datos de su perfil público. */
export const apolosTechnology: BusinessData = {
  slug: "apolos-technology",
  isDemo: false,
  name: "Apolo's Technology",
  category: "Tienda de celulares",
  city: "Cali",
  brand: { primary: "#B18CFF", onPrimary: "#12081F", secondary: "#2A1745" },
  logo: { initials: "AT", alt: "Apolo's Technology" },
  hero: {
    eyebrow: "Celulares y servicio técnico · Cali",
    title: "El futuro en tus manos.",
    subtitle: "Celulares, accesorios y servicio técnico especializado en la Carrera 5 #15-70, local 77.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Apolo's Technology?",
    intro: "Un negocio que ya conocen en Cali, ahora a un clic.",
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
  testimonials: googleRating("4,4", 394),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 5 #15-70, Local 77, Cali, Valle del Cauca." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573023829103",
    whatsappMessage: "Hola Apolo's Technology, quiero información sobre un celular.",
    phoneLabel: "+57 302 382 9103",
    address: "Cra. 5 #15-70, Local 77, Cali, Valle del Cauca",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/apolostechnology/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=17116016295297082902" },
  ],
  footer: { note: NOTA_DEMO },
};
