import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Zoomarpets (Cali). Datos de su perfil público. */
export const zoomarpets: BusinessData = {
  slug: "zoomarpets",
  isDemo: false,
  name: "Zoomarpets",
  category: "Tienda y clínica para mascotas",
  city: "Cali",
  brand: { primary: "#FF7A1A", onPrimary: "#111111", secondary: "#7BDFF2" },
  logo: { initials: "ZP", alt: "Zoomarpets" },
  hero: {
    eyebrow: "Avenida 6 Norte · Cali",
    title: "Clínica, peluquería y tienda para tu mascota en un solo lugar.",
    subtitle:
      "Veterinaria, peluquería canina, farmacia, juguetes y accesorios en la Avenida 6 Norte #28N-75. Pide por WhatsApp.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Zoomarpets?",
    intro: "Todo lo de tu mascota sin ir a tres lugares distintos.",
    points: [
      { title: "Clínica veterinaria", text: "Consulta y cuidado en la misma tienda." },
      { title: "Peluquería canina", text: "Baño y corte mientras haces tus compras." },
      { title: "Farmacia y accesorios", text: "Medicamentos, juguetes y lo que tu mascota necesita." },
    ],
  },
  services: {
    title: "Servicios y tienda",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Clínica veterinaria", description: "Consulta y atención para perros, gatos y más." },
      { name: "Peluquería canina", description: "Baño, corte y cuidado." },
      { name: "Farmacia veterinaria", description: "Medicamentos para tu mascota." },
      { name: "Juguetes y accesorios", description: "Para perros, gatos, hámsteres, conejos y peces." },
    ],
  },
  testimonials: googleRating("4,5", 345),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Dónde están?", answer: "Avenida 6 Norte #28N-75, Cali." },
      { question: "¿Puedo pedir turno de peluquería?", answer: "Sí, escríbenos por WhatsApp y te damos el turno." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te lo confirmamos." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Pide tu cita, tu turno de peluquería o pregunta por un producto.",
    whatsapp: "573104964527",
    whatsappMessage: "Hola Zoomarpets, quiero información para mi mascota.",
    phoneLabel: "+57 310 496 4527",
    address: "Av. 6 Norte #28N-75, Cali",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/zoomarpets/" },
    { label: "Facebook", href: "https://www.facebook.com/zoomarpets/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=131555169790019228" },
  ],
  footer: { note: NOTA_DEMO },
};
