import type { BusinessData } from "../types";

/** Negocio de ejemplo: restaurante de cocina vallecaucana. Todo el contenido es DEMO. */
export const fogonDelPenon: BusinessData = {
  slug: "fogon-del-penon",
  isDemo: true,
  name: "Fogón del Peñón",
  category: "Restaurante de cocina vallecaucana",
  city: "Cali",
  brand: { primary: "#A63A1F", onPrimary: "#FFFFFF", secondary: "#E9D9BF" },
  logo: { initials: "FP", alt: "Logo de Fogón del Peñón" },
  hero: {
    eyebrow: "Cocina del Valle · Edición de la casa",
    title: "El almuerzo de domingo, pero cualquier día de la semana.",
    subtitle:
      "Sancocho de gallina, aborrajados y champús hechos como en la casa de la abuela. Reserve su mesa o pida a domicilio por WhatsApp.",
    primaryCta: "Reservar mesa",
    secondaryCta: "Ver la carta",
    image: { src: "/ejemplos/arte/fogon-del-penon.webp", alt: "Ilustración de una olla de barro con sancocho, mazorca y yuca" },
  },
  valueProposition: {
    title: "Por qué volver",
    intro: "No somos el restaurante más grande del barrio. Somos el que cocina despacio.",
    points: [
      { title: "Fogón de leña", text: "Los caldos se hacen desde temprano y a fuego lento, sin atajos." },
      { title: "Mercado de la galería", text: "Compramos en la galería del barrio para que todo llegue fresco a la olla." },
      { title: "Mesa para todos", text: "Hay espacio para el almuerzo de trabajo y para la familia completa." },
    ],
  },
  services: {
    title: "La carta",
    intro: "Una muestra de la carta. Precios de ejemplo.",
    items: [
      { name: "Sancocho de gallina", description: "Con arroz, aguacate y ají de la casa.", price: "$XX.XXX (ejemplo)" },
      { name: "Aborrajados", description: "Maduro con queso, apanado y frito al momento.", price: "$XX.XXX (ejemplo)" },
      { name: "Arroz atollado", description: "Con cerdo, chorizo y papa amarilla.", price: "$XX.XXX (ejemplo)" },
      { name: "Champús", description: "Maíz, lulo, piña y canela. Bien frío.", price: "$X.XXX (ejemplo)" },
    ],
  },
  plans: {
    title: "Menús para grupos",
    intro: "Para celebrar en la mesa larga. Se reserva con dos días de anticipación.",
    items: [
      {
        name: "Banquete de la casa",
        description: "Para celebraciones de 20 personas.",
        price: 1490000,
        period: "por 20 personas",
        unit: { count: 20, name: "persona" },
        features: ["Tres entradas al centro", "Sancocho, arroz atollado y lechona", "Postre y café", "Mesa decorada"],
        cta: "Reservar banquete",
      },
      {
        name: "Almuerzo largo",
        description: "Para una familia o un equipo de 10.",
        price: 590000,
        period: "por 10 personas",
        unit: { count: 10, name: "persona" },
        features: ["Aborrajados para empezar", "Dos platos fuertes al centro", "Jarras de champús", "Café de la región"],
        cta: "Reservar almuerzo",
        featured: true,
      },
      {
        name: "Mesa de cuatro",
        description: "Para compartir sin escoger.",
        price: 199000,
        period: "por 4 personas",
        unit: { count: 4, name: "persona" },
        features: ["Una entrada", "Dos platos para compartir", "Bebida de la casa"],
        cta: "Reservar mesa",
      },
    ],
  },
  testimonials: {
    title: "Dicen en la mesa",
    items: [
      { quote: "El sancocho sabe a domingo en Jamundí. Volvimos la semana siguiente.", author: "Comensal de ejemplo", detail: "Almuerzo familiar", isExample: true },
      { quote: "Pedí a domicilio y llegó caliente. El ají se lo recomiendo a cualquiera.", author: "Comensal de ejemplo", detail: "Domicilio", isExample: true },
    ],
  },
  faq: {
    title: "Antes de venir",
    items: [
      { question: "¿Hay que reservar?", answer: "Texto de ejemplo: los fines de semana recomendamos reservar por WhatsApp." },
      { question: "¿Hacen domicilios?", answer: "Texto de ejemplo: aquí van los barrios a los que llega el domicilio y cómo pedir." },
      { question: "¿Tienen opciones sin carne?", answer: "Texto de ejemplo: aquí el restaurante cuenta qué platos vegetarianos ofrece." },
    ],
  },
  contact: {
    title: "Reserve o pida a domicilio",
    text: "Escríbanos y le confirmamos la mesa o el pedido.",
    whatsapp: "570000000000",
    whatsappMessage: "Hola, quiero reservar una mesa en Fogón del Peñón.",
    phoneLabel: "+57 300 000 0000 (número de ejemplo)",
    address: "Barrio El Peñón, Cali (dirección de ejemplo)",
    hours: ["Martes a domingo: 12:00 m. – 4:00 p. m.", "Viernes y sábado también de 7:00 p. m. – 10:00 p. m."],
  },
  socials: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "Google Maps", href: "https://maps.google.com/" },
  ],
  footer: { note: "Sitio de demostración hecho con Plantillas Noveka. Textos de ejemplo." },
};
