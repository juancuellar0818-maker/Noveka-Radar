import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para JD Cell Local 59 (Pereira). Datos de su perfil público. */
export const jdcelllocal59: BusinessData = {
  slug: "jdcelllocal59",
  isDemo: false,
  name: "JD Cell Local 59",
  category: "Tienda de celulares",
  city: "Pereira",
  brand: { primary: "#4FD1C5", onPrimary: "#06201E", secondary: "#123B38" },
  logo: { initials: "JD", alt: "JD Cell Local 59" },
  hero: {
    eyebrow: "Celulares y accesorios · Pereira",
    title: "Tu celular y sus accesorios, en un solo lugar.",
    subtitle: "Celulares y accesorios en la Carrera 7 #46, Pereira. Pregunta por lo que buscas por WhatsApp.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué JD Cell Local 59?",
    intro: "Un negocio que ya conocen en Pereira, ahora a un clic.",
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
  testimonials: googleRating("4,5", 206),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 7 #46, Local 59, Pereira, Risaralda." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573217351410",
    whatsappMessage: "Hola, quiero información sobre un celular.",
    phoneLabel: "+57 321 735 1410",
    address: "Cra. 7 #46, Local 59, Pereira, Risaralda",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Google Maps", href: "https://maps.google.com/?cid=7781470034123389103" },
  ],
  footer: { note: NOTA_DEMO },
};
