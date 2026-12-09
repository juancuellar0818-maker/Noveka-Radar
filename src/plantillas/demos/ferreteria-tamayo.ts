import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Ferretería Tamayo (Bogotá). Datos de su perfil público. */
export const ferreteriaTamayo: BusinessData = {
  slug: "ferreteria-tamayo",
  isDemo: false,
  name: "Ferretería Tamayo",
  category: "Ferretería y materiales",
  city: "Bogotá",
  brand: { primary: "#B91C1C", onPrimary: "#FFFFFF", secondary: "#FEE2E2" },
  logo: { initials: "FT", alt: "Ferretería Tamayo" },
  hero: {
    eyebrow: "Ferretería y materiales · Bogotá",
    title: "Tubería, accesorios y materiales para tu obra.",
    subtitle: "Ferretería en la Carrera 22 #69-55. Escríbenos y te decimos qué hay.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Ferretería Tamayo?",
    intro: "Un negocio que ya conocen en Bogotá, ahora a un clic.",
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
      { name: "Ferretería en general", description: "Herramientas, tornillería y artículos para el hogar y la obra." },
      { name: "Materiales de construcción", description: "Pregunta por lo que necesita tu proyecto." },
      { name: "Atención por WhatsApp", description: "Cuéntanos qué buscas y te respondemos." },
      { name: "Visítanos", description: "Estamos listos para atenderte en el local." },
    ],
  },
  testimonials: googleRating("4,5", 47),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 22 #69-55, Bogotá." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573219544662",
    whatsappMessage: "Hola Ferretería Tamayo, quiero consultar un material.",
    phoneLabel: "+57 321 954 4662",
    address: "Cra. 22 #69-55, Bogotá",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/ferreteria.tamayo/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=8424218993264374649" },
  ],
  footer: { note: NOTA_DEMO },
};
