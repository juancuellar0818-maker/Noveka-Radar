import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para La Casa del Cemento y Ferretería (Cali). Datos de su perfil público. */
export const casaDelCemento: BusinessData = {
  slug: "casa-del-cemento",
  isDemo: false,
  name: "La Casa del Cemento y Ferretería",
  category: "Materiales de construcción y ferretería",
  city: "Cali",
  brand: { primary: "#8A4B1F", onPrimary: "#FFFFFF", secondary: "#E9DFC9" },
  logo: { initials: "CC", alt: "La Casa del Cemento y Ferretería" },
  hero: {
    eyebrow: "Materiales y ferretería · Cali",
    title: "Cemento, materiales y ferretería para tu obra.",
    subtitle:
      "Estamos en la Carrera 8 #75-17. Mándanos tu lista por WhatsApp y te confirmamos qué tenemos.",
    primaryCta: "Enviar mi lista",
    navCta: "Cotizar",
    secondaryCta: "Ver productos",
  },
  valueProposition: {
    title: "¿Por qué La Casa del Cemento?",
    intro: "Lo de la obra y lo de la ferretería, en el mismo lugar.",
    points: [
      { title: "Materiales de obra", text: "Cemento y materiales para construir y reparar." },
      { title: "Ferretería", text: "Herramientas y accesorios para terminar el trabajo." },
      { title: "Cotiza por WhatsApp", text: "Envía tu lista y te respondemos." },
    ],
  },
  services: {
    title: "Productos",
    intro: "Pregúntanos por referencias, cantidades y precios actuales.",
    items: [
      { name: "Cemento", description: "Para obra nueva y reparaciones." },
      { name: "Materiales de construcción", description: "Lo básico para tu obra." },
      { name: "Ferretería", description: "Herramientas, tornillería y accesorios." },
    ],
  },
  testimonials: googleRating("4,4", 127),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Puedo cotizar por WhatsApp?", answer: "Sí. Envía tu lista de materiales y te respondemos." },
      { question: "¿Dónde están?", answer: "Carrera 8 #75-17, Cali." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te lo confirmamos." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Envíanos tu lista de materiales y te respondemos.",
    whatsapp: "573104134391",
    whatsappMessage: "Hola La Casa del Cemento, quiero cotizar unos materiales.",
    phoneLabel: "+57 310 413 4391",
    address: "Cra. 8 #75-17, Cali",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [{ label: "Google Maps", href: "https://maps.google.com/?cid=4104385264545237666" }],
  footer: { note: NOTA_DEMO },
};
