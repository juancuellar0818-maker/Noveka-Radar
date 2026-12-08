"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bot, Instagram, Music2, Pause, Play, Send, User, AlertTriangle } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

interface Conversation {
  id: string;
  platform: "instagram" | "tiktok" | "other";
  participant_name: string | null;
  participant_username: string | null;
  ai_paused: boolean;
  needs_human: boolean;
  unread_count: number;
  last_message_at: string;
  last_message_preview: string | null;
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

const SEND_URL =
  process.env.NEXT_PUBLIC_N8N_INBOX_SEND_URL ||
  "https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-inbox-send";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function NetIcon({ p }: { p: Conversation["platform"] }) {
  return p === "instagram" ? <Instagram className="h-3.5 w-3.5 text-pink-300" /> : <Music2 className="h-3.5 w-3.5 text-cyan-300" />;
}

export function InboxApp() {
  const router = useRouter();
  const [booting, setBooting] = useState(true);
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "instagram" | "tiktok" | "human">("all");
  const [draft, setDraft] = useState("");
  const [pauseOnSend, setPauseOnSend] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const selRef = useRef<string | null>(null);
  selRef.current = selId;

  const loadConvs = useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = await sb.from("chat_conversations").select("*").order("last_message_at", { ascending: false }).limit(200);
    setConvs((data as Conversation[]) || []);
  }, []);

  const loadMsgs = useCallback(async (id: string) => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = await sb.from("chat_messages").select("*").eq("conversation_id", id).order("created_at", { ascending: true }).limit(500);
    setMsgs((data as Message[]) || []);
    await sb.from("chat_conversations").update({ unread_count: 0 }).eq("id", id);
  }, []);

  useEffect(() => {
    const sb = getSupabaseClient();
    if (!isSupabaseConfigured() || !sb) { router.replace("/aliados/login"); return; }
    let ch: ReturnType<typeof sb.channel> | null = null;
    sb.auth.getSession().then(({ data }) => {
      if (!data.session) { router.replace("/aliados/login"); return; }
      setBooting(false);
      loadConvs();
      ch = sb.channel("bandeja")
        .on("postgres_changes", { event: "*", schema: "public", table: "chat_conversations" }, () => loadConvs())
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (p) => {
          const m = p.new as Message;
          if (m.conversation_id === selRef.current) setMsgs((cur) => (cur.some((x) => x.id === m.id) ? cur : [...cur, m]));
        })
        .subscribe();
    });
    return () => { if (ch) sb.removeChannel(ch); };
  }, [router, loadConvs]);

  useEffect(() => { if (selId) loadMsgs(selId); else setMsgs([]); }, [selId, loadMsgs]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ block: "end" }); }, [msgs]);

  const sel = convs.find((c) => c.id === selId) || null;
  const list = useMemo(
    () => convs.filter((c) => filter === "all" ? true : filter === "human" ? c.needs_human : c.platform === filter),
    [convs, filter],
  );

  async function togglePause() {
    const sb = getSupabaseClient();
    if (!sb || !sel) return;
    await sb.from("chat_conversations").update({ ai_paused: !sel.ai_paused }).eq("id", sel.id);
    loadConvs();
  }

  async function send() {
    const sb = getSupabaseClient();
    if (!sb || !sel || !draft.trim() || sending) return;
    setSending(true); setError("");
    const { data } = await sb.auth.getSession();
    let res: Response | null = null;
    try {
      res = await fetch(SEND_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ accessToken: data.session?.access_token || "", conversationId: sel.id, text: draft, pauseAi: pauseOnSend, clientKey: crypto.randomUUID() }),
      });
    } catch {
      res = null;
    }
    setSending(false);
    if (!res || !res.ok) { setError("No se pudo enviar. Revisa que el flujo de n8n esté activo e inténtalo de nuevo."); return; }
    setDraft("");
    loadConvs();
  }

  if (booting) return <div className="min-h-screen noveka-ambient-bg" />;

  const sender = (m: Message) => m.sender_type === "customer" ? sel?.participant_name || "Cliente" : m.sender_type === "ai" ? "IA de Noveka" : "Equipo";

  return (
    <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-6 py-4 flex-1">
      <h1 className="text-lg sm:text-xl font-bold text-[#F8FAFC] mb-3">Bandeja de chats</h1>
      <div className="grid md:grid-cols-[340px_1fr] gap-3 h-[calc(100dvh-170px)] min-h-[480px]">
        {/* Lista */}
        <aside className={`liquid-glass rounded-2xl flex-col overflow-hidden ${selId ? "hidden md:flex" : "flex"}`}>
          <div className="flex gap-1.5 p-2 border-b border-white/10 overflow-x-auto no-scrollbar">
            {([["all", "Todos"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["human", "Requieren persona"]] as const).map(([k, l]) => (
              <button key={k} onClick={() => setFilter(k)}
                className={`shrink-0 min-h-[44px] px-3 rounded-xl text-xs font-semibold border ${filter === k ? "bg-blue-600/30 border-blue-400/50 text-white" : "bg-white/[0.04] border-white/10 text-[#94A3B8]"}`}>{l}</button>
            ))}
          </div>
          <ul className="overflow-y-auto flex-1">
            {list.length === 0 && <li className="p-6 text-sm text-[#94A3B8]">Aún no hay chats. Cuando alguien escriba por Instagram o TikTok aparecerá aquí.</li>}
            {list.map((c) => (
              <li key={c.id}>
                <button onClick={() => setSelId(c.id)} className={`w-full text-left px-3 py-3 min-h-[64px] border-b border-white/[0.06] hover:bg-white/[0.05] ${selId === c.id ? "bg-white/[0.08]" : ""}`}>
                  <div className="flex items-center gap-2">
                    <NetIcon p={c.platform} />
                    <span className="font-semibold text-sm text-[#F8FAFC] truncate flex-1">{c.participant_name || c.participant_username || "Sin nombre"}</span>
                    {c.needs_human && <AlertTriangle className="h-3.5 w-3.5 text-amber-300" aria-label="Requiere persona" />}
                    {c.unread_count > 0 && <span className="rounded-full bg-blue-500 text-white text-[10px] font-bold px-1.5">{c.unread_count}</span>}
                  </div>
                  <div className="text-xs text-[#94A3B8] truncate mt-0.5">{c.last_message_preview}</div>
                  <div className="text-[10px] text-[#94A3B8]/70 mt-0.5">{fmt(c.last_message_at)}{c.ai_paused ? " · IA en pausa" : ""}</div>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Chat */}
        <section className={`liquid-glass rounded-2xl flex-col overflow-hidden ${selId ? "flex" : "hidden md:flex"}`}>
          {!sel ? <div className="m-auto text-sm text-[#94A3B8] p-6">Elige un chat de la lista.</div> : (
            <>
              <header className="flex items-center gap-2 p-2.5 border-b border-white/10">
                <button onClick={() => setSelId(null)} className="md:hidden min-h-[44px] min-w-[44px] grid place-items-center text-[#94A3B8]" aria-label="Volver"><ArrowLeft className="h-5 w-5" /></button>
                <NetIcon p={sel.platform} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm text-[#F8FAFC] truncate">{sel.participant_name || "Sin nombre"}</div>
                  <div className="text-[11px] text-[#94A3B8] truncate">{sel.platform === "instagram" ? "Instagram" : "TikTok"}{sel.participant_username ? ` · @${sel.participant_username}` : ""}</div>
                </div>
                <button onClick={togglePause} className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border ${sel.ai_paused ? "bg-amber-500/15 border-amber-400/40 text-amber-200" : "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"}`}>
                  {sel.ai_paused ? <><Play className="h-3.5 w-3.5" />Reanudar IA</> : <><Pause className="h-3.5 w-3.5" />Pausar IA</>}
                </button>
              </header>
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {msgs.map((m) => (
                  <div key={m.id} className={`flex ${m.direction === "out" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm border ${m.sender_type === "customer" ? "bg-white/[0.06] border-white/10 text-[#F8FAFC]" : m.sender_type === "ai" ? "bg-blue-600/20 border-blue-400/30 text-[#F8FAFC]" : "bg-emerald-600/20 border-emerald-400/30 text-[#F8FAFC]"}`}>
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] mb-0.5">
                        {m.sender_type === "ai" ? <Bot className="h-3 w-3" /> : <User className="h-3 w-3" />}{sender(m)}
                        {m.escalated && <span className="text-amber-300 normal-case"> · pasó a persona</span>}
                      </div>
                      <p className="whitespace-pre-wrap break-words">{m.body}</p>
                      <div className="text-[10px] text-[#94A3B8]/70 mt-1 text-right">{fmt(m.created_at)}</div>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <footer className="p-2.5 border-t border-white/10 space-y-2">
                {error && <p className="text-xs text-red-300">{error}</p>}
                <label className="flex items-center gap-2 text-xs text-[#94A3B8] min-h-[32px]">
                  <input type="checkbox" checked={pauseOnSend} onChange={(e) => setPauseOnSend(e.target.checked)} className="h-4 w-4" />
                  Pausar la IA en este chat al enviar
                </label>
                <div className="flex gap-2">
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={1000} rows={2} placeholder="Escribe como equipo Noveka…" className="liquid-input flex-1 resize-none text-sm" />
                  <button onClick={send} disabled={sending || !draft.trim()} className="btn-sapphire min-h-[44px] min-w-[44px] px-4 rounded-xl inline-flex items-center justify-center disabled:opacity-50" aria-label="Enviar"><Send className="h-4 w-4" /></button>
                </div>
              </footer>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
