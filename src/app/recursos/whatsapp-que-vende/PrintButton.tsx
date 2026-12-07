"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center justify-center gap-2 rounded-2xl bg-white/[0.05] border border-white/15 px-5 min-h-[48px] text-sm font-semibold text-[#F8FAFC] hover:bg-white/10 cursor-pointer"
    >
      <Printer className="h-4 w-4 text-[#60A5FA]" />
      <span>Imprimir o guardar en PDF</span>
    </button>
  );
}
