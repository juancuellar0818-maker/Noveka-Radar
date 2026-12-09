import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Dr. Carlos Padilla Valenzuela (Pereira). Datos de su perfil público. */
export const drCarlosPadilla: BusinessData = {
  slug: "dr-carlos-padilla",
  isDemo: false,
  name: "Dr. Carlos Padilla Valenzuela",
  category: "Odontología estética y ortodoncia",
  city: "Pereira",
  brand: { primary: "#0F4C81", onPrimary: "#FFFFFF", secondary: "#E6EEF7" },
  logo: { initials: "CP", alt: "Dr. Carlos Padilla Valenzuela" },
  hero: {
    eyebrow: "Odontología estética y ortodoncia · Pereira",
    title: "Ortodoncia y estética dental en Pereira.",
    subtitle: "Consulta con el Dr. Carlos Padilla en la Carrera 6 #21-18. Pide tu valoración por WhatsApp.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Dr. Carlos Padilla Valenzuela?",
    intro: "Un negocio que ya conocen en Pereira, ahora a un clic.",
    points: [
      { title: "Atención personalizada", text: "Una consulta pensada para ti, sin afán." },
      { title: "Agenda por WhatsApp", text: "Pide tu valoración sin hacer fila ni llamadas largas." },
      { title: "Con la confianza de sus pacientes", text: "Calificación pública en Google a la vista." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Valoración odontológica", description: "Revisión y plan de tratamiento a tu medida." },
      { name: "Ortodoncia", description: "Pregunta por las opciones disponibles." },
      { name: "Estética dental", description: "Diseño de sonrisa y otros tratamientos." },
      { name: "Tratamientos", description: "Cuéntanos qué necesitas y te orientamos." },
    ],
  },
  testimonials: googleRating("4,9", 44),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 6 #21-18, Pereira, Risaralda." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573146322097",
    whatsappMessage: "Hola Dr. Padilla, quiero pedir una valoración.",
    phoneLabel: "+57 314 632 2097",
    address: "Cra. 6 #21-18, Pereira, Risaralda",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/drcarlospadilla/" },
    { label: "Facebook", href: "https://www.facebook.com/DrCarlosPadilla/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=18388884801160639911" },
  ],
  footer: { note: NOTA_DEMO },
};
