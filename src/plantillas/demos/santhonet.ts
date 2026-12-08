import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Muebles Santhonet (Bucaramanga). Datos de su perfil público. */
export const santhonet: BusinessData = {
  slug: "santhonet",
  isDemo: false,
  name: "Muebles Santhonet",
  category: "Fábrica y galería de muebles",
  city: "Bucaramanga",
  brand: { primary: "#7A4E2D", onPrimary: "#FFFFFF", secondary: "#EDE3D0" },
  logo: { initials: "S", alt: "Muebles Santhonet" },
  hero: {
    eyebrow: "Fabricantes de muebles · Bucaramanga",
    title: "Muebles con diseño, hechos por quienes los fabrican.",
    subtitle:
      "Mobiliario para hogares con estilo, diseño personalizado y envíos. Visítanos en la Calle 34 #40-3 o escríbenos.",
    primaryCta: "Cotizar por WhatsApp",
    secondaryCta: "Ver catálogo",
  },
  valueProposition: {
    title: "¿Por qué Santhonet?",
    intro: "Compras directo al fabricante.",
    points: [
      { title: "Fabricantes directos", text: "Sin intermediarios entre el taller y tu casa." },
      { title: "Diseño personalizado", text: "Ajustamos medidas y acabados a tu espacio." },
      { title: "Envíos", text: "Pregunta por el envío a tu ciudad." },
    ],
  },
  services: {
    title: "Catálogo",
    intro: "Pregúntanos por modelos, medidas y precios actuales.",
    items: [
      { name: "Alcobas completas", description: "Camas y complementos para el cuarto." },
      { name: "Salas y comedores", description: "Mobiliario para compartir en casa." },
      { name: "Diseño a la medida", description: "Cuéntanos tu espacio y lo diseñamos contigo." },
    ],
  },
  testimonials: googleRating("4,9", 154),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Hacen muebles a la medida?", answer: "Sí. Envíanos las medidas y una foto del espacio." },
      { question: "¿Hacen envíos?", answer: "Sí. Escríbenos tu ciudad y te contamos." },
      { question: "¿Dónde está la galería?", answer: "Calle 34 #40-3, Bucaramanga." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué mueble buscas y para qué espacio.",
    whatsapp: "573152862319",
    whatsappMessage: "Hola Santhonet, quiero cotizar un mueble.",
    phoneLabel: "+57 315 286 2319",
    address: "Cl. 34 #40-3, Bucaramanga, Santander",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/santhonet/" },
    { label: "Facebook", href: "https://www.facebook.com/santhonet/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=15423781237112869478" },
  ],
  footer: { note: NOTA_DEMO },
};
