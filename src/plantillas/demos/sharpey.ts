import type { BusinessData } from "../types";
import { googleRating, NOTA_DEMO } from "./comun";

/** Demo para Sharpey Clínica Veterinaria (Barranquilla). Datos de su perfil público. */
export const sharpey: BusinessData = {
  slug: "sharpey",
  isDemo: false,
  name: "Sharpey Clínica Veterinaria",
  category: "Clínica veterinaria",
  city: "Barranquilla",
  brand: { primary: "#0B5E8E", onPrimary: "#FFFFFF", secondary: "#E3F1FA" },
  logo: { initials: "SH", alt: "Sharpey Clínica Veterinaria" },
  hero: {
    eyebrow: "Clínica veterinaria · Barranquilla",
    title: "La salud de tu peludo, de día y de noche.",
    subtitle:
      "Consulta, prevención, tratamiento y servicio de urgencias 24 horas en la Carrera 38 #69C-37. Escríbenos y te atendemos.",
    primaryCta: "Escribir por WhatsApp",
    navCta: "Escríbenos",
    secondaryCta: "Ver servicios",
  },
  valueProposition: {
    title: "¿Por qué Sharpey?",
    intro: "Una clínica que Barranquilla ya conoce, ahora a un clic.",
    points: [
      { title: "Urgencias 24 horas", text: "Si tu mascota lo necesita a cualquier hora, aquí hay quien la atienda." },
      { title: "Prevención y tratamiento", text: "Desparasitación interna y externa, consulta y seguimiento." },
      { title: "Respuesta por WhatsApp", text: "Pregunta, pide tu cita y recibe indicaciones sin llamar." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Pregúntanos por disponibilidad y valores actuales.",
    items: [
      { name: "Urgencias 24 horas", description: "Atención de urgencias a cualquier hora del día." },
      { name: "Consulta veterinaria", description: "Revisión general y plan de cuidado para tu mascota." },
      { name: "Desparasitación", description: "Control de parásitos internos y externos, seguro y eficaz." },
      { name: "Prevención", description: "Planes de prevención para perros y gatos." },
    ],
  },
  testimonials: googleRating("4,2", 890),
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Atienden urgencias de noche?", answer: "Sí, tenemos servicio de urgencias 24 horas. Escríbenos o llega a la clínica." },
      { question: "¿Dónde están ubicados?", answer: "En la Carrera 38 #69C-37, Barranquilla." },
      { question: "¿Cómo pido una cita?", answer: "Escríbenos por WhatsApp con el nombre de tu mascota y lo que necesita." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesita tu mascota y te respondemos por WhatsApp.",
    whatsapp: "573012001577",
    whatsappMessage: "Hola Sharpey, quiero información para mi mascota.",
    phoneLabel: "+57 301 200 1577",
    address: "Cra. 38 #69C-37, Barranquilla, Atlántico",
    hours: ["Urgencias 24 horas"],
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/clinicaveterinariasharpey/" },
    { label: "Google Maps", href: "https://maps.google.com/?cid=9036122425570440886" },
  ],
  footer: { note: NOTA_DEMO },
};
