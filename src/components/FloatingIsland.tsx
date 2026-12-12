"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bot,
  Calendar,
  Check,
  Clapperboard,
  FileText,
  GripVertical,
  LayoutTemplate,
  Lock,
  MessageSquare,
  Radar,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * Isla flotante de herramientas de /aliados.
 *
 * Se puede reordenar dentro de la misma isla:
 * - Botón "Ordenar" (o mantener pulsada una herramienta medio segundo) entra en modo ordenar.
 * - En modo ordenar: arrastrar con mouse o dedo, o tocar una herramienta para dejarla
 *   seleccionada y moverla con las flechas (botones o teclado ← →).
 * El orden se guarda en localStorage por usuario y se restaura al volver.
 */

export type IslandToolId =
  | "radar"
  | "calendario"
  | "estudio-video"
  | "plantillas"
  | "bandeja"
  | "agentes"
  | "cotizador"
  | "metricas";

export const DEFAULT_ISLAND_ORDER: IslandToolId[] = [
  "radar",
  "calendario",
  "estudio-video",
  "plantillas",
  "bandeja",
  "agentes",
  "cotizador",
  "metricas",
];

interface ToolDef {
  id: IslandToolId;
  label: string;
  Icon: LucideIcon;
  href?: string;
  badge: string;
  tone: "green" | "blue" | "muted";
}

const STORAGE_PREFIX = "noveka:isla-orden:";

function storageKey(userKey: string) {
  return `${STORAGE_PREFIX}${userKey}`;
}

/** Lee el orden guardado y lo completa con herramientas nuevas que no existían cuando se guardó. */
export function readIslandOrder(userKey: string | null): IslandToolId[] {
  if (!userKey || typeof window === "undefined") return DEFAULT_ISLAND_ORDER;
  try {
    const raw = window.localStorage.getItem(storageKey(userKey));
    if (!raw) return DEFAULT_ISLAND_ORDER;
    const saved = JSON.parse(raw) as unknown;
    if (!Array.isArray(saved)) return DEFAULT_ISLAND_ORDER;
    const valid = saved.filter((x): x is IslandToolId => DEFAULT_ISLAND_ORDER.includes(x as IslandToolId));
    const unique = Array.from(new Set(valid));
    const missing = DEFAULT_ISLAND_ORDER.filter((id) => !unique.includes(id));
    return [...unique, ...missing];
  } catch {
    return DEFAULT_ISLAND_ORDER;
  }
}

function saveIslandOrder(userKey: string | null, order: IslandToolId[]) {
  if (!userKey) return;
  try {
    window.localStorage.setItem(storageKey(userKey), JSON.stringify(order));
  } catch {
    /* almacenamiento lleno o bloqueado: el orden vive solo en esta visita */
  }
}

function move<T>(arr: T[], from: number, to: number): T[] {
  const next = arr.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const LONG_PRESS_MS = 480;

interface FloatingIslandProps {
  pathname: string;
  owner: boolean;
  /** Herramientas que puede ver este usuario (las demás no se muestran). */
  allowed: readonly IslandToolId[];
  /** Identificador estable del usuario (id de Supabase). */
  userKey: string | null;
  onOrderChange?: (order: IslandToolId[]) => void;
}

export function FloatingIsland({ pathname, owner, allowed, userKey, onOrderChange }: FloatingIslandProps) {
  const tools = useMemo<Record<IslandToolId, ToolDef>>(
    () => ({
      radar: { id: "radar", label: "Radar B2B", Icon: Radar, href: "/aliados", badge: "Activo", tone: "green" },
      calendario: owner
        ? { id: "calendario", label: "Mi Calendario", Icon: Calendar, href: "/aliados/calendario", badge: "Exclusivo", tone: "blue" }
        : { id: "calendario", label: "Citas Web", Icon: Calendar, badge: "Próximamente", tone: "muted" },
      "estudio-video": { id: "estudio-video", label: "Estudio de Video", Icon: Clapperboard, href: "/aliados/estudio-video", badge: "Activo", tone: "green" },
      plantillas: { id: "plantillas", label: "Plantillas web", Icon: LayoutTemplate, href: "/aliados/plantillas", badge: "Nuevo", tone: "green" },
      bandeja: { id: "bandeja", label: "Bandeja de chats", Icon: MessageSquare, href: "/aliados/bandeja", badge: "Nuevo", tone: "green" },
      agentes: { id: "agentes", label: "Agentes IA", Icon: Bot, badge: "Próximamente", tone: "muted" },
      cotizador: { id: "cotizador", label: "Cotizador PDF", Icon: FileText, badge: "Próximamente", tone: "muted" },
      metricas: { id: "metricas", label: "Métricas de videos", Icon: BarChart3, href: "/aliados/metricas", badge: "Nuevo", tone: "green" },
    }),
    [owner]
  );

  const [fullOrder, setOrder] = useState<IslandToolId[]>(DEFAULT_ISLAND_ORDER);
  const order = useMemo(() => fullOrder.filter((id) => allowed.includes(id)), [fullOrder, allowed]);
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<IslandToolId | null>(null);
  const [dragId, setDragId] = useState<IslandToolId | null>(null);
  const [announce, setAnnounce] = useState("");

  const itemRefs = useRef(new Map<IslandToolId, HTMLElement>());
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pressTimer = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const dragState = useRef<{ id: IslandToolId; pointerId: number; startX: number; moved: boolean } | null>(null);
  const loadedFor = useRef<string | null>(null);

  // Restaurar el orden del usuario.
  useEffect(() => {
    if (!userKey || loadedFor.current === userKey) return;
    loadedFor.current = userKey;
    const restored = readIslandOrder(userKey);
    setOrder(restored);
    onOrderChange?.(restored.filter((id) => allowed.includes(id)));
  }, [userKey, onOrderChange, allowed]);

  const commit = useCallback(
    (next: IslandToolId[]) => {
      setOrder(next);
      saveIslandOrder(userKey, next);
      onOrderChange?.(next);
    },
    [userKey, onOrderChange]
  );

  const label = (id: IslandToolId) => tools[id].label;

  const moveSelected = useCallback(
    (delta: -1 | 1) => {
      if (!selected) return;
      const from = order.indexOf(selected);
      const to = from + delta;
      if (to < 0 || to >= order.length) return;
      commit(move(order, from, to));
      setAnnounce(`${label(selected)}: posición ${to + 1} de ${order.length}`);
      requestAnimationFrame(() => {
        itemRefs.current.get(selected)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, order, commit]
  );

  const enterEdit = (id: IslandToolId | null) => {
    setEditing(true);
    setSelected(id);
    setAnnounce(
      id
        ? `Modo ordenar. ${label(id)} seleccionada. Usa las flechas para moverla.`
        : "Modo ordenar. Elige una herramienta y muévela con las flechas o arrastrándola."
    );
  };

  const exitEdit = () => {
    setEditing(false);
    setSelected(null);
    setDragId(null);
    setAnnounce("Orden guardado.");
  };

  const reset = () => {
    commit(DEFAULT_ISLAND_ORDER);
    setAnnounce("Orden original restaurado.");
  };

  // Escape sale del modo ordenar.
  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") exitEdit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing]);

  const clearPress = () => {
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };

  // ── Arrastrar con puntero (mouse, dedo o lápiz) ──
  const onPointerDown = (id: IslandToolId) => (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    if (!editing) {
      // Mantener pulsado medio segundo entra a modo ordenar con esa herramienta elegida.
      clearPress();
      const startX = e.clientX;
      const startY = e.clientY;
      const el = e.currentTarget;
      const cancelIfMoves = (ev: PointerEvent) => {
        if (Math.abs(ev.clientX - startX) > 8 || Math.abs(ev.clientY - startY) > 8) {
          clearPress();
          el.removeEventListener("pointermove", cancelIfMoves);
        }
      };
      el.addEventListener("pointermove", cancelIfMoves);
      pressTimer.current = window.setTimeout(() => {
        el.removeEventListener("pointermove", cancelIfMoves);
        suppressClick.current = true;
        if (navigator.vibrate) navigator.vibrate(12);
        enterEdit(id);
      }, LONG_PRESS_MS);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = { id, pointerId: e.pointerId, startX: e.clientX, moved: false };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const st = dragState.current;
    if (!st || st.pointerId !== e.pointerId) return;
    if (!st.moved) {
      if (Math.abs(e.clientX - st.startX) < 6) return;
      st.moved = true;
      setDragId(st.id);
      setSelected(st.id);
    }
    // ¿Sobre qué herramienta está el puntero? (sirve en una fila o en varias)
    const from = order.indexOf(st.id);
    let to = from;
    order.forEach((oid, idx) => {
      const el = itemRefs.current.get(oid);
      if (!el || oid === st.id) return;
      const r = el.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      const mid = r.left + r.width / 2;
      if ((idx > from && e.clientX > mid && e.clientX < r.right) || (idx < from && e.clientX < mid && e.clientX > r.left)) to = idx;
    });
    if (to !== from) commit(move(order, from, to));

    // Desplazar la isla si el puntero llega al borde.
    const sc = scrollerRef.current;
    if (sc) {
      const r = sc.getBoundingClientRect();
      if (e.clientX < r.left + 36) sc.scrollLeft -= 12;
      else if (e.clientX > r.right - 36) sc.scrollLeft += 12;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    clearPress();
    const st = dragState.current;
    if (!st || st.pointerId !== e.pointerId) return;
    dragState.current = null;
    if (st.moved) {
      setDragId(null);
      setAnnounce(`${label(st.id)} quedó en la posición ${order.indexOf(st.id) + 1} de ${order.length}.`);
    } else {
      // Toque sin arrastre: seleccionar / deseleccionar.
      setSelected((cur) => (cur === st.id ? null : st.id));
    }
  };

  const onItemKeyDown = (id: IslandToolId) => (e: React.KeyboardEvent<HTMLElement>) => {
    if (!editing) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected((cur) => (cur === id ? null : id));
      setAnnounce(`${label(id)} ${selected === id ? "sin seleccionar" : "seleccionada. Usa las flechas para moverla."}`);
      return;
    }
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && selected === id) {
      e.preventDefault();
      moveSelected(e.key === "ArrowLeft" ? -1 : 1);
      requestAnimationFrame(() => itemRefs.current.get(id)?.focus());
    }
  };

  const onLinkClick = (e: React.MouseEvent) => {
    if (editing || suppressClick.current) {
      e.preventDefault();
      suppressClick.current = false;
    }
  };

  const selIdx = selected ? order.indexOf(selected) : -1;

  return (
    <nav
      aria-label="Herramientas de Aliados Noveka"
      className={`pointer-events-auto max-w-[1600px] mx-auto liquid-glass-elevated rounded-2xl border px-2 sm:px-3 py-2 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.8),0_0_24px_-8px_rgba(59,130,246,0.28)] transition-colors duration-300 ${
        editing ? "border-blue-400/40" : "border-white/[0.12]"
      }`}
      onContextMenu={(e) => {
        if (pressTimer.current || editing) e.preventDefault();
      }}
    >
      <div className={`flex items-center gap-2 ${editing ? "flex-wrap sm:flex-nowrap" : ""}`}>
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#94A3B8] pl-1 pr-0.5 shrink-0 hidden lg:inline">
          {editing ? "Ordenando:" : "Aliados Noveka:"}
        </span>

        <div
          ref={scrollerRef}
          role={editing ? "listbox" : undefined}
          aria-label={editing ? "Orden de herramientas" : undefined}
          aria-orientation={editing ? "horizontal" : undefined}
          className={`flex items-center gap-2 flex-1 min-w-0 py-0.5 select-none [-webkit-touch-callout:none] ${
            editing ? "flex-wrap basis-full sm:basis-auto sm:flex-nowrap sm:overflow-x-auto no-scrollbar" : "overflow-x-auto no-scrollbar"
          }`}
        >
          {order.map((id) => {
            const t = tools[id];
            const active = t.href ? (t.href === "/aliados" ? pathname === "/aliados" : pathname.startsWith(t.href)) : false;
            const isSel = editing && selected === id;
            const isDrag = dragId === id;
            const locked = !t.href;

            const base =
              "relative inline-flex items-center gap-2 rounded-xl px-3 sm:px-3.5 py-2 min-h-[44px] text-xs font-semibold shrink-0 border transition-[background-color,border-color,box-shadow,transform,color] duration-300 ease-apple focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]";
            const look = locked
              ? "bg-white/[0.02] border-white/[0.06] text-[#94A3B8]/70 font-medium"
              : active
              ? "bg-gradient-to-r from-blue-600/35 to-blue-500/25 border-blue-400/50 text-white shadow-[0_0_18px_-4px_rgba(59,130,246,0.55)]"
              : "bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-[#94A3B8] hover:text-white";
            const editLook = editing
              ? `touch-none cursor-grab active:cursor-grabbing ${isSel ? "!border-[#60A5FA] ring-2 ring-[#60A5FA]/40 !text-white" : ""} ${
                  isDrag ? "scale-[1.06] shadow-[0_12px_30px_-8px_rgba(59,130,246,0.7)] z-10" : ""
                } ${!isSel && !isDrag ? "animate-island-wiggle" : ""}`
              : locked
              ? "cursor-not-allowed"
              : "";

            const content = (
              <>
                {editing && <GripVertical className="h-3.5 w-3.5 -ml-1 text-[#60A5FA]/80" aria-hidden="true" />}
                <t.Icon className={`h-3.5 w-3.5 ${locked ? "text-[#94A3B8]/50" : "text-[#60A5FA]"}`} aria-hidden="true" />
                <span className="whitespace-nowrap">{t.label}</span>
                {!editing && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                      t.tone === "green"
                        ? "bg-emerald-500/20 border-emerald-400/35 text-emerald-300"
                        : t.tone === "blue"
                        ? "bg-blue-500/20 border-blue-400/35 text-[#60A5FA]"
                        : "bg-white/[0.05] border-white/[0.08] text-[#94A3B8]/80 font-medium normal-case tracking-normal"
                    }`}
                  >
                    {t.tone === "muted" && <Lock className="h-2.5 w-2.5" aria-hidden="true" />}
                    {t.badge}
                  </span>
                )}
              </>
            );

            const common = {
              ref: (el: HTMLElement | null) => {
                if (el) itemRefs.current.set(id, el);
                else itemRefs.current.delete(id);
              },
              onPointerDown: onPointerDown(id),
              onPointerMove,
              onPointerUp,
              onPointerCancel: onPointerUp,
              onPointerLeave: () => {
                if (!editing) clearPress();
              },
              onKeyDown: onItemKeyDown(id),
              className: `${base} ${look} ${editLook}`,
            };

            if (editing) {
              return (
                <div
                  key={id}
                  {...common}
                  role="option"
                  tabIndex={0}
                  aria-selected={isSel}
                  aria-label={`${t.label}, posición ${order.indexOf(id) + 1} de ${order.length}`}
                >
                  {content}
                </div>
              );
            }

            if (locked) {
              return (
                <span key={id} {...common} aria-disabled="true" title={`${t.label} estará disponible próximamente`}>
                  {content}
                </span>
              );
            }

            return (
              <Link
                key={id}
                href={t.href!}
                {...common}
                aria-current={active ? "page" : undefined}
                onClick={onLinkClick}
                draggable={false}
              >
                {content}
              </Link>
            );
          })}
        </div>

        {/* Controles del modo ordenar */}
        {editing ? (
          <div className="flex items-center gap-1 shrink-0 ml-auto sm:ml-0 sm:pl-1 sm:border-l border-white/10">
            <button
              type="button"
              onClick={() => moveSelected(-1)}
              disabled={selIdx <= 0}
              aria-label="Mover a la izquierda"
              className="h-11 w-11 grid place-items-center rounded-xl text-[#F8FAFC] bg-white/[0.05] border border-white/10 hover:bg-white/[0.1] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => moveSelected(1)}
              disabled={selIdx < 0 || selIdx >= order.length - 1}
              aria-label="Mover a la derecha"
              className="h-11 w-11 grid place-items-center rounded-xl text-[#F8FAFC] bg-white/[0.05] border border-white/10 hover:bg-white/[0.1] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={reset}
              aria-label="Restablecer orden original"
              title="Restablecer orden original"
              className="hidden sm:grid h-11 w-11 place-items-center rounded-xl text-[#94A3B8] hover:text-white bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={exitEdit}
              className="btn-sapphire h-11 px-3 sm:px-4 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold"
            >
              <Check className="h-4 w-4" />
              <span>Listo</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => enterEdit(pathnameToTool(pathname))}
            aria-label="Ordenar herramientas"
            title="Ordenar herramientas (también puedes mantener pulsada una)"
            className="shrink-0 h-11 w-11 grid place-items-center rounded-xl text-[#94A3B8] hover:text-white bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        )}
      </div>

      {editing && (
        <p className="px-1 pt-1.5 text-[11px] text-[#94A3B8] leading-snug">
          Arrastra una herramienta, o tócala y muévela con las flechas. Se guarda solo.
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </nav>
  );
}

function pathnameToTool(pathname: string): IslandToolId | null {
  if (pathname === "/aliados") return "radar";
  const seg = pathname.split("/")[2];
  return (DEFAULT_ISLAND_ORDER as string[]).includes(seg) ? (seg as IslandToolId) : null;
}

/** Ruta de cada herramienta navegable, para la dirección de la animación entre páginas. */
export const ISLAND_ROUTES: Partial<Record<IslandToolId, string>> = {
  radar: "/aliados",
  calendario: "/aliados/calendario",
  "estudio-video": "/aliados/estudio-video",
  plantillas: "/aliados/plantillas",
  bandeja: "/aliados/bandeja",
  metricas: "/aliados/metricas",
};
