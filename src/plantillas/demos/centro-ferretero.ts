import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Ferretería Centro Ferretero Cali. Datos de su perfil público. */
export const centroFerretero: BusinessData = {
  slug: "centro-ferretero-cali",
  isDemo: false,
  name: "Centro Ferretero Cali",
  category: "Ferretería y herramientas",
  city: "Cali",
  brand: { primary: "#E0B43C", onPrimary: "#111111", secondary: "#3A3226" },
  logo: { initials: "CF", alt: "Ferretería Centro Ferretero Cali" },
  hero: {
    eyebrow: "Herramientas · Centro de Cali",
    title: "Herramientas que aguantan el trabajo duro.",
    subtitle:
      "Herramientas eléctricas y de ferretería en la Carrera 10 #15-48. Pregunta por la referencia antes de venir.",
    primaryCta: "Preguntar por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver productos",
  },
  valueProposition: {
    title: "¿Por qué Centro Ferretero?",
    intro: "Tu aliado en herramientas en el centro de Cali.",
    points: [
      { title: "Herramientas eléctricas", text: "Para proyectos que exigen fuerza y precisión." },
      { title: "Ferretería", text: "Accesorios y repuestos para terminar el trabajo." },
      { title: "Pregunta antes de ir", text: "Escribe la referencia y te confirmamos." },
    ],
  },
  services: {
    title: "Productos",
    intro: "Pregúntanos por marcas, referencias y precios actuales.",
    items: [
      { name: "Herramientas eléctricas", description: "Taladros, pulidoras y más." },
      { name: "Herramienta manual", description: "Para el taller y la obra." },
      { name: "Accesorios", description: "Brocas, discos y repuestos." },
    ],
  },
  testimonials: googleRating("4,3", 76),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Tienen la herramienta que busco?", answer: "Escríbenos la marca y la referencia y te confirmamos." },
      { question: "¿Dónde están?", answer: "Carrera 10 #15-48, centro de Cali." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te lo confirmamos." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Dinos qué herramienta necesitas y te respondemos.",
    whatsapp: "573183273655",
    whatsappMessage: "Hola Centro Ferretero, quiero preguntar por una herramienta.",
    phoneLabel: "+57 318 327 3655",
    address: "Cra. 10 #15-48, Cali",
    hours: [HORARIO_POR_CONFIRMAR],
    email: "centroferreterocali@hotmail.com",
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/ferreteriacentroferretero.cali/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=13566406122150926104" },
  ],
  footer: { note: NOTA_DEMO },
};
