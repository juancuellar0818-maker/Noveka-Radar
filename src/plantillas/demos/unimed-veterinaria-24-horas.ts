import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Unimed Veterinaria 24 Horas (Barranquilla). Datos de su perfil público. */
export const unimedVeterinaria24Horas: BusinessData = {
  slug: "unimed-veterinaria-24-horas",
  isDemo: false,
  name: "Unimed Veterinaria 24 Horas",
  category: "Clínica veterinaria",
  city: "Barranquilla",
  brand: { primary: "#0369A1", onPrimary: "#FFFFFF", secondary: "#E0F2FE" },
  logo: { initials: "UV", alt: "Unimed Veterinaria 24 Horas" },
  hero: {
    eyebrow: "Clínica veterinaria 24 horas · Barranquilla",
    title: "Veterinaria 24 horas para tu mascota.",
    subtitle: "Atención veterinaria en la Avenida 20 de Julio #80-194. Escríbenos y te orientamos.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Unimed Veterinaria 24 Horas?",
    intro: "Un negocio que ya conocen en Barranquilla, ahora a un clic.",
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
  testimonials: googleRating("4,3", 211),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Av. 20 de Julio #80-194, Barranquilla, Atlántico." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573162435796",
    whatsappMessage: "Hola Unimed, quiero información para mi mascota.",
    phoneLabel: "+57 316 243 5796",
    address: "Av. 20 de Julio #80-194, Barranquilla, Atlántico",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/unimedvet24h/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=11135491821100280620" },
  ],
  footer: { note: NOTA_DEMO },
};
