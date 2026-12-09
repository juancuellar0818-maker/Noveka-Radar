import type { BusinessData } from "../types";
import { googleRating, HORARIO_POR_CONFIRMAR, NOTA_DEMO } from "./comun";

/** Demo para Dra. Vanesa Gutiérrez (Bucaramanga). Datos de su perfil público. */
export const draVanesaGutierrez: BusinessData = {
  slug: "dra-vanesa-gutierrez",
  isDemo: false,
  name: "Dra. Vanesa Gutiérrez",
  category: "Odontología estética",
  city: "Bucaramanga",
  brand: { primary: "#831843", onPrimary: "#FFFFFF", secondary: "#FCE7F3" },
  logo: { initials: "VG", alt: "Dra. Vanesa Gutiérrez" },
  hero: {
    eyebrow: "Odontología estética · Bucaramanga",
    title: "Diseño de sonrisa a tu medida.",
    subtitle: "Odontología estética, implantes y lentes cerámicos en el Edificio Alto Prado.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Dra. Vanesa Gutiérrez?",
    intro: "Un negocio que ya conocen en Bucaramanga, ahora a un clic.",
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
  testimonials: googleRating("5,0", 69),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Cómo los contacto?", answer: "Escríbenos por WhatsApp y te respondemos." },
      { question: "¿Dónde están ubicados?", answer: "En Edificio Alto Prado, Cra. 34 #36-33, local 2, Bucaramanga, Santander." },
      { question: "¿Cuál es el horario?", answer: "Escríbenos por WhatsApp y te confirmamos el horario de atención." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesitas y te respondemos por WhatsApp.",
    whatsapp: "573244925383",
    whatsappMessage: "Hola Dra. Vanesa, quiero pedir una valoración.",
    phoneLabel: "+57 324 492 5383",
    address: "Edificio Alto Prado, Cra. 34 #36-33, local 2, Bucaramanga, Santander",
    hours: [HORARIO_POR_CONFIRMAR],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/dra.vanesagutierrez/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=15193235906798039490" },
  ],
  footer: { note: NOTA_DEMO },
};
