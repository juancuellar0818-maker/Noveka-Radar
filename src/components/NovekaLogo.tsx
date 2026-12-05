"use client";

import React from "react";
import { Radio } from "lucide-react";

interface NovekaLogoProps {
  compact?: boolean;
}

export function NovekaLogo({ compact = false }: NovekaLogoProps) {
  return (
    <div className="flex items-center gap-2.5 sm:gap-3 select-none min-w-0">
      {/* Minimalist Geometric Noveka Emblem */}
      <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/30 via-blue-900/40 to-obsidian border border-blue-400/30 shadow-[0_0_25px_-4px_rgba(59,130,246,0.55)]">
        <svg
          width="22"
          height="22"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white"
        >
          <path
            d="M5.5 22V6L16.5 18.5V6"
            stroke="url(#noveka_grad)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 22L22.5 14L16.5 6"
            stroke="#60A5FA"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.9"
          />
          <circle cx="22.5" cy="14" r="2.2" fill="#60A5FA" />
          <defs>
            <linearGradient
              id="noveka_grad"
              x1="5.5"
              y1="6"
              x2="22.5"
              y2="22"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#F8FAFC" />
              <stop offset="1" stopColor="#60A5FA" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-base sm:text-lg font-semibold tracking-tight text-[#F8FAFC]">
              NOVEKA
            </span>
            <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-medium tracking-wide text-[#60A5FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] whitespace-nowrap">
              <Radio className="h-2.5 w-2.5 sm:h-3 sm:w-3 animate-pulse text-blue-400" />
              B2B Radar
            </span>
          </div>
          <span className="hidden sm:block text-[11px] text-[#94A3B8] tracking-wide truncate">
            Prospección Comercial Inteligente · Colombia
          </span>
        </div>
      )}
    </div>
  );
}
