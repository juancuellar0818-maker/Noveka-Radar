import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Azusa Store (Cali). Datos de su perfil público. */
export const azusa: BusinessData = {
  slug: "azusa-store",
  isDemo: false,
  name: "Azusa Store",
  category: "Tienda de calzado",
  city: "Cali",
  brand: { primary: "#1F3A5F", onPrimary: "#FFFFFF", secondary: "#EDE3D0" },
  logo: { initials: "AZ", alt: "Azusa Store" },
  hero: {
    eyebrow: "Calzado importado · Centro de Cali",
    title: "Zapatillas y botas importadas, al por mayor y al detal.",
    subtitle:
      "Visítanos en la Calle 15 #6-28 o pregunta por WhatsApp la referencia y la talla que buscas.",
    primaryCta: "Preguntar por WhatsApp",
    secondaryCta: "Ver catálogo",
  },
  valueProposition: {
    title: "¿Por qué Azusa?",
    intro: "Calzado importado con atención directa.",
    points: [
      { title: "Mayor y detal", text: "Compra un par o surte tu negocio." },
      { title: "Importado", text: "Referencias que no encuentras en cualquier lugar." },
      { title: "Pregunta tu talla", text: "Escribe la referencia y te confirmamos disponibilidad." },
    ],
  },
  services: {
    title: "Catálogo",
    intro: "Pregúntanos por referencias, tallas y precios actuales.",
    items: [
      { name: "Zapatillas", description: "Referencias importadas para el día a día." },
      { name: "Botas", description: "Modelos para ciudad y trabajo." },
      { name: "Venta al por mayor", description: "Precios para revendedores. Pregunta por las condiciones." },
    ],
  },
  testimonials: googleRating("4,3", 243),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Venden al por mayor?", answer: "Sí. Escríbenos y te contamos las condiciones." },
      { question: "¿Dónde están?", answer: "Calle 15 #6-28, centro de Cali." },
      { question: "¿Tienen mi talla?", answer: "Escríbenos la referencia y la talla y te confirmamos." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Mándanos la foto o la referencia que te gustó y te respondemos.",
    whatsapp: "573147141444",
    whatsappMessage: "Hola Azusa Store, quiero preguntar por una referencia.",
    phoneLabel: "+57 314 714 1444",
    address: "Cl. 15 #6-28, Cali",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/azusastore/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=13339209528358911320" },
  ],
  footer: { note: NOTA_DEMO },
};
