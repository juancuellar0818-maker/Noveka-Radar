"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { AuthScreen } from "@/components/AuthScreen";
import { NovekaLogo } from "@/components/NovekaLogo";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export default function AliadosLoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      if (!isSupabaseConfigured()) {
        if (active) setChecking(false);
        return;
      }

      const supabase = getSupabaseClient();
      if (!supabase) {
        if (active) setChecking(false);
        return;
      }

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (active && session?.user) {
          router.replace("/aliados");
          return;
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    checkExistingSession();
    return () => {
      active = false;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen w-full noveka-ambient-bg flex flex-col items-center justify-center gap-4">
        <NovekaLogo />
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <RefreshCw className="h-4 w-4 animate-spin text-[#60A5FA]" />
          <span>Verificando acceso de Aliados Noveka...</span>
        </div>
      </div>
    );
  }

  return (
    <AuthScreen
      onAuthenticated={() => router.replace("/aliados")}
      title="Portal Aliados Noveka"
      subtitle="Acceso exclusivo con cuenta Supabase Auth para el equipo Noveka."
      backHref="/"
    />
  );
}
