import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Dent Saine Sin Dolor (Cali). Datos de su perfil público. */
export const dentSaine: BusinessData = {
  slug: "dent-saine",
  isDemo: false,
  name: "Dent Saine Sin Dolor",
  category: "Clínica odontológica",
  city: "Cali",
  brand: { primary: "#1F7A5C", onPrimary: "#FFFFFF", secondary: "#E4F4EE" },
  logo: { initials: "DS", alt: "Dent Saine Sin Dolor" },
  hero: {
    eyebrow: "Clínica odontológica · Cali",
    title: "Tu sonrisa, sin miedo y sin dolor.",
    subtitle: "Atención odontológica en la Carrera 38A #10-58. Pide tu valoración por WhatsApp.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Dent Saine Sin Dolor?",
    intro: "Un negocio que ya conocen en Cali, ahora a un clic.",
    points: [
      { title: "Atención sin afán", text: "Una clínica pensada para que vayas tranquilo a tu cita." },
      { title: "Agenda por WhatsApp", text: "Pide tu valoración sin hacer fila ni llamadas largas." },
      { title: "Con la confianza de sus pacientes", text: "Calificación pública en Google a la vista." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Valoración odontológica", description: "Revisión y plan de tratamiento a tu medida." },
      { name: "Limpieza y prevención", description: "Cuidado para mantener tu sonrisa sana." },
      { name: "Estética dental", description: "Pregunta por las opciones disponibles." },
      { name: "Tratamientos", description: "Cuéntanos qué necesitas y te orientamos." },
    ],
  },
  testimonials: googleRating("5,0", 506),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 38a #10-58, Cali, Valle del Cauca." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573163683791",
    whatsappMessage: "Hola Dent Saine, quiero pedir una valoración.",
    phoneLabel: "+57 316 368 3791",
    address: "Cra. 38a #10-58, Cali, Valle del Cauca",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Facebook", href: "https://facebook.com/dentsainesindolorodontologia" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=1423469227609171787" },
  ],
  footer: { note: NOTA_DEMO },
};
