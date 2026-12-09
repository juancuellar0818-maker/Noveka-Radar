import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Mobiliario Cali (Cali). Datos de su perfil público. */
export const mobiliarioCali: BusinessData = {
  slug: "mobiliario-cali",
  isDemo: false,
  name: "Mobiliario Cali",
  category: "Tienda de muebles",
  city: "Cali",
  brand: { primary: "#7A5230", onPrimary: "#FFFFFF", secondary: "#F1E6D8" },
  logo: { initials: "MC", alt: "Mobiliario Cali" },
  hero: {
    eyebrow: "Muebles · Cali",
    title: "Muebles para darle vida a tu hogar.",
    subtitle: "Salas, comedores y más en la Carrera 23 #33F-44. Escríbenos y te mostramos lo que hay.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Mobiliario Cali?",
    intro: "Un negocio que ya conocen en Cali, ahora a un clic.",
    points: [
      { title: "Muebles para tu hogar", text: "Salas, comedores y más, a la vista en el local." },
      { title: "Pregunta por WhatsApp", text: "Consulta lo que hay y recibe fotos de lo que te interesa." },
      { title: "Con la confianza de sus clientes", text: "Calificación pública en Google a la vista." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Salas", description: "Pregunta por los modelos disponibles." },
      { name: "Comedores", description: "Consulta opciones y medidas." },
      { name: "Sillas y poltronas", description: "Mira lo que hay en el local." },
      { name: "Atención por WhatsApp", description: "Cuéntanos qué necesitas y te respondemos." },
    ],
  },
  testimonials: googleRating("4,4", 39),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 23 #33F-44, Cali, Valle del Cauca." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573163176004",
    whatsappMessage: "Hola Mobiliario Cali, quiero información sobre unos muebles.",
    phoneLabel: "+57 316 317 6004",
    address: "Cra. 23 #33F-44, Cali, Valle del Cauca",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/MobiliarioCali/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=251529970698399190" },
  ],
  footer: { note: NOTA_DEMO },
};
