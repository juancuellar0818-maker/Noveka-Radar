import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/site";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = {
  title: "Las 6 piezas de un WhatsApp que vende | Noveka",
  description:
    "Checklist gratis para dueños de negocio: revisa si tu WhatsApp entiende, cotiza, agenda, hace seguimiento y guarda a cada cliente.",
  alternates: { canonical: "/recursos/whatsapp-que-vende" },
};

const PIEZAS = [
  {
    titulo: "Entiende lo que le escriben, le dicen o le muestran",
    intro:
      'Tu cliente no escribe "1 para ventas". Escribe "¿tienen el cargador del Samsung?", manda un audio o una foto de la pieza rota.',
    items: [
      "Responde a mensajes escritos como los escribe la gente, sin menús de números.",
      "Entiende audios y fotos, o al menos sabe pedir el dato que falta.",
    ],
  },
  {
    titulo: "Solo dice lo que hay en tu catálogo",
    intro: "Un asistente que inventa un precio te mete en un problema con el cliente.",
    items: [
      "Tiene tu catálogo real: productos o servicios, precios y disponibilidad.",
      "Cuando algo no está en el catálogo, lo dice y no se lo inventa.",
      "Alguien actualiza ese catálogo cuando cambian los precios.",
    ],
  },
  {
    titulo: "Agenda o toma el pedido sin salir del chat",
    intro:
      'Cada paso extra ("llámame", "entra a este link", "escríbele a otro número") es un cliente menos.',
    items: [
      "Puede agendar la cita o tomar el pedido ahí mismo.",
      "Confirma lo que quedó (fecha, hora, productos, dirección).",
    ],
  },
  {
    titulo: 'Hace seguimiento al que dijo "lo pienso"',
    intro: "La mayoría no compra en el primer mensaje. Sin seguimiento, esa venta se pierde sola.",
    items: [
      "Vuelve a escribir al cliente que no respondió, en un plazo que tú defines.",
      "Pasadas 24 horas desde el último mensaje del cliente, usa plantillas aprobadas por WhatsApp (es la regla de WhatsApp Business para escribir primero).",
    ],
  },
  {
    titulo: "Te pasa la conversación cuando toca",
    intro: "Un pedido grande, una queja o una pregunta rara no la debe decidir un bot.",
    items: [
      "Sabe en qué casos parar y avisarte.",
      "Te entrega la conversación con un resumen de lo que el cliente quiere.",
      "Deja de contestar mientras tú atiendes.",
    ],
  },
  {
    titulo: "Guarda cada cliente en un tablero",
    intro: "Si todo vive en el chat, en un mes nadie sabe quién preguntó qué.",
    items: [
      "Cada conversación queda como un contacto: qué pidió y en qué etapa va.",
      "Ves en un solo lugar quién está esperando respuesta, quién cotizó y quién compró.",
    ],
  },
];

export default function RecursoWhatsappPage() {
  const wa = whatsappLink(
    "Hola, vi la checklist de las 6 piezas de un WhatsApp que vende y quiero un diagnóstico."
  );

  return (
    <main className="min-h-screen noveka-ambient-bg text-[#F8FAFC] print:bg-white print:text-black">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        <Link
          href="/"
          className="print:hidden inline-flex items-center min-h-[44px] text-sm text-[#60A5FA] hover:text-white"
        >
          ← Noveka
        </Link>

        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
            Checklist gratis
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Las 6 piezas de un WhatsApp que vende
          </h1>
          <p className="text-base text-[#94A3B8] print:text-neutral-700 leading-relaxed">
            Marca cada pieza que tu WhatsApp ya tiene hoy. Si te faltan dos o más, ahí se te están
            yendo clientes.
          </p>
          <PrintButton />
        </header>

        <ol className="space-y-5">
          {PIEZAS.map((pieza, i) => (
            <li
              key={pieza.titulo}
              className="liquid-glass-bevel rounded-3xl p-5 sm:p-6 space-y-3 print:border print:border-neutral-300 print:bg-transparent break-inside-avoid"
            >
              <h2 className="text-lg font-bold">
                <span className="text-[#60A5FA]">{i + 1}.</span> {pieza.titulo}
              </h2>
              <p className="text-sm text-[#94A3B8] print:text-neutral-700 leading-relaxed">
                {pieza.intro}
              </p>
              <ul className="space-y-2">
                {pieza.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 h-5 w-5 shrink-0 rounded-md border border-white/40 print:border-neutral-500"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <section className="liquid-glass-bevel rounded-3xl p-5 sm:p-6 space-y-3 print:border print:border-neutral-300 print:bg-transparent break-inside-avoid">
          <h2 className="text-lg font-bold">¿Te faltan piezas?</h2>
          <p className="text-sm text-[#94A3B8] print:text-neutral-700 leading-relaxed">
            En Noveka armamos estas piezas para negocios locales en Colombia: web, asistente de
            WhatsApp con IA y CRM. Escríbenos al {WHATSAPP_DISPLAY} y agendamos un diagnóstico de 20
            minutos.
          </p>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="print:hidden btn-sapphire glass-sheen inline-flex items-center justify-center gap-2 rounded-2xl px-6 min-h-[52px] text-sm font-semibold text-white"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Escribir por WhatsApp</span>
          </a>
        </section>
      </div>
    </main>
  );
}
