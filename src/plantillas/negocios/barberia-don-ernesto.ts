import type { BusinessData } from "../types";

/** Negocio de ejemplo: barbería. Todo el contenido es DEMO. */
export const barberiaDonErnesto: BusinessData = {
  slug: "barberia-don-ernesto",
  isDemo: true,
  name: "Don Ernesto",
  category: "Barbería",
  city: "Cali",
  brand: { primary: "#C9A46A", onPrimary: "#14110D", secondary: "#2A241C" },
  logo: { initials: "DE", alt: "Logo de Barbería Don Ernesto" },
  hero: {
    eyebrow: "Barbería · Granada, Cali",
    title: "Corte, barba y una hora para usted.",
    subtitle:
      "Atención con cita, toalla caliente y navaja. Separe su turno por WhatsApp y llegue directo a la silla.",
    primaryCta: "Separar turno",
    secondaryCta: "Ver servicios",
    image: { src: "/ejemplos/arte/barberia-don-ernesto.webp", alt: "Ilustración de un poste de barbería con bordes dorados" },
  },
  valueProposition: {
    title: "La experiencia",
    intro: "Lo que va a encontrar cada vez que venga.",
    points: [
      { title: "Con cita", text: "Llega a su hora y no a hacer fila. Le confirmamos el turno el mismo día." },
      { title: "Navaja y toalla caliente", text: "El afeitado se hace como se debe, sin afanes." },
      { title: "Siempre el mismo barbero", text: "Si le gustó el corte, pide al mismo barbero la próxima vez." },
    ],
  },
  services: {
    title: "Servicios",
    intro: "Precios de ejemplo. Confirme valores al agendar.",
    items: [
      { name: "Corte clásico", description: "Tijera y máquina, lavado y peinado.", price: "$XX.XXX (ejemplo)" },
      { name: "Barba completa", description: "Perfilado, toalla caliente y navaja.", price: "$XX.XXX (ejemplo)" },
      { name: "Corte y barba", description: "El servicio completo, con bebida de cortesía.", price: "$XX.XXX (ejemplo)" },
      { name: "Afeitado tradicional", description: "Espuma, navaja y aceite para después.", price: "$XX.XXX (ejemplo)" },
    ],
  },
  plans: {
    title: "Mensualidad",
    intro: "Un solo pago al mes y su silla separada. Puede cancelar cuando quiera.",
    items: [
      {
        name: "El socio",
        description: "Corte y barba cada semana.",
        price: 199000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Cuatro servicios completos al mes", "Toalla caliente y navaja", "Horario fijo reservado", "Bebida de cortesía"],
        cta: "Ser socio",
      },
      {
        name: "El de siempre",
        description: "Impecable cada quince días.",
        price: 119000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Dos cortes con barba al mes", "Toalla caliente y navaja", "Siempre con el mismo barbero"],
        cta: "Tomar este plan",
        featured: true,
      },
      {
        name: "El puntual",
        description: "Un corte al mes, sin fila.",
        price: 49000,
        period: "al mes",
        unit: { count: 30, name: "día" },
        features: ["Un corte clásico al mes", "Turno confirmado por WhatsApp"],
        cta: "Tomar este plan",
      },
    ],
  },
  testimonials: {
    title: "Clientes",
    items: [
      { quote: "Llegué a la hora y me atendieron de una. Así da gusto.", author: "Cliente de ejemplo", detail: "Corte y barba", isExample: true },
      { quote: "El afeitado con toalla caliente vale cada peso.", author: "Cliente de ejemplo", detail: "Afeitado", isExample: true },
    ],
  },
  faq: {
    title: "Preguntas",
    items: [
      { question: "¿Atienden sin cita?", answer: "Texto de ejemplo: aquí la barbería explica si recibe clientes sin turno." },
      { question: "¿Qué medios de pago reciben?", answer: "Texto de ejemplo: efectivo, transferencia o tarjeta, según el negocio." },
      { question: "¿Puedo cancelar mi turno?", answer: "Texto de ejemplo: aquí va la política de cancelación." },
    ],
  },
  contact: {
    title: "Separe su turno",
    text: "Escríbanos con el día y la hora que le sirven.",
    whatsapp: "570000000000",
    whatsappMessage: "Hola, quiero separar un turno en Don Ernesto.",
    phoneLabel: "+57 300 000 0000 (número de ejemplo)",
    address: "Barrio Granada, Cali (dirección de ejemplo)",
    hours: ["Lunes a sábado: 9:00 a. m. – 8:00 p. m.", "Domingos: cerrado"],
  },
  socials: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "TikTok", href: "https://tiktok.com/" },
  ],
  footer: { note: "Sitio de demostración hecho con Plantillas Noveka. Textos de ejemplo." },
};
