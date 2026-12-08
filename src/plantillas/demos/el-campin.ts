import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Ferretería El Campín (Bogotá). Datos de su perfil público. */
export const elCampin: BusinessData = {
  slug: "ferreteria-el-campin",
  isDemo: false,
  name: "Ferretería El Campín",
  category: "Ferretería",
  city: "Bogotá",
  brand: { primary: "#B84A0E", onPrimary: "#FFFFFF", secondary: "#FCEFE6" },
  logo: { initials: "EC", alt: "Ferretería El Campín" },
  hero: {
    eyebrow: "Ferretería en Teusaquillo · Bogotá",
    title: "Lo que necesitas para tu obra, a una cuadra de casa.",
    subtitle:
      "Herramientas, materiales y asesoría en la Calle 51 #22-21. Pregunta por WhatsApp si tenemos lo que buscas antes de venir.",
    primaryCta: "Preguntar por WhatsApp",
    navCta: "Preguntar",
    secondaryCta: "Ver qué tenemos",
  },
  valueProposition: {
    title: "¿Por qué El Campín?",
    intro: "Una ferretería de barrio con cientos de clientes que la recomiendan.",
    points: [
      { title: "Asesoría", text: "Cuéntanos tu arreglo y te decimos qué llevar." },
      { title: "Pregunta antes de ir", text: "Escribe la referencia y te confirmamos si la tenemos." },
      { title: "Cerca de ti", text: "En Teusaquillo, Calle 51 #22-21." },
    ],
  },
  services: {
    title: "Qué encuentras",
    intro: "Pregúntanos por referencias y precios actuales.",
    items: [
      { name: "Herramientas", description: "Manuales y eléctricas para el hogar y la obra." },
      { name: "Materiales de construcción", description: "Lo básico para reparar, construir y remodelar." },
      { name: "Plomería y electricidad", description: "Repuestos y accesorios para arreglos de la casa." },
      { name: "Asesoría", description: "Te ayudamos a elegir lo que de verdad necesitas." },
    ],
  },
  testimonials: googleRating("4,4", 847),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Puedo preguntar si tienen un producto?", answer: "Sí. Escríbenos por WhatsApp la referencia o una foto y te confirmamos." },
      { question: "¿Dónde están?", answer: "Calle 51 #22-21, Teusaquillo, Bogotá." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te lo confirmamos." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Mándanos la lista o la foto de lo que necesitas y te respondemos.",
    whatsapp: "573054127369",
    whatsappMessage: "Hola Ferretería El Campín, quiero preguntar por un producto.",
    phoneLabel: "+57 305 412 7369",
    address: "Cl. 51 #22-21, Teusaquillo, Bogotá",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [{ label: "Google Maps", href: "https://maps.google.com/?cid=9293814817298881013" }],
  footer: { note: NOTA_DEMO },
};
