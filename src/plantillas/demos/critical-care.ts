import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Clínica Veterinaria Critical Care (Bucaramanga). Datos de su perfil público. */
export const criticalCare: BusinessData = {
  slug: "critical-care",
  isDemo: false,
  name: "Clínica Veterinaria Critical Care",
  category: "Clínica veterinaria",
  city: "Bucaramanga",
  brand: { primary: "#B91C1C", onPrimary: "#FFFFFF", secondary: "#FDECEC" },
  logo: { initials: "CC", alt: "Clínica Veterinaria Critical Care" },
  hero: {
    eyebrow: "Clínica veterinaria · Bucaramanga",
    title: "Atención veterinaria cuando más la necesitas.",
    subtitle: "Clínica veterinaria en la Carrera 24 #17-36. Escríbenos y te orientamos.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Critical Care?",
    intro: "Un negocio que ya conocen en Bucaramanga, ahora a un clic.",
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
  testimonials: googleRating("4,2", 345),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 24 #17-36, Bucaramanga, Santander." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573156559468",
    whatsappMessage: "Hola Critical Care, quiero información para mi mascota.",
    phoneLabel: "+57 315 655 9468",
    address: "Cra. 24 #17-36, Bucaramanga, Santander",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/Clinica-Veterinaria-Critical-Care-587416838454360/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=12193726752548020117" },
  ],
  footer: { note: NOTA_DEMO },
};
