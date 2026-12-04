"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X, Sparkles } from "lucide-react";

export type ToastVariant = "success" | "error" | "info" | "realtime";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (title: string, description?: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, description?: string, variant: ToastVariant = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      setTimeout(() => {
        removeToast(id);
      }, 4200);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto liquid-glass-elevated rounded-2xl p-3.5 flex items-start gap-3 animate-modal-pop border border-white/10"
          >
            <div className="mt-0.5 shrink-0">
              {t.variant === "success" && (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              )}
              {t.variant === "error" && (
                <AlertCircle className="h-5 w-5 text-rose-400" />
              )}
              {t.variant === "realtime" && (
                <Sparkles className="h-5 w-5 text-[#60A5FA]" />
              )}
              {t.variant === "info" && (
                <Info className="h-5 w-5 text-[#3B82F6]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#F8FAFC] leading-snug">
                {t.title}
              </p>
              {t.description && (
                <p className="mt-0.5 text-xs text-[#94A3B8] leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-[#94A3B8] hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5"
              aria-label="Cerrar notificación"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast debe usarse dentro de ToastProvider");
  }
  return ctx;
}
