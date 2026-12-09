"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  AtSign,
  Bot,
  CheckCheck,
  Clock,
  Inbox,
  Info,
  Instagram,
  Loader2,
  MessageSquare,
  Music2,
  Pause,
  Play,
  RefreshCw,
  Search,
  Send,
  UserRound,
  X,
} from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

/* ────────────────────────── Tipos ────────────────────────── */

interface Conversation {
  id: string;
  platform: "instagram" | "tiktok" | "other";
  participant_name: string | null;
  participant_username: string | null;
  participant_picture?: string | null;
  ai_paused: boolean;
  needs_human: boolean;
  is_bot?: boolean;
  unread_count: number;
  last_message_at: string;
  last_message_preview: string | null;
  created_at?: string;
}
interface Message {
  id: string;
  conversation_id: string;
  direction: "in" | "out";
  sender_type: "customer" | "ai" | "human";
  body: string;
  escalated: boolean;
  created_at: string;
}
interface Pending {
  key: string;
  conversation_id: string;
  body: string;
  created_at: string;
  status: "sending" | "failed";
  pauseAi: boolean;
}

type Filter = "all" | "human" | "unread" | "instagram" | "tiktok";
type LoadState = "loading" | "ready" | "error";

const SEND_URL =
  process.env.NEXT_PUBLIC_N8N_INBOX_SEND_URL ||
  "https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-inbox-send";

const TZ = "America/Bogota";
const MAX_LEN = 1000;

/* ────────────────────────── Utilidades de fecha ────────────────────────── */

function dayKey(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });
}

function dayLabel(iso: string) {
  const k = dayKey(iso);
  const today = dayKey(new Date().toISOString());
  const yest = dayKey(new Date(Date.now() - 864e5).toISOString());
  if (k === today) return "Hoy";
  if (k === yest) return "Ayer";
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  const s = d.toLocaleDateString("es-CO", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const hourFmt = (iso: string) =>
  new Date(iso).toLocaleTimeString("es-CO", { timeZone: TZ, hour: "numeric", minute: "2-digit" });

/** "ahora", "5 min", "14:20", "ayer", "lun", "7 dic". */
function shortWhen(iso: string, now: number) {
  const diff = (now - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "ahora";
  if (diff < 3600) return `${Math.floor(diff / 60)} min`;
  const k = dayKey(iso);
  if (k === dayKey(new Date(now).toISOString())) return hourFmt(iso);
  if (k === dayKey(new Date(now - 864e5).toISOString())) return "ayer";
  if (diff < 6 * 864e5) return new Date(iso).toLocaleDateString("es-CO", { timeZone: TZ, weekday: "short" }).replace(".", "");
  return new Date(iso).toLocaleDateString("es-CO", { timeZone: TZ, day: "numeric", month: "short" }).replace(".", "");
}

function displayName(c: Conversation) {
  return c.participant_name || (c.participant_username ? `@${c.participant_username}` : "Sin nombre");
}

function initials(c: Conversation) {
  const base = (c.participant_name || c.participant_username || "?").replace(/^@/, "").trim();
  const parts = base.split(/\s+/).filter(Boolean);
  const two = parts.length > 1 ? parts[0][0] + parts[1][0] : base.slice(0, 2);
  return two.toUpperCase();
}

/** Tono estable por persona para el avatar con iniciales (todos dentro de la paleta azul). */
const AVATAR_TONES = [
  "from-[#1D4ED8] to-[#3B82F6]",
  "from-[#1E3A8A] to-[#60A5FA]",
  "from-[#0F766E] to-[#3B82F6]",
  "from-[#3730A3] to-[#60A5FA]",
  "from-[#0B0F17] to-[#1D4ED8]",
];
function tone(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

function isMissingTable(err: { code?: string; message?: string } | null) {
  if (!err) return false;
  return err.code === "42P01" || err.code === "PGRST205" || /does not exist|schema cache/i.test(err.message || "");
}

/* ────────────────────────── Piezas pequeñas ────────────────────────── */

function NetBadge({ p, className = "" }: { p: Conversation["platform"]; className?: string }) {
  const label = p === "instagram" ? "Instagram" : p === "tiktok" ? "TikTok" : "Otra red";
  return (
    <span
      title={label}
      aria-label={label}
      className={`grid place-items-center rounded-full border border-[#05070B] ${
        p === "instagram"
          ? "bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF]"
          : p === "tiktok"
          ? "bg-[#0B0F17] ring-1 ring-cyan-300/40"
          : "bg-[#1E293B]"
      } ${className}`}
    >
      {p === "instagram" ? (
        <Instagram className="h-2.5 w-2.5 text-white" aria-hidden="true" />
      ) : p === "tiktok" ? (
        <Music2 className="h-2.5 w-2.5 text-cyan-200" aria-hidden="true" />
      ) : (
        <MessageSquare className="h-2.5 w-2.5 text-white" aria-hidden="true" />
      )}
    </span>
  );
}

function Avatar({ c, size = 44 }: { c: Conversation; size?: number }) {
  const [broken, setBroken] = useState(false);
  const pic = c.participant_picture && !broken ? c.participant_picture : null;
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      {pic ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={pic}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="h-full w-full rounded-full object-cover border border-white/10"
        />
      ) : (
        <span
          aria-hidden="true"
          className={`h-full w-full rounded-full bg-gradient-to-br ${tone(c.id)} grid place-items-center font-bold text-white border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]`}
          style={{ fontSize: Math.round(size * 0.34) }}
        >
          {initials(c)}
        </span>
      )}
      <NetBadge p={c.platform} className="absolute -bottom-0.5 -right-0.5 h-[18px] w-[18px]" />
    </span>
  );
}

function StatusPill({ c, compact = false }: { c: Conversation; compact?: boolean }) {
  if (c.is_bot)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-violet-400/12 border border-violet-300/35 px-2 py-0.5 text-[10px] font-semibold text-violet-200 whitespace-nowrap">
        <Bot className="h-3 w-3" aria-hidden="true" />
        {compact ? "Bot" : "Es un bot"}
      </span>
    );
  if (c.needs_human)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/12 border border-amber-300/35 px-2 py-0.5 text-[10px] font-semibold text-amber-200 whitespace-nowrap">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        {compact ? "Persona" : "Requiere persona"}
      </span>
    );
  if (c.ai_paused)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-[#CBD5E1] whitespace-nowrap">
        <UserRound className="h-3 w-3" aria-hidden="true" />
        {compact ? "Humano" : "Atiende el equipo"}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/12 border border-blue-400/35 px-2 py-0.5 text-[10px] font-semibold text-[#93C5FD] whitespace-nowrap">
      <Bot className="h-3 w-3" aria-hidden="true" />
      {compact ? "IA" : "IA activa"}
    </span>
  );
}

function ListSkeleton() {
  return (
    <ul aria-hidden="true" className="p-2 space-y-1">
      {Array.from({ length: 7 }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 px-2 py-3">
          <span className="h-11 w-11 rounded-full bg-white/[0.06] animate-pulse" />
          <span className="flex-1 space-y-2">
            <span className="block h-3 w-2/5 rounded bg-white/[0.07] animate-pulse" />
            <span className="block h-2.5 w-4/5 rounded bg-white/[0.05] animate-pulse" />
          </span>
        </li>
      ))}
    </ul>
  );
}

function ThreadSkeleton() {
  return (
    <div aria-hidden="true" className="p-4 sm:p-6 space-y-4">
      {[60, 40, 72, 35, 55].map((w, i) => (
        <div key={i} className={`flex ${i % 2 ? "justify-end" : "justify-start"}`}>
          <span className="h-12 rounded-2xl bg-white/[0.06] animate-pulse" style={{ width: `${w}%` }} />
        </div>
      ))}
    </div>
  );
}

/* ────────────────────────── Bandeja ────────────────────────── */

export function InboxApp() {
  const router = useRouter();
  const [booting, setBooting] = useState(true);
  const [convState, setConvState] = useState<LoadState>("loading");
  const [convError, setConvError] = useState("");
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [msgState, setMsgState] = useState<LoadState>("loading");
  const [pending, setPending] = useState<Pending[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [pauseOnSend, setPauseOnSend] = useState(true);
  const [busyToggle, setBusyToggle] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const [newBelow, setNewBelow] = useState(0);
  const [live, setLive] = useState<"connecting" | "live" | "off">("connecting");
  const [now, setNow] = useState(() => Date.now());

  const scrollRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const selRef = useRef<string | null>(null);
  selRef.current = selId;
  const pendingRef = useRef<Pending[]>([]);
  pendingRef.current = pending;
  const atBottomRef = useRef(true);
  atBottomRef.current = atBottom;

  // Reloj para los "hace 5 min".
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const loadConvs = useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data, error } = await sb
      .from("chat_conversations")
      .select("*")
      .order("last_message_at", { ascending: false })
      .limit(200);
    if (error) {
      setConvState("error");
      setConvError(
        isMissingTable(error)
          ? "La bandeja todavía no está conectada a la base de datos. Falta aplicar la migración de chats en Supabase."
          : "No se pudieron cargar los chats. Revisa tu conexión e inténtalo de nuevo."
      );
      return;
    }
    setConvs((data as Conversation[]) || []);
    setConvState("ready");
  }, []);

  const loadMsgs = useCallback(async (id: string) => {
    const sb = getSupabaseClient();
    if (!sb) return;
    setMsgState("loading");
    const { data, error } = await sb
      .from("chat_messages")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true })
      .limit(500);
    if (selRef.current !== id) return;
    if (error) {
      setMsgState("error");
      return;
    }
    setMsgs((data as Message[]) || []);
    setMsgState("ready");
    setAtBottom(true);
    setNewBelow(0);
    await sb.from("chat_conversations").update({ unread_count: 0 }).eq("id", id);
    setConvs((cur) => cur.map((c) => (c.id === id ? { ...c, unread_count: 0 } : c)));
  }, []);

  // Sesión + tiempo real.
  useEffect(() => {
    const sb = getSupabaseClient();
    if (!isSupabaseConfigured() || !sb) {
      router.replace("/aliados/login");
      return;
    }
    let ch: ReturnType<typeof sb.channel> | null = null;
    let alive = true;
    sb.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (!data.session) {
        router.replace("/aliados/login");
        return;
      }
      setBooting(false);
      loadConvs();
      ch = sb
        .channel("bandeja")
        .on("postgres_changes", { event: "*", schema: "public", table: "chat_conversations" }, (p) => {
          if (p.eventType === "UPDATE" || p.eventType === "INSERT") {
            const c = p.new as Conversation;
            setConvs((cur) => {
              const rest = cur.filter((x) => x.id !== c.id);
              const merged = c.id === selRef.current ? { ...c, unread_count: 0 } : c;
              return [merged, ...rest].sort((a, b) => b.last_message_at.localeCompare(a.last_message_at));
            });
          } else {
            loadConvs();
          }
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (p) => {
          const m = p.new as Message;
          if (m.conversation_id !== selRef.current) return;
          setMsgs((cur) => (cur.some((x) => x.id === m.id) ? cur : [...cur, m]));
          if (m.sender_type === "human") {
            setPending((cur) => {
              const i = cur.findIndex((x) => x.conversation_id === m.conversation_id && x.body.trim() === m.body.trim());
              return i === -1 ? cur : cur.filter((_, j) => j !== i);
            });
          }
          if (!atBottomRef.current) setNewBelow((n) => n + 1);
        })
        .subscribe((status) => {
          if (!alive) return;
          setLive(status === "SUBSCRIBED" ? "live" : status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT" ? "off" : "connecting");
        });
    });
    return () => {
      alive = false;
      if (ch) sb.removeChannel(ch);
    };
  }, [router, loadConvs]);

  useEffect(() => {
    if (selId) loadMsgs(selId);
    else setMsgs([]);
    setShowDetails(false);
  }, [selId, loadMsgs]);

  // Mantener el scroll abajo cuando llegan mensajes y el usuario ya estaba abajo.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (atBottomRef.current) el.scrollTop = el.scrollHeight;
  }, [msgs, pending, msgState]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (bottom !== atBottom) setAtBottom(bottom);
    if (bottom && newBelow) setNewBelow(0);
  };

  const jumpToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    setNewBelow(0);
  };

  // Caja de texto que crece con el contenido.
  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = `${Math.min(ta.scrollHeight, 168)}px`;
  }, [draft, selId]);

  const sel = convs.find((c) => c.id === selId) || null;

  const counts = useMemo(
    () => ({
      all: convs.length,
      human: convs.filter((c) => c.needs_human).length,
      unread: convs.filter((c) => c.unread_count > 0).length,
      instagram: convs.filter((c) => c.platform === "instagram").length,
      tiktok: convs.filter((c) => c.platform === "tiktok").length,
    }),
    [convs]
  );

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return convs.filter((c) => {
      if (filter === "human" && !c.needs_human) return false;
      if (filter === "unread" && c.unread_count === 0) return false;
      if ((filter === "instagram" || filter === "tiktok") && c.platform !== filter) return false;
      if (!q) return true;
      return [c.participant_name, c.participant_username, c.last_message_preview].some((v) => v?.toLowerCase().includes(q));
    });
  }, [convs, filter, query]);

  const threadPending = pending.filter((p) => p.conversation_id === selId);

  // Mensajes agrupados por día y por remitente consecutivo.
  const rows = useMemo(() => {
    type Row =
      | { kind: "day"; key: string; label: string }
      | { kind: "msg"; key: string; m: Message; first: boolean; last: boolean }
      | { kind: "note"; key: string; text: string };
    const out: Row[] = [];
    let prevDay = "";
    msgs.forEach((m, i) => {
      const d = dayKey(m.created_at);
      if (d !== prevDay) {
        out.push({ kind: "day", key: `d-${d}`, label: dayLabel(m.created_at) });
        prevDay = d;
      }
      const prev = msgs[i - 1];
      const next = msgs[i + 1];
      const near = (a?: Message, b?: Message) =>
        !!a && !!b && a.sender_type === b.sender_type && dayKey(a.created_at) === dayKey(b.created_at) &&
        Math.abs(new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) < 5 * 60_000;
      out.push({ kind: "msg", key: m.id, m, first: !near(prev, m), last: !near(m, next) });
      if (m.escalated) out.push({ kind: "note", key: `n-${m.id}`, text: "La IA pasó este chat a una persona del equipo" });
    });
    return out;
  }, [msgs]);

  async function togglePause() {
    const sb = getSupabaseClient();
    if (!sb || !sel || busyToggle) return;
    setBusyToggle(true);
    const next = !sel.ai_paused;
    setConvs((cur) => cur.map((c) => (c.id === sel.id ? { ...c, ai_paused: next } : c)));
    const { error } = await sb.from("chat_conversations").update({ ai_paused: next }).eq("id", sel.id);
    if (error) setConvs((cur) => cur.map((c) => (c.id === sel.id ? { ...c, ai_paused: !next } : c)));
    setBusyToggle(false);
  }

  async function markAttended() {
    const sb = getSupabaseClient();
    if (!sb || !sel) return;
    setConvs((cur) => cur.map((c) => (c.id === sel.id ? { ...c, needs_human: false } : c)));
    const { error } = await sb.from("chat_conversations").update({ needs_human: false }).eq("id", sel.id);
    if (error) setConvs((cur) => cur.map((c) => (c.id === sel.id ? { ...c, needs_human: true } : c)));
  }

  async function deliver(p: Pending) {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = await sb.auth.getSession();
    let ok = false;
    try {
      const res = await fetch(SEND_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          accessToken: data.session?.access_token || "",
          conversationId: p.conversation_id,
          text: p.body,
          pauseAi: p.pauseAi,
          clientKey: p.key,
        }),
      });
      ok = res.ok;
    } catch {
      ok = false;
    }
    if (!ok) {
      setPending((cur) => cur.map((x) => (x.key === p.key ? { ...x, status: "failed" } : x)));
      return;
    }
    if (p.pauseAi) setConvs((cur) => cur.map((c) => (c.id === p.conversation_id ? { ...c, ai_paused: true, needs_human: false } : c)));
    // Si el tiempo real tarda, recargar el hilo para mostrar el mensaje guardado.
    window.setTimeout(async () => {
      if (!pendingRef.current.some((x) => x.key === p.key)) return;
      if (selRef.current === p.conversation_id) await loadMsgs(p.conversation_id);
      setPending((cur) => cur.filter((x) => x.key !== p.key));
    }, 6000);
  }

  function send() {
    const text = draft.trim();
    if (!sel || !text) return;
    const p: Pending = {
      key: crypto.randomUUID(),
      conversation_id: sel.id,
      body: text,
      created_at: new Date().toISOString(),
      status: "sending",
      pauseAi: pauseOnSend,
    };
    setPending((cur) => [...cur, p]);
    setDraft("");
    setAtBottom(true);
    deliver(p);
    taRef.current?.focus();
  }

  function retry(p: Pending) {
    const again = { ...p, status: "sending" as const };
    setPending((cur) => cur.map((x) => (x.key === p.key ? again : x)));
    deliver(again);
  }

  if (booting) return <div className="flex-1 noveka-ambient-bg" />;

  const FILTERS: [Filter, string][] = [
    ["all", "Todos"],
    ["human", "Requieren persona"],
    ["unread", "Sin leer"],
    ["instagram", "Instagram"],
    ["tiktok", "TikTok"],
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px] px-2 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-2 sm:pb-4 flex-1 flex flex-col min-h-0">
      <div className="grid gap-3 h-[calc(100dvh-84px)] sm:h-[calc(100dvh-108px)] min-h-[520px] md:grid-cols-[minmax(300px,360px)_minmax(0,1fr)] xl:grid-cols-[minmax(320px,380px)_minmax(0,1fr)_300px]">
        {/* ───────── Lista de conversaciones ───────── */}
        <aside
          aria-label="Conversaciones"
          className={`liquid-glass rounded-2xl sm:rounded-3xl flex-col overflow-hidden min-h-0 ${selId ? "hidden md:flex" : "flex"}`}
        >
          <div className="px-4 pt-4 pb-3 border-b border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-lg font-bold tracking-tight text-[#F8FAFC]">Bandeja de chats</h1>
                <p className="text-[11px] text-[#94A3B8] flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${live === "live" ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : live === "off" ? "bg-red-400" : "bg-amber-300 animate-pulse"}`}
                    aria-hidden="true"
                  />
                  {live === "live" ? "En vivo · Instagram y TikTok" : live === "off" ? "Sin tiempo real · recarga para actualizar" : "Conectando…"}
                </p>
              </div>
              {counts.human > 0 && (
                <button
                  type="button"
                  onClick={() => setFilter("human")}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-400/10 border border-amber-300/30 px-2.5 min-h-[36px] text-[11px] font-semibold text-amber-200 hover:bg-amber-400/15"
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  {counts.human} por atender
                </button>
              )}
            </div>
            <label className="relative block">
              <span className="sr-only">Buscar chats</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nombre, usuario o mensaje"
                className="liquid-input w-full !pl-9 text-sm min-h-[44px]"
              />
            </label>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1" role="tablist" aria-label="Filtrar chats">
              {FILTERS.map(([k, l]) => {
                const n = counts[k];
                const on = filter === k;
                return (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setFilter(k)}
                    className={`shrink-0 inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold border transition-colors duration-200 ${
                      on
                        ? "bg-blue-600/30 border-blue-400/50 text-white shadow-[0_0_14px_-4px_rgba(59,130,246,0.6)]"
                        : "bg-white/[0.03] border-white/10 text-[#94A3B8] hover:text-white hover:bg-white/[0.07]"
                    }`}
                  >
                    {l}
                    {k !== "all" && n > 0 && (
                      <span className={`rounded-full px-1.5 text-[10px] ${on ? "bg-white/20" : "bg-white/[0.08]"} ${k === "human" ? "text-amber-200" : ""}`}>{n}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto min-h-0">
            {convState === "loading" && <ListSkeleton />}
            {convState === "error" && (
              <div className="p-6 text-center">
                <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-red-500/10 border border-red-400/30 grid place-items-center">
                  <AlertTriangle className="h-5 w-5 text-red-300" aria-hidden="true" />
                </div>
                <p className="text-sm text-[#F8FAFC] font-semibold">No pudimos abrir la bandeja</p>
                <p className="mt-1 text-xs text-[#94A3B8] leading-relaxed">{convError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setConvState("loading");
                    loadConvs();
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-semibold text-[#F8FAFC] hover:bg-white/[0.1]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Reintentar
                </button>
              </div>
            )}
            {convState === "ready" && list.length === 0 && (
              <div className="p-8 text-center">
                <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-400/25 grid place-items-center">
                  <Inbox className="h-5 w-5 text-[#60A5FA]" aria-hidden="true" />
                </div>
                {convs.length === 0 ? (
                  <>
                    <p className="text-sm font-semibold text-[#F8FAFC]">Aún no hay chats</p>
                    <p className="mt-1 text-xs text-[#94A3B8] leading-relaxed">
                      Cuando alguien escriba por Instagram o TikTok aparecerá aquí al instante.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-[#F8FAFC]">Nada con este filtro</p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter("all");
                        setQuery("");
                      }}
                      className="mt-3 text-xs font-semibold text-[#60A5FA] min-h-[44px] px-3"
                    >
                      Ver todos los chats
                    </button>
                  </>
                )}
              </div>
            )}
            {convState === "ready" && list.length > 0 && (
              <ul className="p-1.5 sm:p-2">
                {list.map((c) => {
                  const on = selId === c.id;
                  const unread = c.unread_count > 0;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => setSelId(c.id)}
                        aria-current={on ? "true" : undefined}
                        className={`group relative w-full text-left flex items-center gap-3 px-2.5 sm:px-3 py-3 min-h-[72px] rounded-2xl transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA] ${
                          on ? "bg-blue-500/[0.14] border border-blue-400/30" : "border border-transparent hover:bg-white/[0.045]"
                        }`}
                      >
                        {c.needs_human && <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-amber-300" aria-hidden="true" />}
                        <Avatar c={c} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2">
                            <span className={`truncate text-sm ${unread ? "font-bold text-white" : "font-semibold text-[#F8FAFC]"}`}>{displayName(c)}</span>
                            <span className={`ml-auto shrink-0 text-[11px] tabular-nums ${unread ? "text-[#60A5FA] font-semibold" : "text-[#94A3B8]"}`}>
                              {shortWhen(c.last_message_at, now)}
                            </span>
                          </span>
                          <span className="mt-0.5 flex items-center gap-2">
                            <span className={`truncate text-xs flex-1 ${unread ? "text-[#E2E8F0]" : "text-[#94A3B8]"}`}>
                              {c.last_message_preview || "Sin mensajes"}
                            </span>
                            {unread && (
                              <span className="shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-[#3B82F6] text-white text-[10px] font-bold grid place-items-center shadow-[0_0_10px_-2px_rgba(59,130,246,0.9)]">
                                {c.unread_count > 99 ? "99+" : c.unread_count}
                                <span className="sr-only"> sin leer</span>
                              </span>
                            )}
                          </span>
                          <span className="mt-1.5 flex">
                            <StatusPill c={c} compact />
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* ───────── Conversación ───────── */}
        <section
          aria-label={sel ? `Chat con ${displayName(sel)}` : "Chat"}
          className={`liquid-glass rounded-2xl sm:rounded-3xl flex-col overflow-hidden min-h-0 relative ${selId ? "flex" : "hidden md:flex"}`}
        >
          {!sel ? (
            <div className="m-auto max-w-sm text-center p-8">
              <div className="mx-auto mb-4 h-16 w-16 rounded-3xl liquid-glass-elevated border border-white/10 grid place-items-center shadow-[0_0_40px_-10px_rgba(59,130,246,0.6)]">
                <MessageSquare className="h-7 w-7 text-[#60A5FA]" aria-hidden="true" />
              </div>
              <p className="text-base font-semibold text-[#F8FAFC]">Elige un chat</p>
              <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed">
                La IA responde sola mientras esté activa. Entra a un chat para leerlo, escribir como equipo o pausarla.
              </p>
              {counts.human > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const first = convs.find((c) => c.needs_human);
                    if (first) setSelId(first.id);
                  }}
                  className="mt-5 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-amber-400/10 border border-amber-300/30 text-xs font-semibold text-amber-200 hover:bg-amber-400/15"
                >
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Abrir el primero que requiere persona
                </button>
              )}
            </div>
          ) : (
            <>
              <header className="flex items-center gap-2 sm:gap-3 px-2 sm:px-4 py-2.5 border-b border-white/[0.08] bg-[#0B0F17]/40">
                <button
                  type="button"
                  onClick={() => setSelId(null)}
                  className="md:hidden h-11 w-11 -ml-0.5 grid place-items-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/[0.06]"
                  aria-label="Volver a la lista"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <Avatar c={sel} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm sm:text-[15px] text-[#F8FAFC] truncate">{displayName(sel)}</div>
                  <div className="flex items-center gap-2 text-[11px] text-[#94A3B8] min-w-0">
                    <span className="truncate">
                      {sel.platform === "instagram" ? "Instagram" : sel.platform === "tiktok" ? "TikTok" : "Otra red"}
                      {sel.participant_username ? ` · @${sel.participant_username}` : ""}
                    </span>
                    <span className="hidden sm:inline-flex">
                      <StatusPill c={sel} />
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={togglePause}
                  disabled={busyToggle}
                  aria-pressed={sel.ai_paused}
                  className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors duration-200 disabled:opacity-60 ${
                    sel.ai_paused
                      ? "bg-blue-500/15 border-blue-400/40 text-[#BFDBFE] hover:bg-blue-500/25"
                      : "bg-white/[0.04] border-white/12 text-[#E2E8F0] hover:bg-white/[0.08]"
                  }`}
                >
                  {sel.ai_paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span className="hidden min-[400px]:inline">{sel.ai_paused ? "Reanudar IA" : "Pausar IA"}</span>
                  <span className="min-[400px]:hidden">{sel.ai_paused ? "IA" : "Pausar"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDetails((v) => !v)}
                  aria-label="Detalles del chat"
                  aria-expanded={showDetails}
                  className="xl:hidden h-11 w-11 grid place-items-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/[0.06]"
                >
                  <Info className="h-5 w-5" />
                </button>
              </header>

              {sel.needs_human && (
                <div className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-amber-400/[0.08] border-b border-amber-300/20 text-xs text-amber-100">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                  <span className="flex-1">Este chat necesita a alguien del equipo.</span>
                  <button
                    type="button"
                    onClick={markAttended}
                    className="shrink-0 inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg font-semibold text-amber-200 hover:bg-amber-400/15"
                  >
                    <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" /> Marcar atendido
                  </button>
                </div>
              )}

              <div
                ref={scrollRef}
                onScroll={onScroll}
                className="flex-1 overflow-y-auto min-h-0 px-3 sm:px-6 lg:px-10 py-4"
              >
                {msgState === "loading" && <ThreadSkeleton />}
                {msgState === "error" && (
                  <div className="m-auto max-w-xs text-center py-16">
                    <p className="text-sm text-[#F8FAFC] font-semibold">No se pudo cargar el chat</p>
                    <button
                      type="button"
                      onClick={() => selId && loadMsgs(selId)}
                      className="mt-3 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-semibold text-[#F8FAFC]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Reintentar
                    </button>
                  </div>
                )}
                {msgState === "ready" && msgs.length === 0 && threadPending.length === 0 && (
                  <p className="text-center text-sm text-[#94A3B8] py-16">Todavía no hay mensajes en este chat.</p>
                )}
                {msgState === "ready" && (
                  <ol className="mx-auto max-w-[860px] flex flex-col">
                    {rows.map((r) =>
                      r.kind === "day" ? (
                        <li key={r.key} className="flex items-center gap-3 py-3" aria-label={r.label}>
                          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" aria-hidden="true" />
                          <span className="rounded-full liquid-glass-elevated border border-white/10 px-3 py-1 text-[11px] font-semibold text-[#CBD5E1]">
                            {r.label}
                          </span>
                          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" aria-hidden="true" />
                        </li>
                      ) : r.kind === "note" ? (
                        <li key={r.key} className="flex justify-center my-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 border border-amber-300/25 px-3 py-1 text-[11px] text-amber-200">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" /> {r.text}
                          </span>
                        </li>
                      ) : (
                        <Bubble key={r.key} m={r.m} first={r.first} last={r.last} who={r.m.sender_type === "customer" ? displayName(sel) : undefined} />
                      )
                    )}
                    {threadPending.map((p) => (
                      <li key={p.key} className="flex justify-end mt-3">
                        <div className="max-w-[82%] sm:max-w-[70%]">
                          <div
                            className={`rounded-2xl rounded-br-md px-3.5 py-2.5 text-sm text-[#F8FAFC] border ${
                              p.status === "failed" ? "bg-red-500/10 border-red-400/40" : "bg-[#1D4ED8]/40 border-[#60A5FA]/30 opacity-80"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words leading-relaxed">{p.body}</p>
                          </div>
                          <div className="mt-1 flex items-center justify-end gap-2 text-[11px]">
                            {p.status === "sending" ? (
                              <span className="inline-flex items-center gap-1 text-[#94A3B8]">
                                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> Enviando…
                              </span>
                            ) : (
                              <>
                                <span className="text-red-300">No se envió. Revisa que el flujo de n8n esté activo.</span>
                                <button type="button" onClick={() => retry(p)} className="font-semibold text-[#60A5FA] min-h-[32px] px-1">
                                  Reintentar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPending((cur) => cur.filter((x) => x.key !== p.key))}
                                  aria-label="Descartar mensaje"
                                  className="text-[#94A3B8] min-h-[32px] px-1"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {newBelow > 0 && !atBottom && (
                <button
                  type="button"
                  onClick={jumpToBottom}
                  className="absolute left-1/2 -translate-x-1/2 bottom-[140px] z-10 inline-flex items-center gap-1.5 rounded-full btn-sapphire px-3.5 min-h-[36px] text-xs font-semibold shadow-lg"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  {newBelow === 1 ? "1 mensaje nuevo" : `${newBelow} mensajes nuevos`}
                </button>
              )}

              {/* Caja de envío */}
              <footer className="px-2.5 sm:px-4 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] border-t border-white/[0.08] bg-[#0B0F17]/50">
                <form
                  className="mx-auto max-w-[860px]"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send();
                  }}
                >
                  <div className="flex items-end gap-2 rounded-2xl bg-white/[0.04] border border-white/10 focus-within:border-[#3B82F6]/60 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.15)] transition-[border-color,box-shadow] duration-200 p-1.5 pl-3">
                    <label htmlFor="bandeja-draft" className="sr-only">
                      Mensaje como equipo Noveka
                    </label>
                    <textarea
                      id="bandeja-draft"
                      ref={taRef}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value.slice(0, MAX_LEN))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) {
                          e.preventDefault();
                          send();
                        }
                      }}
                      rows={1}
                      placeholder="Escribe como equipo Noveka…"
                      className="flex-1 resize-none bg-transparent outline-none text-[15px] sm:text-sm leading-relaxed text-[#F8FAFC] placeholder:text-[#94A3B8]/70 py-2.5 max-h-[168px]"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim()}
                      className="btn-sapphire h-11 w-11 shrink-0 rounded-xl grid place-items-center disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label="Enviar mensaje"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-3 px-1">
                    <label className="inline-flex items-center gap-2 text-[11px] text-[#94A3B8] min-h-[32px] cursor-pointer select-none">
                      <span className="relative inline-flex">
                        <input
                          type="checkbox"
                          checked={pauseOnSend}
                          onChange={(e) => setPauseOnSend(e.target.checked)}
                          className="peer sr-only"
                        />
                        <span className="h-5 w-9 rounded-full bg-white/10 border border-white/15 peer-checked:bg-[#1D4ED8] peer-checked:border-[#60A5FA]/60 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[#60A5FA]" />
                        <span className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 peer-checked:translate-x-4" />
                      </span>
                      Pausar la IA al enviar
                    </label>
                    <span className="text-[11px] text-[#94A3B8] tabular-nums">
                      {draft.length > MAX_LEN * 0.8 ? (
                        `${draft.length}/${MAX_LEN}`
                      ) : (
                        <span className="hidden sm:inline">Enter envía · Shift+Enter, salto de línea</span>
                      )}
                    </span>
                  </div>
                </form>
              </footer>

              {/* Detalles en móvil/tablet: hoja deslizable */}
              {showDetails && (
                <div className="xl:hidden absolute inset-0 z-20 flex flex-col justify-end bg-black/50 backdrop-blur-sm" onClick={() => setShowDetails(false)}>
                  <div
                    role="dialog"
                    aria-label="Detalles del chat"
                    className="liquid-glass-elevated rounded-t-3xl border-t border-white/15 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] max-h-[85%] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
                    <Details c={sel} msgs={msgs} onToggle={togglePause} onAttend={markAttended} busy={busyToggle} />
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* ───────── Panel de detalles (escritorio ancho) ───────── */}
        <aside aria-label="Detalles del chat" className="hidden xl:flex liquid-glass rounded-3xl flex-col overflow-y-auto min-h-0 p-5">
          {sel ? (
            <Details c={sel} msgs={msgs} onToggle={togglePause} onAttend={markAttended} busy={busyToggle} />
          ) : (
            <Overview counts={counts} />
          )}
        </aside>
      </div>
    </div>
  );
}

/* ────────────────────────── Burbuja ────────────────────────── */

function Bubble({ m, first, last, who }: { m: Message; first: boolean; last: boolean; who?: string }) {
  const out = m.direction === "out";
  const isAi = m.sender_type === "ai";
  const color = !out
    ? "bg-white/[0.07] border-white/10 text-[#F8FAFC]"
    : isAi
    ? "bg-gradient-to-br from-[#1D4ED8]/55 to-[#3B82F6]/35 border-[#60A5FA]/30 text-white"
    : "bg-gradient-to-br from-[#0F766E]/45 to-[#14B8A6]/20 border-teal-300/25 text-white";
  const corner = out ? (last ? "rounded-br-md" : "") : last ? "rounded-bl-md" : "";
  return (
    <li className={`flex ${out ? "justify-end" : "justify-start"} ${first ? "mt-3" : "mt-0.5"}`}>
      <div className={`max-w-[82%] sm:max-w-[70%] flex flex-col ${out ? "items-end" : "items-start"}`}>
        {first && (
          <span className={`mb-1 px-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider ${isAi ? "text-[#93C5FD]" : out ? "text-teal-200" : "text-[#94A3B8]"}`}>
            {isAi ? <Bot className="h-3 w-3" aria-hidden="true" /> : out ? <UserRound className="h-3 w-3" aria-hidden="true" /> : null}
            {isAi ? "IA de Noveka" : out ? "Equipo" : who}
          </span>
        )}
        <div className={`rounded-2xl ${corner} border px-3.5 py-2 text-sm shadow-[0_6px_20px_-12px_rgba(0,0,0,0.8)] ${color}`}>
          <p className="whitespace-pre-wrap break-words leading-relaxed">{m.body}</p>
          <span className={`mt-0.5 block text-right text-[10px] tabular-nums ${out ? "text-white/60" : "text-[#94A3B8]"}`}>{hourFmt(m.created_at)}</span>
        </div>
      </div>
    </li>
  );
}

/* ────────────────────────── Paneles ────────────────────────── */

function Details({
  c,
  msgs,
  onToggle,
  onAttend,
  busy,
}: {
  c: Conversation;
  msgs: Message[];
  onToggle: () => void;
  onAttend: () => void;
  busy: boolean;
}) {
  const stats = {
    customer: msgs.filter((m) => m.sender_type === "customer").length,
    ai: msgs.filter((m) => m.sender_type === "ai").length,
    human: msgs.filter((m) => m.sender_type === "human").length,
  };
  const first = msgs[0]?.created_at || c.created_at;
  const profile =
    c.participant_username && c.platform === "instagram"
      ? `https://instagram.com/${c.participant_username}`
      : c.participant_username && c.platform === "tiktok"
      ? `https://www.tiktok.com/@${c.participant_username}`
      : null;
  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center text-center pt-1">
        <Avatar c={c} size={72} />
        <p className="mt-3 text-base font-semibold text-[#F8FAFC]">{displayName(c)}</p>
        {c.participant_username && (
          <p className="text-xs text-[#94A3B8] inline-flex items-center gap-1">
            <AtSign className="h-3 w-3" aria-hidden="true" />
            {c.participant_username}
          </p>
        )}
        <div className="mt-2">
          <StatusPill c={c} />
        </div>
        {profile && (
          <a
            href={profile}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#60A5FA] hover:bg-white/[0.05]"
          >
            Ver perfil en {c.platform === "instagram" ? "Instagram" : "TikTok"}
          </a>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          ["Cliente", stats.customer],
          ["IA", stats.ai],
          ["Equipo", stats.human],
        ].map(([l, n]) => (
          <div key={l} className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-2.5 text-center">
            <p className="text-lg font-bold text-[#F8FAFC] tabular-nums">{n}</p>
            <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">{l}</p>
          </div>
        ))}
      </div>

      <dl className="space-y-2.5 text-xs">
        {first && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#94A3B8] inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Primer mensaje
            </dt>
            <dd className="text-[#E2E8F0]">{dayLabel(first)}</dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <dt className="text-[#94A3B8] inline-flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" /> Última actividad
          </dt>
          <dd className="text-[#E2E8F0]">
            {dayLabel(c.last_message_at)}, {hourFmt(c.last_message_at)}
          </dd>
        </div>
      </dl>

      <div className="space-y-2">
        <button
          type="button"
          onClick={onToggle}
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-white/[0.05] border border-white/10 text-xs font-semibold text-[#F8FAFC] hover:bg-white/[0.09] disabled:opacity-60"
        >
          {c.ai_paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
          {c.ai_paused ? "Reanudar la IA en este chat" : "Pausar la IA en este chat"}
        </button>
        {c.needs_human && (
          <button
            type="button"
            onClick={onAttend}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-amber-400/10 border border-amber-300/30 text-xs font-semibold text-amber-200 hover:bg-amber-400/15"
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" /> Marcar como atendido
          </button>
        )}
      </div>

      <p className="text-[11px] text-[#94A3B8] leading-relaxed">
        Con la IA en pausa, solo responde el equipo. Al enviar un mensaje con el interruptor activo, la IA se pausa sola en este chat.
      </p>
    </div>
  );
}

function Overview({ counts }: { counts: Record<Filter, number> }) {
  return (
    <div className="space-y-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#94A3B8]">Resumen</p>
      {[
        ["Chats", counts.all, "text-[#F8FAFC]"],
        ["Requieren persona", counts.human, "text-amber-200"],
        ["Sin leer", counts.unread, "text-[#60A5FA]"],
        ["Instagram", counts.instagram, "text-[#F8FAFC]"],
        ["TikTok", counts.tiktok, "text-[#F8FAFC]"],
      ].map(([l, n, cls]) => (
        <div key={l as string} className="flex items-center justify-between rounded-2xl bg-white/[0.03] border border-white/[0.08] px-4 py-3">
          <span className="text-xs text-[#94A3B8]">{l}</span>
          <span className={`text-xl font-bold tabular-nums ${cls}`}>{n}</span>
        </div>
      ))}
      <p className="text-[11px] text-[#94A3B8] leading-relaxed pt-1">
        Los chats marcados en ámbar los pasó la IA a una persona o no los pudo responder.
      </p>
    </div>
  );
}
