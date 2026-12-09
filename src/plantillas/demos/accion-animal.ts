import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Acción Animal (Pereira). Datos de su perfil público. */
export const accionAnimal: BusinessData = {
  slug: "accion-animal",
  isDemo: false,
  name: "Acción Animal",
  category: "Veterinaria y tienda de mascotas",
  city: "Pereira",
  brand: { primary: "#0E7490", onPrimary: "#FFFFFF", secondary: "#CFFAFE" },
  logo: { initials: "AA", alt: "Acción Animal" },
  hero: {
    eyebrow: "Veterinaria y tienda · Pereira",
    title: "Todo para tu mascota, en Pereira.",
    subtitle: "Atención veterinaria y accesorios para perros y gatos. Escríbenos por WhatsApp.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Acción Animal?",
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
  testimonials: googleRating("4,7", 368),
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
    whatsapp: "573104420437",
    whatsappMessage: "Hola Acción Animal, quiero información para mi mascota.",
    phoneLabel: "+57 310 442 0437",
    address: "Pereira, Risaralda",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/accionanimalpereira/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=12341948464138727360" },
  ],
  footer: { note: NOTA_DEMO },
};
