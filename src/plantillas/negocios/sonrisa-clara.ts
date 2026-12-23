import type { BusinessData } from "../types";

/** Negocio de ejemplo: clínica odontológica. Todo el contenido es DEMO. */
export const sonrisaClara: BusinessData = {
  slug: "sonrisa-clara",
  isDemo: true,
  name: "Sonrisa Clara",
  category: "Clínica odontológica",
  city: "Cali",
  brand: { primary: "#0F6E66", onPrimary: "#FFFFFF", secondary: "#E3F1EF" },
  logo: { initials: "SC", alt: "Logo de Sonrisa Clara" },
  hero: {
    eyebrow: "Odontología general y estética en Cali",
    title: "Vaya al odontólogo sin miedo y salga sabiendo qué sigue.",
    subtitle:
      "Le explicamos cada paso antes de empezar, con el valor por escrito. Agende su valoración por WhatsApp en un par de mensajes.",
    primaryCta: "Agendar valoración",
    secondaryCta: "Ver servicios",
    image: { src: "/ejemplos/arte/sonrisa-clara.webp", alt: "Ilustración de un diente blanco sobre fondo verde" },
  },
  valueProposition: {
    title: "Lo que cambia cuando viene a consulta",
    intro: "Tres cosas que cuidamos en cada cita.",
    points: [
      { title: "Plan claro", text: "Antes de cualquier tratamiento recibe el plan y el valor por escrito. Nada de sorpresas en la factura." },
      { title: "Citas puntuales", text: "Organizamos la agenda para que no tenga que esperar una hora en la sala." },
      { title: "Seguimiento", text: "Le escribimos después del procedimiento para saber cómo sigue y resolver dudas." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Precios de referencia. El valor final se confirma en la valoración.",
    items: [
      { name: "Valoración y limpieza", description: "Revisión completa, limpieza y recomendaciones para su casa.", price: "Desde $XX.XXX (ejemplo)" },
      { name: "Resinas", description: "Arreglo de caries y desgastes con material del color del diente.", price: "Desde $XX.XXX (ejemplo)" },
      { name: "Blanqueamiento", description: "En consultorio, con valoración previa de sensibilidad.", price: "Desde $XXX.XXX (ejemplo)" },
      { name: "Ortodoncia", description: "Brackets o alineadores, con controles mensuales.", price: "Se cotiza en valoración" },
    ],
  },
  plans: {
    title: "Planes para cuidar su sonrisa todo el año",
    intro: "Usted escoge cuántas veces quiere venir. Las urgencias se atienden aparte.",
    items: [
      {
        name: "Plan familiar",
        description: "Para cuatro personas de la misma casa.",
        price: 129000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Dos limpiezas al año por persona", "Valoraciones sin costo adicional", "Control para los niños cada 4 meses"],
        cta: "Pedir el familiar",
      },
      {
        name: "Plan completo",
        description: "Para quien quiere mantener sus dientes al día.",
        price: 49000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Tres limpiezas al año", "Valoraciones sin costo adicional", "Radiografía anual incluida", "Recordatorio de citas por WhatsApp"],
        cta: "Pedir el completo",
        featured: true,
      },
      {
        name: "Plan básico",
        description: "Para quien solo necesita su control.",
        price: 29000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Una limpieza al año", "Dos valoraciones al año"],
        cta: "Pedir el básico",
      },
    ],
  },
  testimonials: {
    title: "Lo que dicen los pacientes",
    items: [
      { quote: "Me explicaron todo antes de empezar y el valor fue el mismo que me dijeron.", author: "Paciente de ejemplo", detail: "Limpieza y resinas", isExample: true },
      { quote: "Llegué con miedo y salí tranquila. Me escribieron al otro día para ver cómo seguía.", author: "Paciente de ejemplo", detail: "Valoración", isExample: true },
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Atienden por EPS o prepagada?", answer: "Texto de ejemplo: aquí el negocio explica con qué entidades trabaja y si atiende particular." },
      { question: "¿Cuánto dura la primera cita?", answer: "Texto de ejemplo: la valoración suele tomar entre 30 y 45 minutos." },
      { question: "¿Puedo pagar a cuotas?", answer: "Texto de ejemplo: aquí van los medios de pago y si hay planes de pago para tratamientos largos." },
    ],
  },
  contact: {
    title: "Agende su cita",
    text: "Escríbanos por WhatsApp y le respondemos con los horarios disponibles.",
    whatsapp: "570000000000",
    whatsappMessage: "Hola, quiero agendar una valoración en Sonrisa Clara.",
    phoneLabel: "+57 300 000 0000 (número de ejemplo)",
    address: "Barrio San Fernando, Cali (dirección de ejemplo)",
    hours: ["Lunes a viernes: 8:00 a. m. – 6:00 p. m.", "Sábados: 8:00 a. m. – 12:00 m."],
    email: "citas@ejemplo.com",
  },
  socials: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "Google Maps", href: "https://maps.google.com/" },
  ],
  footer: { note: "Sitio de demostración hecho con Plantillas Noveka. Textos de ejemplo." },
};
