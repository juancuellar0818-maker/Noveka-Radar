/** Conversaciones de ejemplo de la demo de la landing. Negocios, nombres y datos ficticios. */

export type Sector = "clinica" | "tienda" | "restaurante";
export type Tema = "cita" | "precio" | "ubicacion";

export interface Registro {
  nombre: string;
  canal: string;
  pidio: string;
  sigue: string;
}

export interface Conversacion {
  /** Texto del botón y primer mensaje del cliente. */
  pregunta: string;
  /** Turnos alternados: empieza respondiendo el asistente. */
  turnos: string[];
  registro: Registro;
}

export const TEMAS: Tema[] = ["cita", "precio", "ubicacion"];

export const SECTORES: Record<Sector, { tab: string; negocio: string; temas: Record<Tema, Conversacion> }> = {
  clinica: {
    tab: "Clínica",
    negocio: "Clínica Dental Sonrisa",
    temas: {
      cita: {
        pregunta: "Buenas noches, ¿tienen cita para mañana?",
        turnos: [
          "¡Hola! Sí. Mañana hay espacio a las 10:30 a. m. y a las 3:00 p. m. ¿Cuál te sirve?",
          "La de las 3",
          "Listo, quedó separada para mañana a las 3:00 p. m. Te esperamos en Granada.",
        ],
        registro: { nombre: "Valentina Ríos", canal: "WhatsApp", pidio: "Cita de valoración", sigue: "Mañana, 3:00 p. m." },
      },
      precio: {
        pregunta: "¿Cuánto vale un blanqueamiento?",
        turnos: [
          "Depende de cómo estén tus dientes, por eso primero hacemos una valoración de 30 minutos. ¿Te separo una?",
          "Sí, el jueves",
          "Quedó para el jueves a las 11:00 a. m. Ese día te dan el valor por escrito.",
        ],
        registro: { nombre: "Julián Paredes", canal: "Instagram", pidio: "Precio de blanqueamiento", sigue: "Jueves, 11:00 a. m." },
      },
      ubicacion: {
        pregunta: "¿Dónde quedan y a qué hora abren?",
        turnos: [
          "Estamos en el barrio Granada. Abrimos de lunes a viernes, de 8:00 a. m. a 6:00 p. m. ¿Te mando el mapa?",
          "Sí, gracias",
          "Ahí va. Si quieres llegar con cita, dime el día y te la separo.",
        ],
        registro: { nombre: "Camila Restrepo", canal: "WhatsApp", pidio: "Dirección y horario", sigue: "Ofrecerle cita" },
      },
    },
  },
  tienda: {
    tab: "Tienda",
    negocio: "Boutique Urbana",
    temas: {
      cita: {
        pregunta: "¿Me pueden apartar el vestido verde en M?",
        turnos: [
          "¡Claro! Queda uno en talla M. Te lo aparto hasta mañana a las 6:00 p. m. ¿A nombre de quién?",
          "Sofía Herrera",
          "Listo, Sofía. Ya está apartado, pásate mañana cuando quieras.",
        ],
        registro: { nombre: "Sofía Herrera", canal: "Instagram", pidio: "Vestido verde, talla M", sigue: "Lo recoge mañana" },
      },
      precio: {
        pregunta: "¿Me mandas el catálogo con precios?",
        turnos: [
          "¡Hola! Aquí tienes el catálogo de esta temporada. ¿Buscas algo para ti o para regalo?",
          "Un regalo para mi mamá",
          "Te marqué tres opciones que salen mucho para regalo. Dime cuál te gusta y te digo tallas.",
        ],
        registro: { nombre: "Mateo Silva", canal: "WhatsApp", pidio: "Catálogo, busca regalo", sigue: "Confirmar talla" },
      },
      ubicacion: {
        pregunta: "¿Hacen envíos a Pasto?",
        turnos: [
          "Sí, enviamos a todo el país. A Pasto tarda entre 2 y 3 días hábiles. ¿Qué prenda te interesa?",
          "La chaqueta de jean",
          "Perfecto. ¿Qué talla usas? Con eso te digo si la tenemos y te paso el valor del envío.",
        ],
        registro: { nombre: "Daniela Ortiz", canal: "WhatsApp", pidio: "Chaqueta, envío a Pasto", sigue: "Preguntar la talla" },
      },
    },
  },
  restaurante: {
    tab: "Restaurante",
    negocio: "Brasa y Leña",
    temas: {
      cita: {
        pregunta: "¿Tienen mesa para 6 mañana en la noche?",
        turnos: [
          "¡Hola! Sí, a las 7:00 y a las 8:30 p. m. ¿Cuál prefieres?",
          "8:30, es un cumpleaños",
          "Reservada para 6 a las 8:30 p. m. Le aviso al equipo que es un cumpleaños.",
        ],
        registro: { nombre: "Felipe Castro", canal: "WhatsApp", pidio: "Mesa para 6, cumpleaños", sigue: "Mañana, 8:30 p. m." },
      },
      precio: {
        pregunta: "¿Manejan menú para grupos de empresa?",
        turnos: [
          "Sí, para grupos desde 10 personas. ¿Cuántos serían y para qué día?",
          "25, el próximo viernes",
          "Anotado: 25 personas, viernes. Mañana a primera hora te llega la propuesta con precios.",
        ],
        registro: { nombre: "Diana Salazar", canal: "Página web", pidio: "Almuerzo para 25", sigue: "Enviar propuesta" },
      },
      ubicacion: {
        pregunta: "¿Todavía están abiertos?",
        turnos: [
          "Ya cerramos por hoy. Mañana abrimos desde las 12:00 m. ¿Quieres dejar una reserva?",
          "Sí, para 2 a la 1",
          "Lista tu mesa para 2, mañana a la 1:00 p. m. ¡Te esperamos!",
        ],
        registro: { nombre: "Jorge Ramírez", canal: "WhatsApp", pidio: "Mesa para 2", sigue: "Mañana, 1:00 p. m." },
      },
    },
  },
};
