import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Clinipet (Pereira). Datos de su perfil público. */
export const clinipet: BusinessData = {
  slug: "clinipet",
  isDemo: false,
  name: "Clinipet",
  category: "Centro médico veterinario",
  city: "Pereira",
  brand: { primary: "#0F766E", onPrimary: "#FFFFFF", secondary: "#D9F2EE" },
  logo: { initials: "CP", alt: "Clinipet" },
  hero: {
    eyebrow: "Centro médico veterinario · Pereira",
    title: "La salud de tu mascota, bien cuidada.",
    subtitle: "Centro médico veterinario en la Carrera 9 #27-70. Escríbenos por WhatsApp.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Clinipet?",
    intro: "Un negocio que ya conocen en Pereira, ahora a un clic.",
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
  testimonials: googleRating("4,4", 232),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cra. 9 #27-70, Pereira, Risaralda." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573508753672",
    whatsappMessage: "Hola Clinipet, quiero información para mi mascota.",
    phoneLabel: "+57 350 875 3672",
    address: "Cra. 9 #27-70, Pereira, Risaralda",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/clinipetcmv/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=8178002324226866832" },
  ],
  footer: { note: NOTA_DEMO },
};
