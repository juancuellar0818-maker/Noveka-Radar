import type { BusinessData } from "../types";

/** Negocio de ejemplo: panadería y café artesanal. Todo el contenido es DEMO. */
export const laEspiga: BusinessData = {
  slug: "la-espiga",
  isDemo: true,
  name: "La Espiga",
  category: "Panadería y café de barrio",
  city: "Cali",
  brand: { primary: "#9C4A26", onPrimary: "#FFFFFF", secondary: "#7C8B6A" },
  logo: { initials: "LE", alt: "Logo de Panadería La Espiga" },
  hero: {
    eyebrow: "Panadería de masa madre · San Antonio",
    title: "Pan del día, hecho a mano y sin afán.",
    subtitle:
      "Pandebono, pan de masa madre y café de origen caucano. Separe su pedido por WhatsApp y páselo a recoger calientico.",
    primaryCta: "Hacer un pedido",
    secondaryCta: "Ver qué hay hoy",
    image: { src: "/ejemplos/arte/la-espiga.webp", alt: "Ilustración de un pan de masa madre y dos pandebonos" },
  },
  valueProposition: {
    title: "Cómo trabajamos",
    intro: "Pocas cosas, bien hechas.",
    points: [
      { title: "Masa madre", text: "Dejamos fermentar la masa con calma. Por eso el pan dura más y cae mejor." },
      { title: "Ingredientes de cerca", text: "Harinas, quesos y café de productores de la región." },
      { title: "Horneado diario", text: "Lo que no se vende hoy no se vende mañana." },
    ],
  },
  services: {
    title: "Del horno",
    intro: "Lo de siempre. Precios de ejemplo.",
    items: [
      { name: "Pandebono", description: "Con queso costeño y almidón de yuca.", price: "$X.XXX (ejemplo)" },
      { name: "Pan de masa madre", description: "Corteza crocante y miga húmeda. Por encargo.", price: "$XX.XXX (ejemplo)" },
      { name: "Café filtrado", description: "Grano del Cauca, preparado en V60 o prensa.", price: "$X.XXX (ejemplo)" },
      { name: "Tortas por encargo", description: "Zanahoria, naranja o chocolate. Pida con un día.", price: "Se cotiza" },
    ],
  },
  plans: {
    title: "Pan en su puerta cada semana",
    intro: "Usted escoge el día y nosotros horneamos esa mañana. Puede pausar cuando viaje.",
    items: [
      {
        name: "Canasta de familia",
        description: "Para una casa donde se desayuna en grupo.",
        price: 189000,
        period: "al mes",
        unit: { count: 4, name: "semana" },
        features: ["Dos panes de masa madre por semana", "Docena de pandebonos", "Una libra de café al mes"],
        cta: "Pedir la de familia",
      },
      {
        name: "Canasta de la semana",
        description: "Pan fresco para dos o tres personas.",
        price: 99000,
        period: "al mes",
        unit: { count: 4, name: "semana" },
        features: ["Un pan de masa madre por semana", "Seis pandebonos", "Domicilio incluido en el barrio"],
        cta: "Pedir la semanal",
        featured: true,
      },
      {
        name: "Canasta pequeña",
        description: "Para probar o para una sola persona.",
        price: 59000,
        period: "al mes",
        unit: { count: 4, name: "semana" },
        features: ["Medio pan de masa madre por semana", "Se recoge en la panadería"],
        cta: "Pedir la pequeña",
      },
    ],
  },
  testimonials: {
    title: "Vecinos que pasan por aquí",
    items: [
      { quote: "El pandebono sale a las siete y a las ocho ya no hay. Toca madrugar.", author: "Vecina de ejemplo", detail: "Clienta de la mañana", isExample: true },
      { quote: "El pan de masa madre me dura toda la semana.", author: "Vecino de ejemplo", detail: "Pedido semanal", isExample: true },
    ],
  },
  faq: {
    title: "Preguntas",
    items: [
      { question: "¿Puedo encargar para recoger?", answer: "Texto de ejemplo: aquí la panadería explica con cuánta anticipación pedir." },
      { question: "¿Tienen opciones sin gluten?", answer: "Texto de ejemplo: aquí el negocio cuenta qué opciones tiene." },
      { question: "¿Hacen domicilios?", answer: "Texto de ejemplo: aquí van los barrios y el horario de domicilios." },
    ],
  },
  contact: {
    title: "Haga su pedido",
    text: "Escríbanos qué quiere y a qué hora pasa. Se lo dejamos listo.",
    whatsapp: "570000000000",
    whatsappMessage: "Hola, quiero hacer un pedido en La Espiga.",
    phoneLabel: "+57 300 000 0000 (número de ejemplo)",
    address: "Barrio San Antonio, Cali (dirección de ejemplo)",
    hours: ["Lunes a sábado: 6:30 a. m. – 7:00 p. m.", "Domingos: 7:00 a. m. – 1:00 p. m."],
  },
  socials: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "Google Maps", href: "https://maps.google.com/" },
  ],
  footer: { note: "Sitio de demostración hecho con Plantillas Noveka. Textos de ejemplo." },
};
