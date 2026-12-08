"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  Calendar,
  Clapperboard,
  LayoutTemplate,
  MessageSquare,
  FileText,
  Lock,
  Radar,
} from "lucide-react";
import {
  getSupabaseClient,
  isCalendarOwner,
  isSupabaseConfigured,
} from "@/lib/supabase";

interface AlliesShellProps {
  children: React.ReactNode;
}

export function AlliesShell({ children }: AlliesShellProps) {
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [hasSession, setHasSession] = useState(false);

  const prevPathRef = useRef<string>(pathname);
  const [slideDir, setSlideDir] = useState<"none" | "right" | "left">("none");

  useEffect(() => {
    const prev = prevPathRef.current;
    if (prev !== pathname) {
      const routeOrder = [
        "/aliados",
        "/aliados/calendario",
        "/aliados/estudio-video",
        "/aliados/plantillas",
        "/aliados/bandeja",
      ];
      const prevIdx = routeOrder.indexOf(prev);
      const nextIdx = routeOrder.indexOf(pathname);

      if (prevIdx !== -1 && nextIdx !== -1) {
        setSlideDir(nextIdx >= prevIdx ? "right" : "left");
      } else {
        setSlideDir("right");
      }
      prevPathRef.current = pathname;
    }
  }, [pathname]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setHasSession(false);
      setUserEmail(null);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setHasSession(Boolean(session?.user));
      setUserEmail(session?.user?.email || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setHasSession(Boolean(session?.user));
      setUserEmail(session?.user?.email || null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  const isLoginRoute = pathname === "/aliados/login";
  const isTemplatePreview = pathname.startsWith("/aliados/plantillas/");
  const showFloatingIsland = !isLoginRoute && !isTemplatePreview && hasSession;
  const owner = isCalendarOwner(userEmail);

  const isRadarActive = pathname === "/aliados";
  const isCalendarActive = pathname === "/aliados/calendario";
  const isVideoStudioActive = pathname === "/aliados/estudio-video";
  const isTemplatesActive = pathname === "/aliados/plantillas";
  const isInboxActive = pathname === "/aliados/bandeja";

  const slideAnimationClass =
    slideDir === "right"
      ? "animate-slide-in-right"
      : slideDir === "left"
      ? "animate-slide-in-left"
      : "";

  return (
    <div className="min-h-screen w-full overflow-x-clip noveka-ambient-bg flex flex-col">
      {showFloatingIsland && (
        <div className="sticky top-2.5 sm:top-3 z-40 px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-3 pointer-events-none">
          <nav
            aria-label="Navegación Aliados Noveka"
            className="pointer-events-auto max-w-[1600px] mx-auto liquid-glass-elevated rounded-2xl border border-white/[0.12] px-3 sm:px-4 py-2 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.8),0_0_24px_-8px_rgba(59,130,246,0.28)]"
          >
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#94A3B8] pr-1.5 shrink-0 hidden sm:inline">
                Aliados Noveka:
              </span>

              {/* 1. Radar B2B */}
              <Link
                href="/aliados"
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 min-h-[38px] text-xs font-semibold transition-all duration-300 ease-apple shrink-0 ${
                  isRadarActive
                    ? "bg-gradient-to-r from-blue-600/35 to-blue-500/25 border border-blue-400/50 text-white shadow-[0_0_18px_-4px_rgba(59,130,246,0.55)]"
                    : "bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#94A3B8] hover:text-white"
                }`}
              >
                <Radar className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Radar B2B</span>
                <span className="rounded-md bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                  Activo
                </span>
              </Link>

              {/* 2. Mi Calendario (Exclusivo para cuenta administradora) */}
              {owner ? (
                <Link
                  href="/aliados/calendario"
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 min-h-[38px] text-xs font-semibold transition-all duration-300 ease-apple shrink-0 ${
                    isCalendarActive
                      ? "bg-gradient-to-r from-blue-600/35 to-blue-500/25 border border-blue-400/50 text-white shadow-[0_0_18px_-4px_rgba(59,130,246,0.55)]"
                      : "bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#94A3B8] hover:text-white"
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5 text-[#60A5FA]" />
                  <span>Mi Calendario</span>
                  <span className="rounded-md bg-blue-500/20 border border-blue-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#60A5FA]">
                    Exclusivo
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-2 rounded-xl bg-white/[0.02] border border-white/[0.06] px-3 py-2 min-h-[38px] text-xs font-medium text-[#94A3B8]/60 cursor-not-allowed opacity-75 shrink-0"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#94A3B8]/50" />
                  <span>Citas Web</span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] border border-white/[0.08] px-1.5 py-0.5 text-[9px] font-medium text-[#94A3B8]/80">
                    <Lock className="h-2.5 w-2.5" />
                    Próximamente
                  </span>
                </button>
              )}

              {/* 3. Estudio de Video IA */}
              <Link
                href="/aliados/estudio-video"
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 min-h-[38px] text-xs font-semibold transition-all duration-300 ease-apple shrink-0 ${
                  isVideoStudioActive
                    ? "bg-gradient-to-r from-blue-600/35 to-blue-500/25 border border-blue-400/50 text-white shadow-[0_0_18px_-4px_rgba(59,130,246,0.55)]"
                    : "bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#94A3B8] hover:text-white"
                }`}
              >
                <Clapperboard className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Estudio de Video</span>
                <span className="rounded-md bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                  Activo
                </span>
              </Link>

              {/* 3b. Plantillas web */}
              <Link
                href="/aliados/plantillas"
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 min-h-[38px] text-xs font-semibold transition-all duration-300 ease-apple shrink-0 ${
                  isTemplatesActive
                    ? "bg-gradient-to-r from-blue-600/35 to-blue-500/25 border border-blue-400/50 text-white shadow-[0_0_18px_-4px_rgba(59,130,246,0.55)]"
                    : "bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#94A3B8] hover:text-white"
                }`}
              >
                <LayoutTemplate className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Plantillas web</span>
                <span className="rounded-md bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                  Nuevo
                </span>
              </Link>

              {/* 3c. Bandeja de chats (IG y TikTok) */}
              <Link
                href="/aliados/bandeja"
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 min-h-[38px] text-xs font-semibold transition-all duration-300 ease-apple shrink-0 ${
                  isInboxActive
                    ? "bg-gradient-to-r from-blue-600/35 to-blue-500/25 border border-blue-400/50 text-white shadow-[0_0_18px_-4px_rgba(59,130,246,0.55)]"
                    : "bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#94A3B8] hover:text-white"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Bandeja de chats</span>
                <span className="rounded-md bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                  Nuevo
                </span>
              </Link>

              {/* 4. Módulos Próximamente */}
              {[
                { label: "Agentes IA", Icon: Bot },
                { label: "Cotizador PDF", Icon: FileText },
                { label: "Métricas & Comisiones", Icon: BarChart3 },
              ].map(({ label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  disabled
                  title={`${label} estará disponible próximamente`}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/[0.02] border border-white/[0.06] px-3 py-2 min-h-[38px] text-xs font-medium text-[#94A3B8]/60 cursor-not-allowed opacity-75 shrink-0"
                >
                  <Icon className="h-3.5 w-3.5 text-[#94A3B8]/50" />
                  <span>{label}</span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] border border-white/[0.08] px-1.5 py-0.5 text-[9px] font-medium text-[#94A3B8]/80">
                    <Lock className="h-2.5 w-2.5" />
                    Próximamente
                  </span>
                </button>
              ))}
            </div>
          </nav>
        </div>
      )}

      {/* Animated Slide View Container */}
      <div
        key={pathname}
        className={`flex-1 flex flex-col min-w-0 ${slideAnimationClass}`}
      >
        {children}
      </div>
    </div>
  );
}
