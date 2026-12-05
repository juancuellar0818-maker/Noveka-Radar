"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Lock,
  User,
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
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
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
        "Pega el token JWT 'anon public' de tu proyecto Supabase.",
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
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        toast("Bienvenido a Noveka Radar", "Sincronizando pipeline en vivo...", "success");
        onAuthenticated();
      } else {
        if (!fullName.trim()) {
          toast("Nombre requerido", "Ingresa tu nombre completo para el equipo.", "error");
          setLoading(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });
        if (error) throw error;

        if (data.user) {
          // Attempt profile upsert so team members appear immediately with equitable role
          await supabase.from("profiles").upsert(
            {
              id: data.user.id,
              full_name: fullName.trim(),
              email: email.trim(),
              role: "Asesor Comercial",
              is_active: true,
            },
            { onConflict: "id" }
          );
        }

        if (data.session) {
          toast(
            "Cuenta Noveka creada",
            `Bienvenido al equipo, ${fullName.trim()}`,
            "success"
          );
          onAuthenticated();
        } else {
          toast(
            "Registro exitoso",
            "Revisa tu correo si la confirmación está activa, o inicia sesión directamente.",
            "info"
          );
          setMode("login");
        }
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Error de autenticación en Supabase";
      toast("No se pudo autenticar", msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full noveka-ambient-bg flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle Ambient Orbs */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[680px] rounded-full bg-blue-600/15 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-10 h-[300px] w-[420px] rounded-full bg-blue-500/10 blur-[110px]" />

      <div className="w-full max-w-md z-10 animate-modal-pop">
        <div className="flex justify-center mb-7">
          <NovekaLogo />
        </div>

        <div className="liquid-glass-elevated rounded-3xl p-7 sm:p-8">
          {/* Segmented Switch Login / Registro */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#05070B]/80 border border-white/[0.07] mb-6">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`py-2.5 text-xs font-semibold rounded-xl transition-all duration-300 ease-apple ${
                mode === "login"
                  ? "bg-gradient-to-b from-blue-600/90 to-blue-700/90 text-white shadow-[0_4px_14px_rgba(29,78,216,0.45)] border border-blue-400/30"
                  : "text-[#94A3B8] hover:text-white"
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`py-2.5 text-xs font-semibold rounded-xl transition-all duration-300 ease-apple ${
                mode === "register"
                  ? "bg-gradient-to-b from-blue-600/90 to-blue-700/90 text-white shadow-[0_4px_14px_rgba(29,78,216,0.45)] border border-blue-400/30"
                  : "text-[#94A3B8] hover:text-white"
              }`}
            >
              Unirse al Equipo
            </button>
          </div>

          <div className="mb-6">
            <h1 className="text-xl font-semibold text-[#F8FAFC] tracking-tight">
              {mode === "login"
                ? title || "Acceso Ejecutivo Noveka"
                : "Registro de Asesor Noveka"}
            </h1>
            <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
              {mode === "login"
                ? subtitle ||
                  "Colaboración sincronizada en tiempo real para evitar contactos duplicados."
                : "Todos los miembros cuentan con acceso equitativo al Radar y Pipeline B2B."}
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
                Detectamos el placeholder{" "}
                <code className="text-blue-300">[TU_SUPABASE_ANON_KEY]</code> en{" "}
                <code className="text-blue-300">.env.local</code>. Pega tu Anon Key
                pública para conectar en vivo con{" "}
                <span className="text-slate-200">xfuockekqduaxnqqfmlc.supabase.co</span>:
              </p>
              <input
                type="password"
                value={anonKeyInput}
                onChange={(e) => setAnonKeyInput(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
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
            {mode === "register" && (
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                  Nombre Completo (visible en el CRM)
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej. Camila Restrepo"
                    className="w-full liquid-input rounded-xl pl-10 pr-4 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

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
                  className="w-full liquid-input rounded-xl pl-10 pr-4 py-2.5 text-sm"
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
                  className="w-full liquid-input rounded-xl pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-sapphire rounded-xl py-3 text-sm font-semibold text-white flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  {mode === "login" ? "Entrar al Radar B2B" : "Crear Cuenta de Equipo"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/[0.07] flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                {configured ? "Supabase Realtime Activo" : "Pendiente Anon Key"}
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
