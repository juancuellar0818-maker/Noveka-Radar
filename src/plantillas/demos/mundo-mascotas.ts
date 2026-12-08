import type { BusinessData } from "../types";
import { googleRating, NOTA_DEMO } from "./comun";

/** Demo para Veterinaria Mundo Mascotas La Rivera (Cali). Datos de su perfil público. */
export const mundoMascotas: BusinessData = {
  slug: "mundo-mascotas-la-rivera",
  isDemo: false,
  name: "Mundo Mascotas La Rivera",
  category: "Clínica veterinaria y spa",
  city: "Cali",
  brand: { primary: "#2BB0A0", onPrimary: "#111111", secondary: "#FFD23F" },
  logo: { initials: "MM", alt: "Veterinaria Mundo Mascotas La Rivera" },
  hero: {
    eyebrow: "Clínica veterinaria 24 horas · La Rivera, Cali",
    title: "Tu mascota atendida a cualquier hora, en el norte de Cali.",
    subtitle:
      "Clínica, procedimientos y spa en la Carrera 2 #65-21, barrio La Rivera. Escríbenos y te decimos cuándo venir.",
    primaryCta: "Escribir por WhatsApp",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Mundo Mascotas?",
    intro: "Clínica y spa en el mismo lugar.",
    points: [
      { title: "Abiertos 24 horas", text: "Clínica veterinaria disponible de día y de noche." },
      { title: "Spa para tu peludo", text: "Baño y cuidado en la misma sede de la clínica." },
      { title: "Todo por WhatsApp", text: "Pide tu cita y resuelve dudas sin llamar." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Clínica 24 horas", description: "Consulta y urgencias a cualquier hora." },
      { name: "Procedimientos", description: "Procedimientos veterinarios con el equipo de la clínica." },
      { name: "Spa", description: "Baño y cuidado para perros y gatos." },
    ],
  },
  testimonials: googleRating("4,3", 725),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Atienden de noche?", answer: "Sí, somos una clínica veterinaria 24 horas." },
      { question: "¿Dónde quedan?", answer: "Carrera 2 #65-21, barrio La Rivera, Cali." },
      { question: "¿Cómo agendo el spa?", answer: "Escríbenos por WhatsApp y te damos el turno." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesita tu mascota y te respondemos por WhatsApp.",
    whatsapp: "573122054104",
    whatsappMessage: "Hola Mundo Mascotas, quiero información para mi mascota.",
    phoneLabel: "+57 312 205 4104",
    address: "Cra. 2 #65-21, La Rivera, Cali",
    hours: ["Clínica 24 horas"],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/mundomascotascali_/" },
    { label: "Facebook", href: "https://www.facebook.com/p/Mundo-mascotas-cali-100063592118313/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=15830987003583816925" },
  ],
  footer: { note: NOTA_DEMO },
};
