import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Fauna Centro Veterinario (Bucaramanga). Datos de su perfil público. */
export const faunaCentroVeterinario: BusinessData = {
  slug: "fauna-centro-veterinario",
  isDemo: false,
  name: "Fauna Centro Veterinario",
  category: "Centro veterinario",
  city: "Bucaramanga",
  brand: { primary: "#C2410C", onPrimary: "#FFFFFF", secondary: "#FFEDD5" },
  logo: { initials: "FA", alt: "Fauna Centro Veterinario" },
  hero: {
    eyebrow: "Centro veterinario · Bucaramanga",
    title: "Tu peludo, en buenas manos.",
    subtitle: "Atención veterinaria para perros, gatos y otras mascotas en la Calle 45 #16-21.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Fauna Centro Veterinario?",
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
  testimonials: googleRating("4,2", 692),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Cl. 45 #16-21, Bolívar, Bucaramanga, Santander." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573167414614",
    whatsappMessage: "Hola Fauna, quiero información para mi mascota.",
    phoneLabel: "+57 316 741 4614",
    address: "Cl. 45 #16-21, Bolívar, Bucaramanga, Santander",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Google Maps", href: "https://maps.google.com/?cid=16842450746548911839" },
  ],
  footer: { note: NOTA_DEMO },
};
