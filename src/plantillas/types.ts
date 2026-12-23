/**
 * Contrato de datos de un negocio para las Plantillas web.
 *
 * Regla: el estilo (estilos/*) nunca trae textos del negocio y el archivo de
 * datos (negocios/*) nunca trae estilos. Para usar una plantilla con otro
 * cliente basta con crear otro archivo en negocios/ con esta forma.
 */

export interface BrandColors {
  /** Color principal de la marca (botones, acentos). Hex #RRGGBB. */
  primary: string;
  /** Color del texto que va encima de `primary`. Debe cumplir contraste AA (4.5:1). */
  onPrimary: string;
  /** Color secundario opcional (detalles, fondos suaves). */
  secondary?: string;
}

export interface BusinessLogo {
  /** Ruta local en /public (ej. "/plantillas/logos/cliente.svg"). Si falta, se usan las iniciales. */
  src?: string;
  /** Texto corto para el logo tipográfico, ej. "SC". */
  initials: string;
  alt: string;
  /**
   * Logo que sube el visitante para probar la plantilla. Es un data URL que vive solo en la
   * sesión del navegador (nunca se sube a ningún servidor). Si existe, reemplaza a las iniciales.
   */
  customSrc?: string;
  /** Con logo propio: mostrar también el nombre del negocio junto al logo. */
  showName?: boolean;
}

export interface ServiceItem {
  name: string;
  description: string;
  /** Precio o rango como texto libre. Si es de ejemplo, escribirlo así: "Desde $00.000 (ejemplo)". */
  price?: string;
}

export interface ValuePoint {
  title: string;
  text: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  detail?: string;
  /** true = testimonio inventado para la demo. Se muestra con la etiqueta EJEMPLO. */
  isExample: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SocialLink {
  label: "Instagram" | "Facebook" | "TikTok" | "Google Maps" | "Sitio web";
  href: string;
}

export interface PlanItem {
  name: string;
  description: string;
  /** Precio total en pesos, solo número. */
  price: number;
  /** Cómo se cobra, ej. "al mes" o "por 6 sesiones". Siempre visible junto al precio. */
  period: string;
  /** Muestra además el precio por unidad (precio / count), ej. { count: 30, name: "día" }. */
  unit?: { count: number; name: string };
  features: string[];
  cta: string;
  /** El plan que el negocio recomienda. Va en el centro y más grande. */
  featured?: boolean;
}

export interface BusinessData {
  /** Identificador en minúsculas y con guiones, ej. "sonrisa-clara". */
  slug: string;
  /** true mientras los textos sean de ejemplo. Muestra el aviso de demo. */
  isDemo: boolean;
  name: string;
  /** Tipo de negocio en palabras simples, ej. "Clínica odontológica". */
  category: string;
  city: string;
  brand: BrandColors;
  logo: BusinessLogo;
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    /** Texto opcional del botón pequeño del encabezado. Si falta, cada estilo usa el suyo. */
    navCta?: string;
    /** Foto local opcional en /public. Si falta, cada estilo dibuja su propia ilustración. */
    image?: { src: string; alt: string };
  };
  /** Galería de fotos del negocio (opcional). Si falta, la sección no se dibuja. */
  gallery?: {
    title: string;
    /** Línea de crédito bajo la galería, ej. "Fotos de la ficha pública de Google Maps". */
    credit?: string;
    items: { src: string; alt: string }[];
  };
  valueProposition: {
    title: string;
    intro: string;
    points: ValuePoint[];
  };
  services: {
    title: string;
    intro: string;
    items: ServiceItem[];
  };
  /**
   * Tabla de planes (opcional). Tres planes reales del negocio, del más completo al más sencillo,
   * con el recomendado en el centro. No inventar planes, descuentos ni precios "antes".
   */
  plans?: {
    title: string;
    intro: string;
    /** Etiqueta del recomendado. "El más vendido" solo si el negocio tiene el dato. */
    featuredLabel?: string;
    items: PlanItem[];
  };
  testimonials: {
    title: string;
    items: Testimonial[];
  };
  faq: {
    title: string;
    items: FaqItem[];
  };
  contact: {
    title: string;
    text: string;
    /** Solo dígitos con indicativo de país, ej. "573001234567". */
    whatsapp: string;
    whatsappMessage: string;
    phoneLabel: string;
    address: string;
    hours: string[];
    email?: string;
  };
  socials: SocialLink[];
  footer: {
    note: string;
  };
}

export interface TemplateStyleMeta {
  slug: string;
  name: string;
  summary: string;
  mood: string;
  fonts: string;
  palette: { label: string; hex: string }[];
  bestFor: string[];
  /** Negocio de ejemplo con el que se muestra por defecto. */
  defaultBusiness: string;
}

export interface TemplateProps {
  data: BusinessData;
}
