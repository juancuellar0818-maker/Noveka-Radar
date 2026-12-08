import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Tienda Veterinaria Don Can (Cali). Datos de su perfil público. */
export const donCan: BusinessData = {
  slug: "don-can",
  isDemo: false,
  name: "Tienda Veterinaria Don Can",
  category: "Tienda veterinaria",
  city: "Cali",
  brand: { primary: "#2F6B3A", onPrimary: "#FFFFFF", secondary: "#E9DFC9" },
  logo: { initials: "DC", alt: "Tienda Veterinaria Don Can" },
  hero: {
    eyebrow: "Tienda veterinaria · Marroquín II, Cali",
    title: "El cuidado de tu mascota, también a domicilio.",
    subtitle:
      "Atención veterinaria en un lugar acogedor y servicio a domicilio. Escríbenos y cuadramos la visita.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Don Can?",
    intro: "Atención cercana, como en el barrio.",
    points: [
      { title: "Vamos a tu casa", text: "Atención a domicilio para que tu mascota no tenga que salir." },
      { title: "Tienda veterinaria", text: "Lo que tu mascota necesita en el mismo lugar." },
      { title: "Respuesta por WhatsApp", text: "Pregunta y agenda sin llamar." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Atención veterinaria", description: "Cuidado para tu mascota en la tienda." },
      { name: "Servicio a domicilio", description: "Te visitamos en casa." },
      { name: "Tienda", description: "Productos para el cuidado de tu mascota." },
    ],
  },
  testimonials: googleRating("4,4", 298),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Atienden a domicilio?", answer: "Sí. Escríbenos tu barrio y cuadramos la visita." },
      { question: "¿Dónde están?", answer: "Diagonal 26M #93-3, Marroquín II, Cali." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te lo confirmamos." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesita tu mascota y te respondemos.",
    whatsapp: "573146286324",
    whatsappMessage: "Hola Don Can, quiero información para mi mascota.",
    phoneLabel: "+57 314 628 6324",
    address: "Dg. 26M #93-3, Marroquín II, Cali",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [{ label: "Google Maps", href: "https://maps.google.com/?cid=15170054352642136976" }],
  footer: { note: NOTA_DEMO },
};
