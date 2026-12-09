import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Animal Vet Centro Veterinario (Bucaramanga). Datos de su perfil público. */
export const animalVet: BusinessData = {
  slug: "animal-vet",
  isDemo: false,
  name: "Animal Vet Centro Veterinario",
  category: "Centro veterinario",
  city: "Bucaramanga",
  brand: { primary: "#15803D", onPrimary: "#FFFFFF", secondary: "#DCFCE7" },
  logo: { initials: "AV", alt: "Animal Vet Centro Veterinario" },
  hero: {
    eyebrow: "Centro veterinario · Bucaramanga",
    title: "Siempre pensando en el bienestar de los animales.",
    subtitle: "Atención veterinaria en la Calle 33 #26-14. Escríbenos y te orientamos.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Animal Vet Centro Veterinario?",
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
  testimonials: googleRating("3,9", 91),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cl. 33 #26-14, Antonia Santos, Bucaramanga, Santander." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573107500640",
    whatsappMessage: "Hola Animal Vet, quiero información para mi mascota.",
    phoneLabel: "+57 310 750 0640",
    address: "Cl. 33 #26-14, Antonia Santos, Bucaramanga, Santander",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/animalvet_/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=1320946948077277719" },
  ],
  footer: { note: NOTA_DEMO },
};
