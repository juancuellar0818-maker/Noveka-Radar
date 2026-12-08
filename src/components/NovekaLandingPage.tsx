"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bot,
  CheckCircle2,
  ChevronDown,
  Globe,
  Layers,
  Lock,
  MessageCircle,
  MousePointerClick,
  PlayCircle,
  RotateCcw,
  Send,
  Workflow,
} from "lucide-react";
import { AppointmentModal } from "./AppointmentModal";
import { WebExamplesSection } from "./WebExamplesSection";
import { whatsappLink } from "@/lib/site";
import {
  DiamondFacetIcon,
  DiamondSparkMark,
  HeroDiamondBackdrop,
} from "./DiamondAccents";

type DemoSector = "clinica" | "tienda" | "restaurante";
type ScenarioType = "cita" | "cotizacion" | "disponibilidad";

interface ChatMessage {
  id: string;
  sender: "ai" | "client";
  htmlText?: string;
  text: string;
  meta: string;
}

interface CrmRow {
  id: string;
  leadName: string;
  leadPhone: string;
  crmAction: string;
  crmStage: string;
  dealValue: number;
  isNew?: boolean;
}

interface SectorScenario {
  userMsg: string;
  aiMsg: string;
  leadName: string;
  leadPhone: string;
  crmAction: string;
  crmStage: string;
  dealValue: number;
}

const SECTOR_DATA: Record<
  DemoSector,
  {
    bizName: string;
    scenarios: Record<ScenarioType, SectorScenario>;
  }
> = {
  clinica: {
    bizName: "Clínica Dental Sonrisa Cali",
    scenarios: {
      cita: {
        userMsg: "Hola, quiero agendar una cita de valoración para mañana.",
        aiMsg: "¡Con gusto! 🦷 Tenemos disponibilidad mañana en nuestra sede principal a las 10:30 AM o 3:00 PM. Ya reservé el espacio tentativo en Google Calendar. ¿Me confirmas tu nombre completo para enviarte el pase?",
        leadName: "Valentina Ríos",
        leadPhone: "+57 318 640 • WhatsApp",
        crmAction: "Cita agendada (Google Cal)",
        crmStage: "Cita Confirmada",
        dealValue: 380000,
      },
      cotizacion: {
        userMsg: "Me envían precios y catálogo de diseño de sonrisa por favor.",
        aiMsg: "¡Claro que sí! ✨ Nuestro Diseño de Sonrisa en resina de alta estética inicia desde $1.200.000 COP (incluye valoración y limpieza). Te envié el brochure PDF por aquí. ¿Deseas separar tu valoración sin costo?",
        leadName: "Julián Paredes",
        leadPhone: "+57 312 904 • WhatsApp",
        crmAction: "Cotización PDF enviada",
        crmStage: "Cotizado • Follow-up 24h",
        dealValue: 1200000,
      },
      disponibilidad: {
        userMsg: "¿Tienen disponibilidad hoy y dónde quedan ubicados?",
        aiMsg: "Estamos atendiendo hoy hasta las 6:30 PM en Barrio Granada, Calle 15N #8-42 📍. Si vienes hoy te obsequiamos el diagnóstico digital. ¿Te envío la ubicación exacta en Google Maps?",
        leadName: "Camila Restrepo",
        leadPhone: "+57 301 775 • WhatsApp",
        crmAction: "Ubicación y horario enviados",
        crmStage: "Interesado Activo",
        dealValue: 250000,
      },
    },
  },
  tienda: {
    bizName: "UrbanStyle Boutique Colombia",
    scenarios: {
      cita: {
        userMsg: "Hola, quiero apartar unas prendas para medirlas hoy en tienda.",
        aiMsg: "¡Perfecto! 🛍️ Nuestros asesores en tienda ya recibieron tu solicitud. ¿Qué referencias o tallas deseas que te dejemos listas en el probador VIP?",
        leadName: "Sofía Herrera",
        leadPhone: "+57 314 229 • Instagram DM",
        crmAction: "Reserva en probador creada",
        crmStage: "Visita Agendada",
        dealValue: 320000,
      },
      cotizacion: {
        userMsg: "Me envían precios y catálogo de la nueva colección por favor.",
        aiMsg: "¡Aquí tienes! 🔥 Acabo de enviarte nuestro Catálogo Interactivo 2026 con precios al detal y al por mayor. Hacemos envíos contraentrega a toda Colombia. ¿Buscas alguna talla en especial?",
        leadName: "Mateo Silva",
        leadPhone: "+57 311 508 • WhatsApp",
        crmAction: "Catálogo + Link de Pago",
        crmStage: "Cotizado • Cierre Rápido",
        dealValue: 540000,
      },
      disponibilidad: {
        userMsg: "¿Tienen disponibilidad hoy y hacen envíos nacionales?",
        aiMsg: "¡Sí! Tenemos stock inmediato en todas las tallas y despachamos hoy mismo por Servientrega/Interrapidísimo 📦 (entrega en 24-48h). ¿A qué ciudad te lo enviamos?",
        leadName: "Daniela Ortiz",
        leadPhone: "+57 320 881 • WhatsApp",
        crmAction: "Consulta inventario resuelta",
        crmStage: "Listo para Pago",
        dealValue: 290000,
      },
    },
  },
  restaurante: {
    bizName: "Brasa & Leña Parrilla Gourmet",
    scenarios: {
      cita: {
        userMsg: "Hola, quiero reservar una mesa para 6 personas mañana en la noche.",
        aiMsg: "¡Será un placer recibirlos! 🥩 Tenemos mesa disponible mañana a las 8:00 PM en zona terraza. Ya quedó bloqueada en el sistema. ¿Celebran alguna ocasión especial?",
        leadName: "Felipe Castro",
        leadPhone: "+57 317 992 • WhatsApp",
        crmAction: "Reserva 6 pax confirmada",
        crmStage: "Reserva Lista",
        dealValue: 420000,
      },
      cotizacion: {
        userMsg: "Me envían carta de precios y paquetes para eventos empresariales.",
        aiMsg: "¡Con mucho gusto! 🍷 Te comparto nuestro menú ejecutivo y paquetes para grupos desde $45.000 COP por persona. Un asesor de eventos ya recibió tus datos en el CRM.",
        leadName: "Diana Salazar",
        leadPhone: "+57 310 334 • Web + WA",
        crmAction: "Propuesta evento enviada",
        crmStage: "Cotización Corporativa",
        dealValue: 1800000,
      },
      disponibilidad: {
        userMsg: "¿Tienen domicilios disponibles ahora y dónde quedan?",
        aiMsg: "¡Estamos abiertos y despachando domicilios en menos de 35 minutos! 🛵 Puedes pedir directo en nuestro menú digital con 10% OFF en tu primera orden.",
        leadName: "Jorge Ramírez",
        leadPhone: "+57 316 112 • WhatsApp",
        crmAction: "Link pedido enviado",
        crmStage: "Pedido en Curso",
        dealValue: 110000,
      },
    },
  },
};

const INITIAL_CRM_ROWS: CrmRow[] = [
  {
    id: "init-1",
    leadName: "Laura Gómez",
    leadPhone: "+57 315 892 • WhatsApp",
    crmAction: "Cita agendada (Google Cal)",
    crmStage: "Demo / Cita Lista",
    dealValue: 450000,
  },
  {
    id: "init-2",
    leadName: "Carlos Mendoza",
    leadPhone: "+57 300 411 • Web + WA",
    crmAction: "Catálogo PDF enviado",
    crmStage: "En Seguimiento 24h",
    dealValue: 1200000,
  },
];

function formatCOPShort(num: number): string {
  return "$" + num.toLocaleString("es-CO");
}

export function NovekaLandingPage() {
  // Interactive Simulator State
  const [sector, setSector] = useState<DemoSector>("clinica");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-0",
      sender: "ai",
      text: `¡Hola! 👋 Bienvenido a ${SECTOR_DATA.clinica.bizName}. Soy tu asistente virtual 24/7. ¿En qué puedo ayudarte hoy?`,
      meta: "Ahora • Automatizado por Noveka",
    },
  ]);
  const [leadsCount, setLeadsCount] = useState(14);
  const [actionsCount, setActionsCount] = useState(8);
  const [pipelineTotal, setPipelineTotal] = useState(4850000);
  const [crmRows, setCrmRows] = useState<CrmRow[]>(INITIAL_CRM_ROWS);
  const [lastEventText, setLastEventText] = useState(
    "Motor n8n + Supabase en espera de nueva interacción..."
  );

  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // ROI Calculator State
  const [dailyMessages, setDailyMessages] = useState(25);
  const [avgTicket, setAvgTicket] = useState(180000);
  const [lossRatePct, setLossRatePct] = useState(30);

  // Appointment Modal State
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(
    "Plan Noveka Avanzado ($2.8M - $3.5M COP)"
  );

  const openQuoteModal = (planName: string) => {
    setSelectedPlan(planName);
    setIsQuoteOpen(true);
  };

  const handleSmoothScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = prefersReduced ? "auto" : "smooth";

    if (sectionId === "top") {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior, block: "start" });
    }
  };

  const handleSectorChange = (nextSector: DemoSector) => {
    setSector(nextSector);
    setMessages([
      {
        id: `welcome-${nextSector}-${Date.now()}`,
        sender: "ai",
        text: `¡Hola! 👋 Bienvenido a ${SECTOR_DATA[nextSector].bizName}. Soy tu asistente virtual 24/7. ¿En qué puedo ayudarte hoy?`,
        meta: "Ahora • Automatizado por Noveka",
      },
    ]);
  };

  const handleResetChat = () => {
    handleSectorChange(sector);
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 30);
  };

  const triggerScenario = (type: ScenarioType) => {
    const scenario = SECTOR_DATA[sector].scenarios[type];
    const nowId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    setMessages((prev) => [
      ...prev,
      {
        id: `client-${nowId}`,
        sender: "client",
        text: scenario.userMsg,
        meta: "Cliente • Leído ✓✓",
      },
    ]);
    scrollToBottom();

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${nowId}`,
          sender: "ai",
          text: scenario.aiMsg,
          meta: "Respondido en 1.4s • Registrado en CRM",
        },
      ]);
      scrollToBottom();

      setLeadsCount((c) => c + 1);
      setActionsCount((c) => c + 1);
      setPipelineTotal((v) => v + scenario.dealValue);
      setCrmRows((prev) => [
        {
          id: `row-${nowId}`,
          leadName: scenario.leadName,
          leadPhone: scenario.leadPhone,
          crmAction: scenario.crmAction,
          crmStage: scenario.crmStage,
          dealValue: scenario.dealValue,
          isNew: true,
        },
        ...prev.slice(0, 3),
      ]);
      setLastEventText(
        `Último evento: ${scenario.leadName} capturado vía IA (${formatCOPShort(
          scenario.dealValue
        )})`
      );
    }, 450);
  };

  const roiStats = useMemo(() => {
    const lossRate = lossRatePct / 100;
    const monthlyLeads = dailyMessages * 26;
    const lostOpportunities = monthlyLeads * lossRate * 0.25;
    const monthlyLossCOP = Math.round(lostOpportunities * avgTicket);
    const monthlyGainCOP = Math.round(monthlyLossCOP * 0.5);
    const paybackDays =
      monthlyGainCOP > 0
        ? Math.max(4, Math.min(90, Math.round((3000000 / monthlyGainCOP) * 30)))
        : 30;

    return {
      monthlyLossCOP,
      monthlyGainCOP,
      paybackDays,
    };
  }, [dailyMessages, avgTicket, lossRatePct]);

  return (
    <div className="min-h-screen w-full overflow-x-clip noveka-ambient-bg text-[#F8FAFC] relative selection:bg-[#3B82F6] selection:text-white">
      {/* Ambient Radial Orbs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-24 left-[12%] h-[380px] w-[520px] rounded-full bg-[#1D4ED8]/15 blur-[130px]" />
        <div className="absolute top-[25%] right-[10%] h-[340px] w-[460px] rounded-full bg-[#3B82F6]/12 blur-[130px]" />
      </div>

      {/* 1. NAVBAR FIJA LIQUID GLASS */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[#05070B]/78 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2 sm:gap-3">
          {/* Logo Minimalista Noveka */}
          <a
            href="#"
            onClick={(e) => handleSmoothScroll(e, "top")}
            className="flex items-center gap-2.5 sm:gap-3 group shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#3B82F6] flex items-center justify-center shadow-[0_6px_22px_-4px_rgba(59,130,246,0.55)] border border-white/25 group-hover:scale-105 transition-transform duration-300 ease-apple">
              <svg
                className="w-5 h-5 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 19V5l14 14V5" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#F8FAFC] leading-none">
                Noveka
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#60A5FA] font-semibold mt-1">
                AI &amp; Web Systems
              </span>
            </div>
          </a>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-[#94A3B8] whitespace-nowrap">
            <a
              href="#soluciones"
              onClick={(e) => handleSmoothScroll(e, "soluciones")}
              className="hover:text-[#F8FAFC] transition-colors duration-300 ease-apple"
            >
              Soluciones
            </a>
            <a
              href="#ejemplos-web"
              onClick={(e) => handleSmoothScroll(e, "ejemplos-web")}
              className="hover:text-[#F8FAFC] transition-colors duration-300 ease-apple"
            >
              Ejemplos de web
            </a>
            <a
              href="#demo-interactiva"
              onClick={(e) => handleSmoothScroll(e, "demo-interactiva")}
              className="hover:text-[#F8FAFC] transition-colors duration-300 ease-apple flex items-center gap-1.5"
            >
              <span className="w-2 h-2 rounded-full bg-[#3B82F6] animate-pulse shadow-[0_0_8px_#3B82F6]" />
              Demo Interactiva
            </a>
            <a
              href="#calculadora-roi"
              onClick={(e) => handleSmoothScroll(e, "calculadora-roi")}
              className="hover:text-[#F8FAFC] transition-colors duration-300 ease-apple"
            >
              Calculadora ROI
            </a>
            <a
              href="#planes"
              onClick={(e) => handleSmoothScroll(e, "planes")}
              className="hover:text-[#F8FAFC] transition-colors duration-300 ease-apple"
            >
              Planes y Precios
            </a>
          </nav>

          {/* Actions: Acceso Aliados Noveka + Agendar Demo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/aliados"
              className="glass-sheen inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2.5 min-h-[40px] rounded-xl bg-white/[0.05] hover:bg-blue-500/15 border border-white/15 hover:border-blue-400/50 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-all duration-300 ease-apple"
            >
              <Lock className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
              <span className="hidden sm:inline">Aliados Noveka</span>
              <span className="sm:hidden">Aliados</span>
            </Link>

            <button
              type="button"
              onClick={() =>
                openQuoteModal("Plan Noveka Avanzado ($2.8M - $3.5M COP)")
              }
              className="btn-sapphire glass-sheen px-3.5 sm:px-5 py-2.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <span className="hidden sm:inline">Agendar Demo / Cotizar</span>
              <span className="sm:hidden">Agendar</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="relative z-10 pt-24 sm:pt-28 pb-20">
        {/* 2. HERO SECTION */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20 lg:pt-16 lg:pb-24 overflow-hidden">
          <HeroDiamondBackdrop />

          <div className="relative text-center max-w-4xl mx-auto">
            {/* Pill Badge con acento de Diamante Facetado */}
            <div className="reveal-up reveal-delay-1 inline-flex max-w-full flex-wrap justify-center items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full liquid-glass-bevel glass-sheen text-[11px] sm:text-xs font-medium text-[#93C5FD] mb-7 sm:mb-8 shadow-[0_8px_28px_-8px_rgba(59,130,246,0.35)]">
              <DiamondFacetIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="tracking-wide leading-snug">
                Infraestructura Digital y Automatización B2B en Colombia
              </span>
              <DiamondSparkMark className="w-2.5 h-2.5 shrink-0 opacity-80 hidden sm:inline-block" />
            </div>

            <h1 className="reveal-up reveal-delay-2 text-[34px] sm:text-5xl lg:text-[64px] font-extrabold tracking-[-0.03em] text-[#F8FAFC] leading-[1.08] sm:leading-[1.06] mb-5 sm:mb-6">
              Convierte tu negocio en una <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-[#F8FAFC] via-[#93C5FD] to-[#3B82F6] bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(59,130,246,0.28)]">
                máquina de ventas 24/7
              </span>
            </h1>

            <p className="reveal-up reveal-delay-3 text-[15px] sm:text-lg lg:text-[19px] text-[#94A3B8] max-w-2xl mx-auto leading-relaxed mb-9 sm:mb-10">
              Deja de perder clientes por responder tarde en WhatsApp o no tener
              presencia web profesional. Integramos{" "}
              <strong className="text-[#F8FAFC] font-semibold">
                Web de Alta Conversión + Agentes IA + CRM Centralizado
              </strong>{" "}
              en tiempo récord.
            </p>

            {/* Hero Actions */}
            <div className="reveal-up reveal-delay-4 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4">
              <a
                href="#demo-interactiva"
                onClick={(e) => handleSmoothScroll(e, "demo-interactiva")}
                className="w-full sm:w-auto btn-sapphire glass-sheen px-7 sm:px-8 py-4 min-h-[52px] rounded-2xl text-sm sm:text-base font-semibold text-white flex items-center justify-center gap-2.5"
              >
                <PlayCircle className="w-5 h-5" />
                <span>Probar Demo en Vivo</span>
              </a>
              <a
                href="#planes"
                onClick={(e) => handleSmoothScroll(e, "planes")}
                className="w-full sm:w-auto liquid-glass-bevel glass-sheen px-7 sm:px-8 py-4 min-h-[52px] rounded-2xl text-sm sm:text-base font-semibold text-slate-200 hover:text-white flex items-center justify-center gap-2"
              >
                <span>Ver Planes y Precios</span>
                <ChevronDown className="w-4 h-4 text-[#60A5FA]" />
              </a>
            </div>

            <p className="reveal-up reveal-delay-5 mt-6 text-sm text-[#94A3B8]">
              ¿Quieres ver cómo se vería tu web?{" "}
              <a
                href="#ejemplos-web"
                onClick={(e) => handleSmoothScroll(e, "ejemplos-web")}
                className="inline-flex items-center min-h-[44px] font-semibold text-[#60A5FA] underline underline-offset-4 hover:text-[#93C5FD]"
              >
                Mira los ejemplos
              </a>
            </p>

            {/* Trust Metrics Bar */}
            <div className="reveal-up reveal-delay-5 grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
              {[
                {
                  value: "24/7",
                  label: "Atención automática en WhatsApp",
                  accent: false,
                },
                {
                  value: "1 solo equipo",
                  label: "Web, IA y CRM integrados",
                  accent: true,
                },
                {
                  value: "4 a 7 días",
                  label: "Despliegue web inicial",
                  accent: false,
                },
                {
                  value: "Cali",
                  label: "Equipo local, soporte remoto en toda Colombia",
                  accent: true,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="liquid-glass-bevel glass-sheen rounded-2xl p-5 text-center relative group"
                >
                  <DiamondSparkMark className="w-2.5 h-2.5 absolute top-3.5 right-3.5 opacity-45 group-hover:opacity-100 transition-opacity duration-300" />
                  <div
                    className={`text-2xl sm:text-3xl font-bold tabular-nums tracking-tight ${
                      kpi.accent ? "text-[#60A5FA]" : "text-[#F8FAFC]"
                    }`}
                  >
                    {kpi.value}
                  </div>
                  <div className="text-xs text-[#94A3B8] mt-1.5 leading-snug">
                    {kpi.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SOLUCIONES / PROBLEMA VS SOLUCIÓN */}
        <section
          id="soluciones"
          className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-bevel text-[11px] font-semibold uppercase tracking-wider text-[#60A5FA] mb-4">
              <DiamondSparkMark className="w-3 h-3" />
              <span>Arquitectura Comercial Noveka</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] mb-4">
              ¿Por qué los negocios pierden ventas hoy?
            </h2>
            <p className="text-[#94A3B8]">
              Tener buen flujo de clientes no basta si tu operación comercial
              depende de responder chats uno por uno.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="liquid-glass-bevel glass-sheen rounded-3xl p-7">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/12 border border-blue-400/30 flex items-center justify-center text-[#60A5FA] mb-5 shadow-[0_0_20px_-6px_rgba(59,130,246,0.45)]">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-3">
                1. Presencia Web que Convierte
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Cuando te buscan en Google y no tienes web propia, el cliente se
                va con tu competencia. Creamos plataformas rápidas, con SEO
                local y embudos directos a cierre.
              </p>
            </div>

            <div className="liquid-glass-bevel glass-sheen rounded-3xl p-7">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/12 border border-blue-400/30 flex items-center justify-center text-[#60A5FA] mb-5 shadow-[0_0_20px_-6px_rgba(59,130,246,0.45)]">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-3">
                2. Agente IA en WhatsApp 24/7
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Quien responde primero tiene más opciones de quedarse con la
                venta. Nuestra IA atiende al instante, cotiza, resuelve dudas frecuentes y
                agenda citas directamente en tu embudo comercial.
              </p>
            </div>

            <div className="liquid-glass-bevel glass-sheen rounded-3xl p-7">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/12 border border-blue-400/30 flex items-center justify-center text-[#60A5FA] mb-5 shadow-[0_0_20px_-6px_rgba(59,130,246,0.45)]">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-3">
                3. CRM y Seguimiento Automático
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Ningún prospecto vuelve a quedar olvidado en un chat. Cada
                conversación se organiza en un pipeline visual con alertas y
                seguimientos automáticos a 24h y 72h.
              </p>
            </div>
          </div>
        </section>

        {/* EJEMPLOS DE WEB (plantillas públicas) */}
        <WebExamplesSection />

        {/* 3. DEMO INTERACTIVA EN VIVO (WHATSAPP IA + MINI CRM) */}
        <section
          id="demo-interactiva"
          className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-bevel text-xs font-semibold text-[#60A5FA] mb-3">
                <DiamondFacetIcon className="w-3.5 h-3.5" />
                <span>SIMULADOR EN TIEMPO REAL</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
                Prueba cómo trabajará tu negocio
              </h2>
              <p className="text-[#94A3B8] mt-2 max-w-2xl">
                Haz clic en cualquier acción del cliente a la izquierda y
                observa cómo el Agente IA responde y alimenta el CRM
                automáticamente a la derecha.
              </p>
            </div>

            {/* Selector de Rubro de Demo */}
            <div className="flex flex-wrap items-center gap-1.5 liquid-glass-bevel p-1.5 rounded-2xl self-start">
              <button
                type="button"
                onClick={() => handleSectorChange("clinica")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-300 ease-apple cursor-pointer ${
                  sector === "clinica"
                    ? "bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-[0_4px_16px_-2px_rgba(59,130,246,0.55)]"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                Clínica / Estética
              </button>
              <button
                type="button"
                onClick={() => handleSectorChange("tienda")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-300 ease-apple cursor-pointer ${
                  sector === "tienda"
                    ? "bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-[0_4px_16px_-2px_rgba(59,130,246,0.55)]"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                Tienda / Retail
              </button>
              <button
                type="button"
                onClick={() => handleSectorChange("restaurante")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-300 ease-apple cursor-pointer ${
                  sector === "restaurante"
                    ? "bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-[0_4px_16px_-2px_rgba(59,130,246,0.55)]"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                Restaurante / Servicios
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* COLUMNA IZQUIERDA: SIMULADOR WHATSAPP IA (5 cols) */}
            <div className="lg:col-span-5 liquid-glass-elevated rounded-3xl overflow-hidden flex flex-col border border-white/10">
              {/* WhatsApp Header */}
              <div className="bg-[#0B141A]/90 px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#1D4ED8] to-[#60A5FA] flex items-center justify-center text-white font-bold text-sm">
                      IA
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0B141A]" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span>{SECTOR_DATA[sector].bizName}</span>
                      <BadgeCheck className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-[11px] text-emerald-400 font-medium">
                      Agente IA Noveka • En línea
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Reiniciar simulación"
                  className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Messages Area */}
              <div
                ref={chatScrollRef}
                className="p-5 space-y-4 h-[340px] overflow-y-auto bg-[radial-gradient(ellipse_at_top,_rgba(29,78,216,0.08),_transparent)] flex-1"
              >
                {messages.map((m) =>
                  m.sender === "ai" ? (
                    <div
                      key={m.id}
                      className="flex flex-col items-start max-w-[88%] animate-fade-in"
                    >
                      <div className="bg-[#131C2B] border border-blue-500/25 text-slate-200 text-xs sm:text-sm px-4 py-3 rounded-2xl rounded-tl-sm leading-relaxed shadow-md">
                        {m.text}
                      </div>
                      <span className="text-[10px] text-emerald-400/90 mt-1 ml-1">
                        {m.meta}
                      </span>
                    </div>
                  ) : (
                    <div
                      key={m.id}
                      className="flex flex-col items-end ml-auto max-w-[85%] animate-fade-in"
                    >
                      <div className="bg-[#3B82F6] text-white text-xs sm:text-sm px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-md">
                        {m.text}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 mr-1">
                        {m.meta}
                      </span>
                    </div>
                  )
                )}
              </div>

              {/* Quick Action Buttons */}
              <div className="p-4 bg-[#080C14]/90 border-t border-white/10">
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2.5 flex items-center gap-1.5">
                  <MousePointerClick className="w-3.5 h-3.5 text-[#3B82F6]" />
                  <span>Simula un mensaje de cliente:</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => triggerScenario("cita")}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-[#3B82F6]/20 border border-white/10 hover:border-[#3B82F6]/50 text-xs font-medium text-slate-200 flex items-center justify-between transition-all cursor-pointer group"
                  >
                    <span>📅 &quot;Hola, quiero agendar una cita para mañana&quot;</span>
                    <Send className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#60A5FA]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerScenario("cotizacion")}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-[#3B82F6]/20 border border-white/10 hover:border-[#3B82F6]/50 text-xs font-medium text-slate-200 flex items-center justify-between transition-all cursor-pointer group"
                  >
                    <span>💰 &quot;Me envían precios y catálogo por favor&quot;</span>
                    <Send className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#60A5FA]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerScenario("disponibilidad")}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-[#3B82F6]/20 border border-white/10 hover:border-[#3B82F6]/50 text-xs font-medium text-slate-200 flex items-center justify-between transition-all cursor-pointer group"
                  >
                    <span>📍 &quot;¿Tienen disponibilidad hoy y dónde quedan?&quot;</span>
                    <Send className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#60A5FA]" />
                  </button>
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: MINI-CRM EN VIVO (7 cols) */}
            <div className="lg:col-span-7 liquid-glass-elevated rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6] animate-ping" />
                      <h3 className="text-lg font-bold text-white">
                        Noveka Mini-CRM &amp; Pipeline en Vivo
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Así visualizas cada cliente capturado automáticamente sin
                      tocar una hoja de cálculo.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                    Sincronización Realtime
                  </span>
                </div>

                {/* Live KPI Counters */}
                <div className="grid grid-cols-3 gap-3 my-5">
                  <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">
                    <div className="text-[11px] text-slate-400">
                      Leads Capturados Hoy
                    </div>
                    <div className="text-2xl font-bold text-white mt-1">
                      {leadsCount}
                    </div>
                  </div>
                  <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">
                    <div className="text-[11px] text-slate-400">
                      Citas / Cotizaciones
                    </div>
                    <div className="text-2xl font-bold text-[#60A5FA] mt-1">
                      {actionsCount}
                    </div>
                  </div>
                  <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">
                    <div className="text-[11px] text-slate-400">
                      Pipeline Estimado
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-emerald-400 mt-1">
                      {formatCOPShort(pipelineTotal)}
                    </div>
                  </div>
                </div>

                {/* Live Leads Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-white/10">
                        <th className="pb-3 font-semibold">Cliente / Canal</th>
                        <th className="pb-3 font-semibold">Acción IA</th>
                        <th className="pb-3 font-semibold">Estado Embudo</th>
                        <th className="pb-3 font-semibold text-right">
                          Valor Est.
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-xs sm:text-sm">
                      {crmRows.map((row) => (
                        <tr
                          key={row.id}
                          className={`${
                            row.isNew ? "bg-blue-500/10" : ""
                          } hover:bg-white/[0.02] transition-colors animate-fade-in`}
                        >
                          <td className="py-3.5">
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              {row.leadName}
                              {row.isNew && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/20 text-emerald-300 font-bold">
                                  NUEVO
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {row.leadPhone}
                            </div>
                          </td>
                          <td className="py-3.5 text-slate-300">
                            {row.crmAction}
                          </td>
                          <td className="py-3.5">
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/15 text-[#60A5FA] border border-blue-500/30">
                              {row.crmStage}
                            </span>
                          </td>
                          <td className="py-3.5 text-right font-semibold text-white">
                            {formatCOPShort(row.dealValue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Automation Log Footer */}
              <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Workflow className="w-4 h-4 text-[#3B82F6]" />
                  <span>{lastEventText}</span>
                </div>
                <span className="text-[#60A5FA] font-medium">
                  Demo con datos de ejemplo
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. CALCULADORA RÁPIDA DE ROI / FUGA DE VENTAS */}
        <section
          id="calculadora-roi"
          className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="liquid-glass-bevel rounded-3xl p-5 sm:p-8 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Controls (7 cols) */}
              <div className="lg:col-span-7 space-y-7">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-bevel text-xs font-semibold text-[#60A5FA] mb-3">
                    <DiamondFacetIcon className="w-3.5 h-3.5" />
                    <span>DIAGNÓSTICO FINANCIERO EN VIVO</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">
                    ¿Cuánto dinero pierde tu negocio por atender manualmente?
                  </h2>
                  <p className="text-sm text-[#94A3B8] mt-2">
                    Ajusta los valores de tu negocio actual para calcular las
                    ventas recuperables al automatizar tu atención y presencia
                    web.
                  </p>
                </div>

                {/* Slider 1 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-300 font-medium">
                      Mensajes o consultas recibidas al día:
                    </span>
                    <span className="font-bold text-[#60A5FA] tabular-nums">
                      {dailyMessages} mensajes / día
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={150}
                    step={5}
                    value={dailyMessages}
                    onChange={(e) => setDailyMessages(Number(e.target.value))}
                    className="w-full noveka-slider cursor-pointer"
                  />
                </div>

                {/* Slider 2 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-300 font-medium">
                      Valor promedio de una venta o servicio (COP):
                    </span>
                    <span className="font-bold text-[#60A5FA] tabular-nums">
                      {formatCOPShort(avgTicket)} COP
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50000}
                    max={2000000}
                    step={10000}
                    value={avgTicket}
                    onChange={(e) => setAvgTicket(Number(e.target.value))}
                    className="w-full noveka-slider cursor-pointer"
                  />
                </div>

                {/* Slider 3 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-300 font-medium">
                      Clientes que no compran por demora o falta de seguimiento:
                    </span>
                    <span className="font-bold text-[#60A5FA] tabular-nums">
                      {lossRatePct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={60}
                    step={5}
                    value={lossRatePct}
                    onChange={(e) => setLossRatePct(Number(e.target.value))}
                    className="w-full noveka-slider cursor-pointer"
                  />
                </div>
              </div>

              {/* Results Card (5 cols) */}
              <div className="lg:col-span-5 bg-[#070B12]/90 border border-blue-500/35 rounded-3xl p-7 shadow-[0_24px_60px_-14px_rgba(29,78,216,0.35)] relative overflow-hidden">
                <DiamondSparkMark className="w-3.5 h-3.5 absolute top-5 right-5 opacity-60" />
                <div className="text-xs uppercase tracking-wider text-[#94A3B8] font-semibold">
                  Fuga mensual estimada sin automatización
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold text-rose-400 mt-2 tabular-nums">
                  {formatCOPShort(roiStats.monthlyLossCOP)} COP
                </div>
                <p className="text-xs text-[#94A3B8] mt-1">
                  Estimación con supuestos: 26 días al mes y que 1 de cada 4
                  clientes demorados se pierde. No es una promesa de resultados.
                </p>

                <div className="my-6 border-t border-white/10" />

                <div className="text-xs uppercase tracking-wider text-[#60A5FA] font-semibold">
                  Ventas recuperables (supuesto: recuperas la mitad)
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 mt-2 tabular-nums">
                  +{formatCOPShort(roiStats.monthlyGainCOP)} COP/mes
                </div>

                <div className="mt-6 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs text-slate-200 leading-relaxed">
                  💡 <strong className="text-white">Ejemplo de retorno:</strong>{" "}
                  Si invirtieras $3.000.000 COP (valor supuesto), se recuperaría en
                  unos{" "}
                  <span className="font-bold text-[#60A5FA] underline">
                    {roiStats.paybackDays} días
                  </span>{" "}
                  de operación.
                </div>

                <button
                  type="button"
                  onClick={() => openQuoteModal("Diagnóstico ROI")}
                  className="w-full mt-6 btn-sapphire glass-sheen py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Recuperar estas ventas ahora</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 5. COMPARATIVA DE LOS 3 PLANES DE NOVEKA */}
        <section
          id="planes"
          className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full liquid-glass-bevel text-xs font-semibold text-[#60A5FA] mb-3">
              <DiamondFacetIcon className="w-3.5 h-3.5" />
              <span>INVERSIÓN TRANSPARENTE EN PESOS COLOMBIANOS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] mb-4">
              Planes diseñados para escalar tu operación
            </h2>
            <p className="text-[#94A3B8]">
              Implementación llave en mano, capacitación incluida y soporte
              directo en toda Colombia.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {/* PLAN 1: NOVEKA BÁSICO */}
            <div className="liquid-glass-bevel glass-sheen rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-bold text-[#F8FAFC]">
                    Noveka Básico
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 font-medium">
                    4 a 7 días
                  </span>
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed mb-6">
                  Ideal para negocios físicos o tiendas que aún no tienen página
                  web y necesitan proyectar autoridad y captar clientes desde
                  Google.
                </p>

                <div className="mb-6 pb-6 border-b border-white/10">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-extrabold text-[#F8FAFC] tabular-nums">
                      $1.500.000
                    </span>
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      COP
                    </span>
                  </div>
                  <div className="text-xs text-[#60A5FA] mt-1 font-medium">
                    Pago único • Mantenimiento opcional
                  </div>
                </div>

                <ul className="space-y-3.5 text-sm text-slate-300 mb-8">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      Sitio web / Landing corporativa de alta conversión (hasta
                      4 secciones).
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      Diseño adaptable (móvil, tablet y PC) y optimización SEO
                      local en Google.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      Botones directos a WhatsApp con mensajes prellenados de
                      venta.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      Formulario de captura conectado a tu agenda y correo.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      Configuración técnica de dominio propio y certificado SSL.
                    </span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  openQuoteModal("Plan Noveka Básico ($1.500.000 COP)")
                }
                className="glass-sheen w-full py-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 hover:border-blue-400/40 text-sm font-semibold text-white transition-all duration-300 ease-apple cursor-pointer"
              >
                Solicitar Plan Básico
              </button>
            </div>

            {/* PLAN 2: NOVEKA AVANZADO */}
            <div className="glass-sheen rounded-3xl p-8 flex flex-col justify-between relative bg-gradient-to-b from-[#111827]/92 to-[#0B0F17]/92 backdrop-blur-2xl border border-blue-500/50 shadow-[0_25px_65px_-15px_rgba(29,78,216,0.42),inset_0_1px_0_rgba(147,197,253,0.3)] hover:border-blue-400/80 hover:-translate-y-1.5 transition-all duration-500 ease-apple">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] text-white text-xs font-bold tracking-wide uppercase shadow-lg shadow-blue-500/40 border border-white/30 whitespace-nowrap inline-flex items-center gap-1.5">
                <DiamondSparkMark className="w-3 h-3" />
                <span>Más Popular</span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4 mt-2">
                  <span className="text-xl font-bold text-[#F8FAFC]">
                    Noveka Avanzado
                  </span>
                  <span className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-xs text-[#60A5FA] font-semibold">
                    10 a 15 días
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-6">
                  Para comercios, clínicas y tiendas con alto volumen de
                  mensajes diarios que pierden ventas por demoras al responder.
                </p>

                <div className="mb-6 pb-6 border-b border-white/15">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-4xl font-extrabold text-[#F8FAFC] tabular-nums">
                      $2.800.000 – $3.500.000
                    </span>
                  </div>
                  <div className="text-xs text-[#60A5FA] mt-1 font-medium">
                    COP • Según alcance del catálogo e integraciones
                  </div>
                </div>

                <ul className="space-y-3.5 text-sm text-slate-200 mb-8">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">
                        Todo lo del Plan Básico
                      </strong>{" "}
                      (web multipágina o catálogo digital autoadministrable).
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">
                        Agente / Chatbot IA en WhatsApp y Web 24/7:
                      </strong>{" "}
                      responde dudas, califica clientes y filtra curiosos.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                    <span>
                      Agendamiento automático de citas o cotizaciones directo en{" "}
                      <strong className="text-white">Agenda Noveka</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">
                        Mini-CRM centralizado
                      </strong>{" "}
                      para gestionar prospectos con alertas al equipo comercial.
                    </span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  openQuoteModal("Plan Noveka Avanzado ($2.8M - $3.5M COP)")
                }
                className="w-full btn-sapphire glass-sheen py-4 rounded-xl text-sm font-bold text-white cursor-pointer"
              >
                Elegir Plan Avanzado
              </button>
            </div>

            {/* PLAN 3: NOVEKA PREMIUM */}
            <div className="liquid-glass-bevel glass-sheen rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-bold text-[#F8FAFC]">
                    Noveka Premium
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 font-medium">
                    3 a 4 semanas
                  </span>
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed mb-6">
                  Entorno de automatización integral para empresas consolidadas,
                  múltiples sedes o e-commerce que buscan escalar sin ampliar
                  nómina.
                </p>

                <div className="mb-6 pb-6 border-b border-white/10">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-extrabold text-[#F8FAFC] tabular-nums">
                      $5.000.000+
                    </span>
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      COP
                    </span>
                  </div>
                  <div className="text-xs text-[#60A5FA] mt-1 font-medium">
                    + Fee mensual de soporte y consumo IA
                  </div>
                </div>

                <ul className="space-y-3.5 text-sm text-slate-300 mb-8">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">
                        Todo lo del Plan Avanzado
                      </strong>{" "}
                      a escala empresarial.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">
                        Automatización Integral (n8n + IA):
                      </strong>{" "}
                      Agente multicanal (WhatsApp Business API, Instagram DM y
                      Web) conectado a inventario y precios.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      CRM completo con embudos personalizados y seguimientos
                      automáticos (24h / 72h).
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      Generación automática de cotizaciones/órdenes en PDF y
                      conexión con facturación/ERP.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                    <span>
                      Dashboard ejecutivo de métricas comerciales en tiempo
                      real.
                    </span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  openQuoteModal("Plan Noveka Premium ($5.000.000+ COP)")
                }
                className="glass-sheen w-full py-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 hover:border-blue-400/40 text-sm font-semibold text-white transition-all duration-300 ease-apple cursor-pointer"
              >
                Cotizar Arquitectura Premium
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/10 bg-[#04060A]/90 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1D4ED8] to-[#3B82F6] flex items-center justify-center text-white font-bold text-sm">
              N
            </div>
            <div>
              <span className="text-base font-bold text-white">Noveka</span>
              <span className="text-xs text-slate-400 block">
                Desarrollo Web, Automatización IA &amp; CRM B2B • Colombia
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400">
            <Link
              href="/aliados"
              className="inline-flex items-center gap-1.5 text-[#60A5FA] hover:text-blue-300 font-medium transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Acceso Aliados Noveka</span>
            </Link>
            <span>
              © 2026 Noveka. Operación 100% remota en toda Colombia.
            </span>
          </div>
        </div>
      </footer>

      {/* 6. BOTÓN FLOTANTE DE WHATSAPP (número en src/lib/site.ts) */}
      <a
        href={whatsappLink("Hola Noveka, quiero información sobre sus servicios.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir a Noveka por WhatsApp"
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white shadow-xl shadow-emerald-500/30 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer border border-white/20"
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* MODAL DE AGENDAMIENTO DE CITA (CONECTADO A SUPABASE public.appointments) */}
      <AppointmentModal
        isOpen={isQuoteOpen}
        initialPlan={selectedPlan}
        onClose={() => setIsQuoteOpen(false)}
      />
    </div>
  );
}
