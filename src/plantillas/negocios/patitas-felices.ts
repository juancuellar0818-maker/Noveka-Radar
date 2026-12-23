import type { BusinessData } from "../types";

/** Negocio de ejemplo: veterinaria y tienda de mascotas. Todo el contenido es DEMO. */
export const patitasFelices: BusinessData = {
  slug: "patitas-felices",
  isDemo: true,
  name: "Patitas Felices",
  category: "Veterinaria y tienda de mascotas",
  city: "Cali",
  brand: { primary: "#FF5A36", onPrimary: "#1A1A1A", secondary: "#FFD23F" },
  logo: { initials: "PF", alt: "Logo de Patitas Felices" },
  hero: {
    eyebrow: "Veterinaria + tienda en el sur de Cali",
    title: "Su peludo sano, bañado y con el concentrado de siempre.",
    subtitle:
      "Consulta, vacunas, peluquería y domicilio de concentrado. Pida su cita o su pedido por WhatsApp.",
    primaryCta: "Pedir cita",
    secondaryCta: "Ver servicios",
    image: { src: "/ejemplos/arte/patitas-felices.webp", alt: "Ilustración de un perro con collar rojo y la lengua afuera" },
  },
  valueProposition: {
    title: "¿Por qué Patitas?",
    intro: "Todo lo de su mascota en un solo lugar.",
    points: [
      { title: "Cita sin vueltas", text: "Escribe, eliges hora y listo. Te recordamos un día antes." },
      { title: "Carné al día", text: "Te avisamos cuando toca la próxima vacuna o desparasitación." },
      { title: "Domicilio de concentrado", text: "Pide la bolsa de siempre y te llega a la casa." },
    ],
  },
  services: {
    title: "Servicios y tienda",
    intro: "Precios de ejemplo. Pregúntanos por el valor actual.",
    items: [
      { name: "Consulta general", description: "Revisión completa y plan de cuidado.", price: "$XX.XXX (ejemplo)" },
      { name: "Vacunación", description: "Plan de vacunas para perros y gatos.", price: "Según plan" },
      { name: "Baño y peluquería", description: "Baño, corte, uñas y limpieza de oídos.", price: "Desde $XX.XXX (ejemplo)" },
      { name: "Concentrado a domicilio", description: "Las marcas que tu mascota ya come.", price: "Según marca" },
    ],
  },
  plans: {
    title: "Planes de salud para tu peludo",
    intro: "Pagas mes a mes y nosotros te avisamos qué toca.",
    items: [
      {
        name: "Consentido",
        description: "Salud, baño y peluquería.",
        price: 149000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Todo lo del plan Al día", "Un baño con corte cada mes", "Concentrado a domicilio sin costo de envío"],
        cta: "Quiero el Consentido",
      },
      {
        name: "Al día",
        description: "Todo lo que necesita para estar sano.",
        price: 69000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Consultas cuando las necesite", "Vacunas del año", "Desparasitación cada 3 meses", "Te recordamos cada fecha"],
        cta: "Quiero Al día",
        featured: true,
      },
      {
        name: "Cachorro",
        description: "Para sus primeros meses en casa.",
        price: 39000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Una consulta al mes", "Carné y plan de vacunas"],
        cta: "Quiero Cachorro",
      },
    ],
  },
  testimonials: {
    title: "Lo que dicen los humanos",
    items: [
      { quote: "Me recordaron la vacuna de Lupe y ni me tocó acordarme.", author: "Cliente de ejemplo", detail: "Vacunación", isExample: true },
      { quote: "Toby salió del baño oliendo rico y feliz.", author: "Cliente de ejemplo", detail: "Peluquería", isExample: true },
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    items: [
      { question: "¿Atienden urgencias?", answer: "Texto de ejemplo: aquí la veterinaria explica sus horarios de urgencias o a dónde remite." },
      { question: "¿Hacen domicilio de concentrado?", answer: "Texto de ejemplo: aquí van los barrios y el valor del envío." },
      { question: "¿Atienden gatos?", answer: "Texto de ejemplo: aquí el negocio cuenta qué especies atiende." },
    ],
  },
  contact: {
    title: "Escríbenos",
    text: "Cuéntanos qué necesita tu mascota y te respondemos por WhatsApp.",
    whatsapp: "570000000000",
    whatsappMessage: "Hola, quiero pedir una cita en Patitas Felices.",
    phoneLabel: "+57 300 000 0000 (número de ejemplo)",
    address: "Barrio Ciudad Jardín, Cali (dirección de ejemplo)",
    hours: ["Lunes a sábado: 8:00 a. m. – 7:00 p. m.", "Domingos y festivos: 9:00 a. m. – 1:00 p. m."],
  },
  socials: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "TikTok", href: "https://tiktok.com/" },
    { label: "Facebook", href: "https://facebook.com/" },
  ],
  footer: { note: "Sitio de demostración hecho con Plantillas Noveka. Textos de ejemplo." },
};
