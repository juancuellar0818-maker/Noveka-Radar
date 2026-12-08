"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

/**
 * Misma guarda que usa el resto de /aliados: sin sesión de Supabase se
 * redirige a /aliados/login. Devuelve true cuando ya hay sesión.
 */
export function useAliadosSession(): boolean {
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const supabase = isSupabaseConfigured() ? getSupabaseClient() : null;
    if (!supabase) {
      router.replace("/aliados/login");
      return;
    }
    let active = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      if (session?.user) setOk(true);
      else router.replace("/aliados/login");
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session?.user) router.replace("/aliados/login");
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  return ok;
}
