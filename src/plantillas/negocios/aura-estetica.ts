import type { BusinessData } from "../types";

/** Negocio de ejemplo: centro de estética. Todo el contenido es DEMO. */
export const auraEstetica: BusinessData = {
  slug: "aura-estetica",
  isDemo: true,
  name: "Aura Estética",
  category: "Centro de estética",
  city: "Cali",
  brand: { primary: "#D9BC85", onPrimary: "#0B0F17", secondary: "#3B82F6" },
  logo: { initials: "AE", alt: "Logo de Aura Estética" },
  hero: {
    eyebrow: "Estética facial y corporal · Ciudad Jardín, Cali",
    title: "Tu piel, tratada con calma y criterio.",
    subtitle:
      "Valoración antes de cada tratamiento, profesionales con tarjeta profesional y un espacio tranquilo. Agenda por WhatsApp y te confirmamos el mismo día.",
    primaryCta: "Agendar valoración",
    secondaryCta: "Ver tratamientos",
    image: { src: "/ejemplos/arte/aura-estetica.webp", alt: "Ilustración de piedras pulidas en equilibrio con una esfera dorada" },
    navCta: "Agendar",
  },
  valueProposition: {
    title: "Cómo trabajamos",
    intro: "Cada visita empieza por escucharte. Nada de paquetes que no necesitas.",
    points: [
      { title: "Valoración primero", text: "Revisamos tu piel y te explicamos qué sí y qué no vale la pena hacer." },
      { title: "Un plan a tu medida", text: "Sesiones y tiempos claros desde el inicio, por escrito." },
      { title: "Seguimiento real", text: "Te escribimos después de cada sesión para ver cómo vas." },
      { title: "Productos registrados", text: "Trabajamos solo con productos con registro sanitario vigente." },
    ],
  },
  services: {
    title: "Tratamientos",
    intro: "Precios de ejemplo. El valor final se define en la valoración.",
    items: [
      { name: "Limpieza facial profunda", description: "Extracción, exfoliación y mascarilla según tu tipo de piel.", price: "Desde $XX.XXX (ejemplo)" },
      { name: "Hidratación intensiva", description: "Para pieles secas o cansadas. Se siente desde la primera sesión.", price: "Desde $XX.XXX (ejemplo)" },
      { name: "Peeling suave", description: "Mejora textura y manchas leves, con tiempos de recuperación cortos.", price: "Desde $XX.XXX (ejemplo)" },
      { name: "Masaje relajante", description: "Una hora para soltar la espalda y el cuello.", price: "Desde $XX.XXX (ejemplo)" },
      { name: "Drenaje linfático", description: "Técnica manual, ideal después de cirugías con orden médica.", price: "Desde $XX.XXX (ejemplo)" },
      { name: "Valoración", description: "Diagnóstico de piel y plan de tratamiento por escrito.", price: "$XX.XXX (ejemplo)" },
    ],
  },
  plans: {
    title: "Paquetes de sesiones",
    intro: "Se definen en la valoración, según lo que tu piel necesite.",
    items: [
      {
        name: "Rostro y cuerpo",
        description: "Un trabajo completo durante tres meses.",
        price: 1490000,
        period: "por 12 sesiones",
        unit: { count: 12, name: "sesión" },
        features: ["Seis sesiones faciales", "Seis drenajes o masajes", "Seguimiento por WhatsApp", "Control final con fotos"],
        cta: "Preguntar por este",
      },
      {
        name: "Piel en calma",
        description: "Limpieza, hidratación y seguimiento.",
        price: 690000,
        period: "por 6 sesiones",
        unit: { count: 6, name: "sesión" },
        features: ["Dos limpiezas profundas", "Cuatro hidrataciones", "Rutina para la casa por escrito", "Seguimiento por WhatsApp"],
        cta: "Preguntar por este",
        featured: true,
      },
      {
        name: "Primer paso",
        description: "Para conocer cómo responde tu piel.",
        price: 290000,
        period: "por 2 sesiones",
        unit: { count: 2, name: "sesión" },
        features: ["Valoración", "Limpieza profunda", "Hidratación intensiva"],
        cta: "Preguntar por este",
      },
    ],
  },
  testimonials: {
    title: "Lo que dicen",
    items: [
      { quote: "Me explicaron todo antes de empezar y no me vendieron nada que no necesitara.", author: "Clienta de ejemplo", detail: "Limpieza facial", isExample: true },
      { quote: "El lugar es tranquilo y siempre me atienden a la hora.", author: "Clienta de ejemplo", detail: "Masaje relajante", isExample: true },
      { quote: "Después del drenaje me escribieron para preguntar cómo seguía. Eso no lo hace todo el mundo.", author: "Cliente de ejemplo", detail: "Drenaje linfático", isExample: true },
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Tengo que pagar la valoración?", answer: "Texto de ejemplo: aquí el centro explica si la valoración tiene costo o si se descuenta del tratamiento." },
      { question: "¿Cuánto dura cada sesión?", answer: "Texto de ejemplo: entre 45 y 90 minutos según el tratamiento." },
      { question: "¿Puedo hacerme un tratamiento si estoy embarazada?", answer: "Texto de ejemplo: aquí va qué tratamientos sí y cuáles no, y la recomendación de consultar al médico." },
      { question: "¿Qué medios de pago reciben?", answer: "Texto de ejemplo: efectivo, transferencia o tarjeta, según el negocio." },
    ],
  },
  contact: {
    title: "Agenda tu valoración",
    text: "Escríbenos el día y la hora que te sirven. Te respondemos en horario de atención.",
    whatsapp: "570000000000",
    whatsappMessage: "Hola, quiero agendar una valoración en Aura Estética.",
    phoneLabel: "+57 300 000 0000 (número de ejemplo)",
    address: "Ciudad Jardín, Cali (dirección de ejemplo)",
    hours: ["Lunes a viernes: 9:00 a. m. – 7:00 p. m.", "Sábados: 9:00 a. m. – 2:00 p. m."],
    email: "hola@ejemplo.com",
  },
  socials: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "Google Maps", href: "https://maps.google.com/" },
  ],
  footer: { note: "Sitio de demostración hecho con Plantillas Noveka. Textos de ejemplo." },
};
