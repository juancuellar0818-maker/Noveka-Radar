import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Pet Market Clínica Veterinaria (Cali). Datos de su perfil público. */
export const petMarket: BusinessData = {
  slug: "pet-market",
  isDemo: false,
  name: "Pet Market Clínica Veterinaria",
  category: "Clínica veterinaria",
  city: "Cali",
  brand: { primary: "#2F7D4F", onPrimary: "#FFFFFF", secondary: "#E6F2EA" },
  logo: { initials: "PM", alt: "Pet Market Clínica Veterinaria" },
  hero: {
    eyebrow: "Clínica veterinaria · Cali",
    title: "Cuidado de verdad para tu mascota.",
    subtitle: "Consulta y atención veterinaria en la Carrera 5 #52-27. Escríbenos y te orientamos.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Pet Market Clínica Veterinaria?",
    intro: "Un negocio que ya conocen en Cali, ahora a un clic.",
    points: [
      { title: "Atención para tu mascota", text: "Consulta y seguimiento para perros y gatos, con trato cercano." },
      { title: "Respuesta por WhatsApp", text: "Escribe, cuéntanos qué pasa y te orientamos." },
      { title: "Con la confianza de sus clientes", text: "Calificación pública en Google a la vista, para que te decidas tranquilo." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Consulta veterinaria", description: "Revisión general y plan de cuidado para tu mascota." },
      { name: "Prevención", description: "Vacunas, desparasitación y controles. Pregunta por lo que necesita la tuya." },
      { name: "Tratamientos", description: "Seguimiento y cuidado cuando tu mascota lo necesita." },
      { name: "Productos para mascotas", description: "Pregunta por alimento y accesorios disponibles." },
    ],
  },
  testimonials: googleRating("4,0", 740),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 5 #52-27, Cali, Valle del Cauca." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573146752225",
    whatsappMessage: "Hola Pet Market, quiero información para mi mascota.",
    phoneLabel: "+57 314 675 2225",
    address: "Cra. 5 #52-27, Cali, Valle del Cauca",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/petmarketveterinaria/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=15130290510164049432" },
  ],
  footer: { note: NOTA_DEMO },
};
