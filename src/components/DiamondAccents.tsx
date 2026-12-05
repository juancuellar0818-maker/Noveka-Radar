"use client";

import React from "react";

interface DiamondIconProps {
  className?: string;
}

/**
 * Minimalist faceted diamond icon in Noveka Sapphire / Ice Blue / Translucent Silver.
 */
export function DiamondFacetIcon({ className = "w-4 h-4" }: DiamondIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6.5 4.5H17.5L21.5 9.8L12 20.5L2.5 9.8L6.5 4.5Z"
        fill="url(#noveka_diamond_fill)"
        stroke="url(#noveka_diamond_stroke)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 9.8H21.5M6.5 4.5L9.2 9.8L12 20.5M17.5 4.5L14.8 9.8L12 20.5M9.2 9.8L12 4.5L14.8 9.8"
        stroke="rgba(248, 250, 252, 0.55)"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient
          id="noveka_diamond_fill"
          x1="4"
          y1="4"
          x2="20"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient
          id="noveka_diamond_stroke"
          x1="2.5"
          y1="4.5"
          x2="21.5"
          y2="20.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#60A5FA" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.7" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Subtle geometric 4-point diamond spark marker for KPI cards and dividers.
 */
export function DiamondSparkMark({ className = "w-3 h-3" }: DiamondIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 1L10.1 5.9L15 8L10.1 10.1L8 15L5.9 10.1L1 8L5.9 5.9L8 1Z"
        fill="url(#noveka_spark_grad)"
      />
      <defs>
        <linearGradient
          id="noveka_spark_grad"
          x1="1"
          y1="1"
          x2="15"
          y2="15"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.65" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Ultra-subtle geometric diamond-facet ambient backdrop behind the Hero section.
 * Strictly pointer-events-none and aria-hidden so text contrast and clicks stay unaffected.
 */
export function HeroDiamondBackdrop() {
  return (
    <div
      className="pointer-events-none select-none absolute inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Central sapphire-diamond halo */}
      <div className="animate-diamond-breath absolute left-1/2 top-4 -translate-x-1/2 h-[340px] w-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.18)_0%,rgba(29,78,216,0.08)_42%,transparent_72%)] blur-2xl" />

      {/* Subtle geometric diamond prism lines */}
      <svg
        className="absolute left-1/2 top-0 -translate-x-1/2 w-[920px] max-w-none h-[440px] opacity-35"
        viewBox="0 0 920 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M460 22L690 156L460 404L230 156L460 22Z"
          stroke="url(#hero_facet_line)"
          strokeWidth="0.9"
        />
        <path
          d="M230 156H690M460 22V404M345 89L460 156L575 89"
          stroke="url(#hero_facet_inner)"
          strokeWidth="0.7"
        />
        {/* Tiny side diamond points */}
        <path
          d="M150 116L156 122L150 128L144 122L150 116Z"
          fill="rgba(147, 197, 253, 0.35)"
        />
        <path
          d="M770 116L776 122L770 128L764 122L770 116Z"
          fill="rgba(147, 197, 253, 0.35)"
        />
        <defs>
          <linearGradient
            id="hero_facet_line"
            x1="460"
            y1="22"
            x2="460"
            y2="404"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.32" />
            <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id="hero_facet_inner"
            x1="230"
            y1="156"
            x2="690"
            y2="156"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
            <stop offset="50%" stopColor="#E2E8F0" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
