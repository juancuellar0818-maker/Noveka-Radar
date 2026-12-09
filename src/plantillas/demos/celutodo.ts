import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Celutodo (Barranquilla). Datos de su perfil público. */
export const celutodo: BusinessData = {
  slug: "celutodo",
  isDemo: false,
  name: "Celutodo",
  category: "Tienda de celulares",
  city: "Barranquilla",
  brand: { primary: "#FF9A3C", onPrimary: "#1A0E00", secondary: "#3A2108" },
  logo: { initials: "CT", alt: "Celutodo" },
  hero: {
    eyebrow: "Celulares y accesorios · Barranquilla",
    title: "Todo en celulares, en un solo lugar.",
    subtitle: "Celulares y accesorios en la Carrera 49C #79-34, local 208. Pregunta por lo que buscas.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Celutodo?",
    intro: "Un negocio que ya conocen en Barranquilla, ahora a un clic.",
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
  testimonials: googleRating("4,9", 113),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 49C #79-34, Local 208, Barranquilla, Atlántico." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573024240184",
    whatsappMessage: "Hola Celutodo, quiero información sobre un celular.",
    phoneLabel: "+57 302 424 0184",
    address: "Cra. 49C #79-34, Local 208, Barranquilla, Atlántico",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/celutodo.co/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=13619264959269996610" },
  ],
  footer: { note: NOTA_DEMO },
};
