"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clapperboard, LogOut, RefreshCw } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { failStaleVideoRenders, listRecentVideoJobs } from "@/lib/videoStudio/api";
import type { VideoJob } from "@/types/database";
import { NovekaLogo } from "./NovekaLogo";
import { VideoJobsPanel } from "./video-studio/VideoJobsPanel";
import { BatchPanel } from "./video-studio/BatchPanel";

/**
 * Legacy n8n / Gemini AI script generation and ChatGPT prompt panel remain
 * disabled after migrating Estudio de Video to the Supabase request pipeline.
 */
const ENABLE_LEGACY_AI_STUDIO = false;
const MAX_RECENT_JOBS = 20;

function mergeJobSorted(list: VideoJob[], incoming: VideoJob): VideoJob[] {
  const withoutIncoming = list.filter((item) => item.id !== incoming.id);
  const next = [incoming, ...withoutIncoming];
  next.sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  return next.slice(0, MAX_RECENT_JOBS);
}

export function VideoStudioApp() {
  const router = useRouter();

  const [booting, setBooting] = useState(true);
  const [userName, setUserName] = useState<string>("Equipo Noveka");

  const [jobs, setJobs] = useState<VideoJob[]>([]);
  const [jobsLoading, setJobsLoading] = useState<boolean>(true);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<
    "connecting" | "live" | "offline"
  >("connecting");

  const loadJobs = useCallback(async () => {
    setJobsLoading(true);
    setJobsError(null);
    try {
      // Libera renders atascados (> 25 min) para poder reintentarlos. Si la migración
      // aún no está aplicada, la función no existe y simplemente se ignora.
      await failStaleVideoRenders().catch(() => 0);
      const rows = await listRecentVideoJobs(MAX_RECENT_JOBS);
      setJobs(rows);
      setSelectedJobId((prev) => {
        if (prev && rows.some((row) => row.id === prev)) return prev;
        return rows[0]?.id ?? null;
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las peticiones de video desde Supabase.";
      setJobsError(msg);
    } finally {
      setJobsLoading(false);
    }
  }, []);

  // Strict Supabase Auth Guard
  const checkSession = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setBooting(false);
      router.replace("/aliados/login");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setBooting(false);
      router.replace("/aliados/login");
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setBooting(false);
        router.replace("/aliados/login");
        return;
      }

      setUserName(
        (session.user.user_metadata?.full_name as string) ||
          session.user.email?.split("@")[0] ||
          "Equipo Noveka"
      );
      await loadJobs();
    } finally {
      setBooting(false);
    }
  }, [loadJobs, router]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session?.user) {
        router.replace("/aliados/login");
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  // Supabase Realtime subscription on public.video_jobs
  useEffect(() => {
    if (booting) return;
    const supabase = getSupabaseClient();
    if (!supabase) {
      setRealtimeStatus("offline");
      return;
    }

    setRealtimeStatus("connecting");
    const channel = supabase
      .channel("video-jobs-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "video_jobs",
        },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const created = payload.new as VideoJob;
            setJobs((prev) => mergeJobSorted(prev, created));
          } else if (payload.eventType === "UPDATE" && payload.new) {
            const updated = payload.new as VideoJob;
            setJobs((prev) => mergeJobSorted(prev, updated));
          } else if (payload.eventType === "DELETE" && payload.old) {
            const removedId = (payload.old as { id?: string }).id;
            if (removedId) {
              setJobs((prev) => prev.filter((item) => item.id !== removedId));
            }
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeStatus("live");
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          setRealtimeStatus("offline");
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [booting]);

  // Respaldo del tiempo real: si el canal se cae o un evento se pierde, la lista se
  // vuelve a leer sola (sin spinner ni botón) mientras haya trabajos en curso, cada
  // 6 s con el canal caído y cada 20 s con el canal activo, y al volver a la pestaña.
  const hasActiveJobs = jobs.some((j) => j.status !== "done" && j.status !== "failed");
  useEffect(() => {
    if (booting) return;
    let stopped = false;
    const quietRefresh = async () => {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const rows = await listRecentVideoJobs(MAX_RECENT_JOBS);
        if (!stopped) setJobs((prev) => rows.reduce((acc, row) => mergeJobSorted(acc, row), prev));
      } catch {
        /* se reintenta en el siguiente ciclo */
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void quietRefresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    const every = realtimeStatus === "live" ? 20000 : 6000;
    const timer = hasActiveJobs || realtimeStatus !== "live" ? window.setInterval(quietRefresh, every) : null;
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
      if (timer) window.clearInterval(timer);
    };
  }, [booting, hasActiveJobs, realtimeStatus]);

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/aliados/login");
  };

  const handleJobUpdated = (job: VideoJob) => {
    setJobs((prev) => mergeJobSorted(prev, job));
  };

  if (booting) {
    return (
      <div className="min-h-screen w-full noveka-ambient-bg flex flex-col items-center justify-center gap-4">
        <NovekaLogo />
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <RefreshCw className="h-4 w-4 animate-spin text-[#60A5FA]" />
          <span>Cargando Estudio de Video Noveka...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full overflow-x-clip flex flex-col">
      {/* Header Liquid Glass */}
      <header className="relative z-20 border-b border-white/[0.08] bg-[#05070B]/70 backdrop-blur-2xl">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <NovekaLogo />

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-white transition-all"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span className="hidden sm:inline">Web Noveka</span>
            </Link>

            <div className="flex items-center gap-2 rounded-2xl bg-white/[0.04] border border-white/10 pl-3 pr-2 py-1.5">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-[#F8FAFC] leading-none">
                  {userName}
                </p>
                <p className="text-[10px] text-[#60A5FA] mt-0.5">
                  Estudio de Video
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#3B82F6] text-xs font-bold text-white">
                {userName.slice(0, 2).toUpperCase()}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Cerrar sesión"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        {/* Studio Header Banner */}
        <section className="liquid-glass-bevel rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
              <Clapperboard className="h-4 w-4" />
              <span>Producción Audiovisual Noveka · Pipeline Supabase</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-tight">
              Estudio de Video Noveka
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] max-w-2xl">
              Genera lotes de 10 videos, aprueba los briefs de una vez, sube la
              locución, renderiza y marca cada video como programado.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="rounded-full bg-white/[0.04] border border-white/10 px-3 py-1.5 text-xs font-mono text-[#94A3B8] tabular-nums">
              {jobs.length} peticiones recientes
            </span>
          </div>
        </section>

        {ENABLE_LEGACY_AI_STUDIO ? null : (
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 min-w-0">
              <BatchPanel jobs={jobs} onSelectJob={setSelectedJobId} />
            </div>

            <div className="xl:col-span-7 min-w-0">
              <VideoJobsPanel
                jobs={jobs}
                loading={jobsLoading}
                error={jobsError}
                selectedJobId={selectedJobId}
                onSelectJob={setSelectedJobId}
                onRefresh={loadJobs}
                onJobUpdated={handleJobUpdated}
                realtimeStatus={realtimeStatus}
              />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
