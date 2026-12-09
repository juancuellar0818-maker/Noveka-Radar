import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Dra. Juliana Rojas (Cali). Datos de su perfil público. */
export const draJulianaRojas: BusinessData = {
  slug: "dra-juliana-rojas",
  isDemo: false,
  name: "Dra. Juliana Rojas",
  category: "Rehabilitación oral",
  city: "Cali",
  brand: { primary: "#7C3AED", onPrimary: "#FFFFFF", secondary: "#EDE9FE" },
  logo: { initials: "JR", alt: "Dra. Juliana Rojas" },
  hero: {
    eyebrow: "Rehabilitación oral · Cali",
    title: "Una sonrisa sana y natural.",
    subtitle: "Rehabilitación oral y estética dental en el Centro de Profesionales La 9.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Dra. Juliana Rojas?",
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
  testimonials: googleRating("5,0", 61),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Centro de Profesionales La 9, Cl. 9 #46-69, consultorio 205, Cali, Valle del Cauca." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573043351941",
    whatsappMessage: "Hola Dra. Juliana, quiero pedir una valoración.",
    phoneLabel: "+57 304 335 1941",
    address: "Centro de Profesionales La 9, Cl. 9 #46-69, consultorio 205, Cali, Valle del Cauca",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/odjulianarojasg/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=6344294357712447582" },
  ],
  footer: { note: NOTA_DEMO },
};
