import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Villa Animal Veterinaria (Pereira). Datos de su perfil público. */
export const villaAnimal: BusinessData = {
  slug: "villa-animal",
  isDemo: false,
  name: "Villa Animal Veterinaria",
  category: "Clínica veterinaria",
  city: "Pereira",
  brand: { primary: "#B45309", onPrimary: "#FFFFFF", secondary: "#FEF3C7" },
  logo: { initials: "VA", alt: "Villa Animal Veterinaria" },
  hero: {
    eyebrow: "Clínica veterinaria · Pereira",
    title: "Cuidamos a tu mascota como de la familia.",
    subtitle: "Atención veterinaria en Pereira. Escríbenos por WhatsApp y te orientamos.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Villa Animal Veterinaria?",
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
  testimonials: googleRating("4,8", 90),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "Estamos en Pereira, Risaralda. Escríbenos y te compartimos la dirección exacta." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573137007709",
    whatsappMessage: "Hola Villa Animal, quiero información para mi mascota.",
    phoneLabel: "+57 313 700 7709",
    address: "Pereira, Risaralda",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/cvvillaanimal/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=4245292099504560413" },
  ],
  footer: { note: NOTA_DEMO },
};
