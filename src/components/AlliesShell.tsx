"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";
import { DEFAULT_ISLAND_ORDER, FloatingIsland, ISLAND_ROUTES, type IslandToolId } from "./FloatingIsland";
import {
  getSupabaseClient,
  isCalendarOwner,
  isSupabaseConfigured,
} from "@/lib/supabase";
import { ALIADO_TOOLS, canOpenAlliesRoute, getAlliesRole } from "@/lib/access";

interface AlliesShellProps {
  children: React.ReactNode;
}

export function AlliesShell({ children }: AlliesShellProps) {
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [hasSession, setHasSession] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  // Hasta saber quién es, no se pinta una herramienta restringida.
  const [authChecked, setAuthChecked] = useState(false);
  // Orden de la isla del usuario: también define hacia dónde se desliza la página al cambiar.
  const orderRef = useRef<IslandToolId[]>(DEFAULT_ISLAND_ORDER);
  const onOrderChange = useCallback((order: IslandToolId[]) => {
    orderRef.current = order;
  }, []);

  const prevPathRef = useRef<string>(pathname);
  const [slideDir, setSlideDir] = useState<"none" | "right" | "left">("none");

  useEffect(() => {
    const prev = prevPathRef.current;
    if (prev !== pathname) {
      const routeOrder = orderRef.current
        .map((id) => ISLAND_ROUTES[id])
        .filter((r): r is string => Boolean(r));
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
      setUserId(null);
      setAuthChecked(true);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setAuthChecked(true);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setHasSession(Boolean(session?.user));
      setUserEmail(session?.user?.email || null);
      setUserId(session?.user?.id || null);
      setAuthChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setHasSession(Boolean(session?.user));
      setUserEmail(session?.user?.email || null);
      setUserId(session?.user?.id || null);
      setAuthChecked(true);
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
  const role = getAlliesRole(userEmail);
  const allowedTools = useMemo(() => (owner ? DEFAULT_ISLAND_ORDER : ALIADO_TOOLS), [owner]);
  const routeAllowed = canOpenAlliesRoute(role, pathname);
  // Sin sesión, cada página manda al login por su cuenta; con sesión de aliado se bloquea aquí.
  const blocked = !routeAllowed && (!authChecked || hasSession);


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
          <FloatingIsland pathname={pathname} owner={owner} allowed={allowedTools} userKey={userId} onOrderChange={onOrderChange} />
        </div>
      )}

      {/* Animated Slide View Container */}
      <div
        key={pathname}
        className={`flex-1 flex flex-col min-w-0 ${slideAnimationClass}`}
      >
        {blocked ? (authChecked ? <NoAccess /> : null) : children}
      </div>
    </div>
  );
}

function NoAccess() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="liquid-glass-elevated max-w-sm w-full rounded-3xl p-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
          <Lock className="h-5 w-5 text-[#60A5FA]" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-semibold text-[#F8FAFC]">Esta herramienta no está en tu cuenta</h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Tu acceso incluye el Radar y la Bandeja de chats. Si necesitas algo más, pídeselo a Juan José.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href="/aliados" className="btn-sapphire min-h-[44px] rounded-xl flex items-center justify-center text-sm font-medium">
            Ir al Radar
          </Link>
          <Link
            href="/aliados/bandeja"
            className="min-h-[44px] rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-sm font-medium text-[#F8FAFC]"
          >
            Ir a los chats
          </Link>
        </div>
      </div>
    </main>
  );
}
