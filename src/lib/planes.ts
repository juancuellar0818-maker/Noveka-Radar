/**
 * Planes de Noveka en un solo lugar: los usan la landing y el formulario de citas.
 * Precios en pesos colombianos. Para cambiar un precio, edita solo este archivo.
 *
 * El orden importa: va del más completo al más sencillo para que el primer precio que se
 * lee sea el real más alto. No se agregan planes "señuelo" ni precios "antes/ahora" falsos.
 */

export interface Plan {
  id: "premium" | "avanzado" | "basico";
  name: string;
  /** Precio de entrada, el que se muestra grande. */
  price: number;
  /** Texto antes del precio, ej. "Desde". */
  prefix?: string;
  /** Lo que se debe saber del cobro. Siempre visible junto al precio. */
  billing: string;
  delivery: string;
  forWho: string;
  features: string[];
  cta: string;
  featured?: boolean;
}

export const PLANES: Plan[] = [
  {
    id: "premium",
    name: "Premium",
    price: 4990000,
    prefix: "Desde",
    billing: "Más una mensualidad de soporte y consumo de IA, que se cotiza aparte.",
    delivery: "3 a 4 semanas",
    forWho: "Para empresas con varias sedes o tienda en línea.",
    features: [
      "Todo lo del plan Avanzado",
      "El asistente atiende WhatsApp, Instagram y la web, con tu inventario y tus precios",
      "Seguimientos automáticos a las 24 y 72 horas",
      "Cotizaciones en PDF y conexión con tu facturación",
      "Tablero con las cifras de ventas",
    ],
    cta: "Cotizar Premium",
  },
  {
    id: "avanzado",
    name: "Avanzado",
    price: 2790000,
    prefix: "Desde",
    billing: "Pago único. Llega hasta $3.490.000 según el catálogo y las integraciones.",
    delivery: "10 a 15 días",
    forWho: "Para clínicas, tiendas y restaurantes que reciben muchos mensajes al día.",
    features: [
      "Todo lo del plan Básico, con varias páginas o catálogo que tú mismo editas",
      "Asistente con IA que contesta WhatsApp y la web a cualquier hora",
      "Citas y cotizaciones que se agendan solas",
      "CRM con cada cliente y alertas para tu equipo",
    ],
    cta: "Elegir Avanzado",
    featured: true,
  },
  {
    id: "basico",
    name: "Básico",
    price: 1490000,
    billing: "Pago único. El mantenimiento es opcional.",
    delivery: "4 a 7 días",
    forWho: "Para negocios que todavía no tienen página web.",
    features: [
      "Página web de hasta 4 secciones",
      "Se ve bien en celular y computador, y lista para aparecer en Google",
      "Botones a WhatsApp con el mensaje ya escrito",
      "Formulario conectado a tu agenda y tu correo",
      "Dominio propio y certificado de seguridad",
    ],
    cta: "Elegir Básico",
  },
];

/** Qué incluye cada plan, fila por fila: [Premium, Avanzado, Básico]. */
export const COMPARATIVO: { label: string; values: [boolean | string, boolean | string, boolean | string] }[] = [
  { label: "Página web", values: ["Varias páginas", "Varias páginas", "4 secciones"] },
  { label: "WhatsApp contesta solo", values: [true, true, false] },
  { label: "Citas automáticas", values: [true, true, false] },
  { label: "CRM de clientes", values: [true, true, false] },
  { label: "Instagram conectado", values: [true, false, false] },
  { label: "Cotizaciones en PDF", values: [true, false, false] },
  { label: "Tablero de ventas", values: [true, false, false] },
];

export function formatCOP(n: number): string {
  return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Precio repartido en 365 días, redondeado a la centena. Se muestra siempre junto al precio total. */
export function porDia(price: number): string {
  return formatCOP(Math.round(price / 365 / 100) * 100);
}

/** Texto que se guarda en la cita (appointments.plan_selected). */
export function planLabel(p: Plan): string {
  return `Plan Noveka ${p.name} (${p.prefix ? p.prefix.toLowerCase() + " " : ""}${formatCOP(p.price)} COP)`;
}

export const ASESORIA_LABEL = "Diagnóstico / Asesoría a la medida";
