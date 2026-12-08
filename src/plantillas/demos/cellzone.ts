import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Cellzone Store (Barranquilla). Datos de su perfil público. */
export const cellzone: BusinessData = {
  slug: "cellzone-store",
  isDemo: false,
  name: "Cellzone Store",
  category: "Tienda de celulares",
  city: "Barranquilla",
  brand: { primary: "#C9A46A", onPrimary: "#111111", secondary: "#3A3226" },
  logo: { initials: "CZ", alt: "Cellzone Store" },
  hero: {
    eyebrow: "Celulares y accesorios · Barranquilla",
    title: "Estrena celular con crédito sin cuota inicial.",
    subtitle:
      "Celulares, accesorios y videojuegos en la Carrera 46 #85-62. Pregunta por el crédito y el equipo que quieres por WhatsApp.",
    primaryCta: "Preguntar por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver qué ofrecemos",
  },
  valueProposition: {
    title: "¿Por qué Cellzone?",
    intro: "Una tienda que Barranquilla ya recomienda.",
    points: [
      { title: "Crédito sin cuota inicial", text: "Pregunta por las condiciones y llévate tu equipo." },
      { title: "Accesorios", text: "Lo que tu celular necesita en el mismo lugar." },
      { title: "Pregunta antes de ir", text: "Escribe el modelo y te confirmamos disponibilidad." },
    ],
  },
  services: {
    title: "Qué encuentras",
    intro: "Pregúntanos por modelos, disponibilidad y precios actuales.",
    items: [
      { name: "Celulares", description: "Equipos de las marcas que buscas." },
      { name: "Crédito sin cuota inicial", description: "Pregunta por los requisitos." },
      { name: "Accesorios", description: "Cargadores, forros, audífonos y más." },
      { name: "Videojuegos", description: "Consolas y accesorios gamer." },
    ],
  },
  testimonials: googleRating("4,2", 409),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo funciona el crédito?", answer: "Escríbenos por WhatsApp y te explicamos requisitos y condiciones." },
      { question: "¿Dónde están?", answer: "Carrera 46 #85-62, Barranquilla." },
      { question: "¿Tienen el modelo que busco?", answer: "Escríbenos el modelo y te confirmamos." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Dinos qué equipo buscas y te respondemos con opciones.",
    whatsapp: "573016254480",
    whatsappMessage: "Hola Cellzone, quiero información sobre un celular.",
    phoneLabel: "+57 301 625 4480",
    address: "Cra. 46 #85-62, Barranquilla, Atlántico",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/cellzonestorerespaldo/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=4983141404131646199" },
  ],
  footer: { note: NOTA_DEMO },
};
