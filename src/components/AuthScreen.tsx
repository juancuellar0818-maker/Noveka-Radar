"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Loader2,
  Eye,
} from "lucide-react";
import { NovekaLogo } from "./NovekaLogo";
import {
  getSupabaseClient,
  isSupabaseConfigured,
  saveRuntimeAnonKey,
} from "@/lib/supabase";
import { useToast } from "./ToastProvider";

interface AuthScreenProps {
  onAuthenticated: () => void;
  onEnterDemoMode?: () => void;
  title?: string;
  subtitle?: string;
  backHref?: string;
}

export function AuthScreen({
  onAuthenticated,
  onEnterDemoMode,
  title,
  subtitle,
  backHref,
}: AuthScreenProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [configured, setConfigured] = useState<boolean>(() =>
    isSupabaseConfigured()
  );
  const [anonKeyInput, setAnonKeyInput] = useState("");
  const [showKeyConfig, setShowKeyConfig] = useState(!isSupabaseConfigured());

  const handleSaveAnonKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!anonKeyInput.trim() || anonKeyInput.trim().length < 20) {
      toast(
        "Clave Anon inválida",
        "Pega el token público de tu proyecto Supabase.",
        "error"
      );
      return;
    }
    saveRuntimeAnonKey(anonKeyInput.trim());
    setConfigured(true);
    setShowKeyConfig(false);
    toast(
      "Supabase conectado",
      "Clave guardada localmente. Ahora puedes iniciar sesión con tu cuenta Noveka.",
      "success"
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) {
      setShowKeyConfig(true);
      toast(
        "Configura tu clave Supabase",
        "Agrega NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local o pégala abajo.",
        "error"
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      toast("Bienvenido a Aliados Noveka", "Sincronizando panel en vivo...", "success");
      onAuthenticated();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Credenciales inválidas o usuario no autorizado.";
      toast("No se pudo iniciar sesión", msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip noveka-ambient-bg flex flex-col items-center justify-center p-4 sm:p-6 relative">
      {/* Subtle Ambient Orbs */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[680px] rounded-full bg-blue-600/15 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-10 h-[300px] w-[420px] rounded-full bg-blue-500/10 blur-[110px]" />

      <div className="w-full max-w-md z-10 animate-modal-pop">
        <div className="flex justify-center mb-7">
          <NovekaLogo />
        </div>

        <div className="liquid-glass-elevated rounded-3xl p-6 sm:p-8">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#60A5FA] mb-3">
              <Lock className="h-3 w-3" />
              <span>Acceso Privado</span>
            </div>
            <h1 className="text-xl font-semibold text-[#F8FAFC] tracking-tight">
              {title || "Acceso Ejecutivo Noveka"}
            </h1>
            <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
              {subtitle ||
                "Inicia sesión con tu cuenta asignada en Supabase Auth para acceder al Radar B2B."}
            </p>
          </div>

          {/* Runtime Key Helper if .env.local still has placeholder */}
          {showKeyConfig && (
            <form
              onSubmit={handleSaveAnonKey}
              className="mb-6 rounded-2xl bg-blue-950/35 border border-blue-400/25 p-4 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#60A5FA]">
                <KeyRound className="h-4 w-4 shrink-0" />
                <span>Conectar Supabase Anon Key</span>
              </div>
              <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                Pega tu Anon Key pública para conectar en vivo con{" "}
                <span className="text-slate-200">xfuockekqduaxnqqfmlc.supabase.co</span>:
              </p>
              <input
                type="password"
                value={anonKeyInput}
                onChange={(e) => setAnonKeyInput(e.target.value)}
                placeholder="sb_publishable_... o eyJ..."
                className="w-full liquid-input rounded-xl px-3 py-2 text-xs"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="submit"
                  className="btn-sapphire rounded-xl px-3.5 py-2 text-xs font-medium text-white flex-1"
                >
                  Guardar y Conectar Supabase
                </button>
                {onEnterDemoMode && (
                  <button
                    type="button"
                    onClick={onEnterDemoMode}
                    className="rounded-xl px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-white border border-white/10 hover:bg-white/5 transition-all flex items-center gap-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Vista Previa
                  </button>
                )}
              </div>
            </form>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Correo Corporativo
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="asesor@noveka.co"
                  className="w-full liquid-input rounded-xl pl-10 pr-4 py-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full liquid-input rounded-xl pl-10 pr-4 py-3 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-sapphire glass-sheen rounded-xl py-3.5 text-sm font-semibold text-white flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verificando acceso...
                </>
              ) : (
                <>
                  <span>Iniciar Sesión</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-[11px] text-[#94A3B8]/80 text-center">
            Solo cuentas habilitadas por administración en Supabase Auth.
          </p>

          <div className="mt-5 pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                {configured ? "Supabase Auth Activo" : "Pendiente Anon Key"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {!showKeyConfig && (
                <button
                  type="button"
                  onClick={() => setShowKeyConfig(true)}
                  className="hover:text-[#60A5FA] transition-colors"
                >
                  Configurar Key
                </button>
              )}
              {onEnterDemoMode && (
                <button
                  type="button"
                  onClick={onEnterDemoMode}
                  className="inline-flex items-center gap-1 text-[#60A5FA] hover:text-blue-300 font-medium transition-colors"
                >
                  <Sparkles className="h-3 w-3" />
                  Explorar Demo
                </button>
              )}
              {backHref && (
                <Link
                  href={backHref}
                  className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-white font-medium transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Volver al sitio
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
