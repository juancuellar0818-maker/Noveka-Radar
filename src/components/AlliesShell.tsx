"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_ISLAND_ORDER, FloatingIsland, ISLAND_ROUTES, type IslandToolId } from "./FloatingIsland";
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
  const [userId, setUserId] = useState<string | null>(null);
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
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setHasSession(Boolean(session?.user));
      setUserEmail(session?.user?.email || null);
      setUserId(session?.user?.id || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setHasSession(Boolean(session?.user));
      setUserEmail(session?.user?.email || null);
      setUserId(session?.user?.id || null);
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
          <FloatingIsland pathname={pathname} owner={owner} userKey={userId} onOrderChange={onOrderChange} />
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
