"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  ListTodo,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Radar,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  Wifi,
  X,
  Loader2,
  Globe,
  PenLine,
} from "lucide-react";
import {
  Appointment,
  AppointmentInsert,
  AppointmentStatus,
} from "@/types/database";
import {
  getSupabaseClient,
  isCalendarOwner,
  isSupabaseConfigured,
} from "@/lib/supabase";
import { buildWhatsAppUrl } from "@/lib/formatters";
import { ASESORIA_LABEL, PLANES, planLabel, publicidadSolaLabel } from "@/lib/planes";
import { NovekaLogo } from "./NovekaLogo";
import { useToast } from "./ToastProvider";

type CalendarViewMode = "month" | "week" | "agenda";
type NormalizedStatus = "pendiente" | "confirmada" | "completada" | "cancelada";

const TIME_SLOTS = [
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
];

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120];

const PLAN_OPTIONS = [
  ...[...PLANES].reverse().map(planLabel),
  publicidadSolaLabel(),
  ASESORIA_LABEL,
  "Sesión Interna / Seguimiento",
];

const WEEKDAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function getBogotaTodayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function parseISODateParts(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y: y || 2026, m: m || 1, d: d || 1 };
}

function toISODate(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function addDaysISO(iso: string, deltaDays: number): string {
  const { y, m, d } = parseISODateParts(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return toISODate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

function addMonthsISO(iso: string, deltaMonths: number): string {
  const { y, m } = parseISODateParts(iso);
  const dt = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  return toISODate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 1);
}

/**
 * Returns 0 = Monday ... 6 = Sunday for a YYYY-MM-DD date
 */
function getWeekdayMonIndex(iso: string): number {
  const { y, m, d } = parseISODateParts(iso);
  const utcDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
  return (utcDay + 6) % 7;
}

function getMondayOfWeekISO(iso: string): string {
  return addDaysISO(iso, -getWeekdayMonIndex(iso));
}

function formatReadableDateCO(iso: string): string {
  const { y, m, d } = parseISODateParts(iso);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

function formatShortDateCO(iso: string): string {
  const { y, m, d } = parseISODateParts(iso);
  return `${String(d).padStart(2, "0")} ${MONTH_NAMES[m - 1]?.slice(0, 3) || ""} ${y}`;
}

function timeToMinutes(timeStr: string): number {
  const clean = (timeStr || "").trim().toUpperCase();
  const match = clean.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
  if (!match) return 9999;
  let hours = Number(match[1]);
  const mins = Number(match[2]);
  const meridiem = match[3];

  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  return hours * 60 + mins;
}

function normalizeStatus(status: AppointmentStatus): NormalizedStatus {
  if (status === "pendiente_sync") return "pendiente";
  if (status === "programada") return "confirmada";
  if (
    status === "pendiente" ||
    status === "confirmada" ||
    status === "completada" ||
    status === "cancelada"
  ) {
    return status;
  }
  return "pendiente";
}

function statusMeta(status: AppointmentStatus): {
  label: string;
  pillClass: string;
  dotClass: string;
} {
  const norm = normalizeStatus(status);
  switch (norm) {
    case "confirmada":
      return {
        label: "Confirmada",
        pillClass: "bg-blue-500/20 border-blue-400/40 text-[#60A5FA]",
        dotClass: "bg-[#3B82F6]",
      };
    case "completada":
      return {
        label: "Completada",
        pillClass: "bg-emerald-500/20 border-emerald-400/40 text-emerald-300",
        dotClass: "bg-emerald-400",
      };
    case "cancelada":
      return {
        label: "Cancelada",
        pillClass: "bg-rose-500/15 border-rose-400/35 text-rose-300",
        dotClass: "bg-rose-400",
      };
    default:
      return {
        label: "Pendiente",
        pillClass: "bg-amber-500/15 border-amber-400/35 text-amber-200",
        dotClass: "bg-amber-400",
      };
  }
}

export function InternalCalendarApp() {
  const router = useRouter();
  const { toast } = useToast();

  // Auth & Access Control State
  const [booting, setBooting] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("Administrador");
  const [authorizedOwner, setAuthorizedOwner] = useState(false);
  const [realtimeOnline, setRealtimeOnline] = useState(false);

  // Appointments Data
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Calendar Navigation & Filters
  const todayISO = useMemo(() => getBogotaTodayISO(), []);
  const [cursorDateISO, setCursorDateISO] = useState<string>(todayISO);
  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [statusFilter, setStatusFilter] = useState<"Todos" | NormalizedStatus>(
    "Todos"
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Create / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savingModal, setSavingModal] = useState(false);

  // Form Fields inside Modal
  const [formBusinessName, setFormBusinessName] = useState("");
  const [formClientName, setFormClientName] = useState("");
  const [formClientEmail, setFormClientEmail] = useState("");
  const [formClientPhone, setFormClientPhone] = useState("");
  const [formCity, setFormCity] = useState("Cali");
  const [formPlan, setFormPlan] = useState(PLAN_OPTIONS[1]);
  const [formDate, setFormDate] = useState(todayISO);
  const [formTime, setFormTime] = useState("10:00 AM");
  const [formDuration, setFormDuration] = useState(30);
  const [formStatus, setFormStatus] = useState<NormalizedStatus>("confirmada");
  const [formNotes, setFormNotes] = useState("");
  const [formInternalNotes, setFormInternalNotes] = useState("");

  const fetchAppointments = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setRefreshing(true);
    try {
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .order("preferred_date", { ascending: true })
        .order("preferred_time", { ascending: true });

      if (error) {
        toast("Error cargando citas", error.message, "error");
        return;
      }

      if (data) {
        setAppointments(data as Appointment[]);
      }
    } finally {
      setRefreshing(false);
    }
  }, [toast]);

  // Strict Session + Owner Verification
  const verifySession = useCallback(async () => {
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

      const email = session.user.email || "";
      setUserEmail(email);
      setUserName(
        (session.user.user_metadata?.full_name as string) ||
          email.split("@")[0] ||
          "Noveka"
      );

      if (!isCalendarOwner(email)) {
        setAuthorizedOwner(false);
        setBooting(false);
        return;
      }

      setAuthorizedOwner(true);
      await fetchAppointments();
    } finally {
      setBooting(false);
    }
  }, [fetchAppointments, router]);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  // Auth listener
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

  // Realtime subscription on `public.appointments` (only for authorized owner)
  useEffect(() => {
    if (!authorizedOwner) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel("noveka-owner-appointments-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "appointments" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const created = payload.new as Appointment;
            setAppointments((prev) => {
              if (prev.some((a) => a.id === created.id)) return prev;
              return [...prev, created];
            });
            toast(
              "Nueva cita agendada",
              `${created.business_name} · ${formatShortDateCO(created.preferred_date)} ${created.preferred_time}`,
              "realtime"
            );
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as Appointment;
            setAppointments((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            );
          } else if (payload.eventType === "DELETE") {
            const removedId = (payload.old as { id?: string })?.id;
            if (removedId) {
              setAppointments((prev) =>
                prev.filter((item) => item.id !== removedId)
              );
            }
          }
        }
      )
      .subscribe((status) => {
        setRealtimeOnline(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authorizedOwner, toast]);

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/aliados/login");
  };

  // Filtered & Chronologically Sorted Appointments
  const sortedFilteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return [...appointments]
      .filter((appt) => {
        const norm = normalizeStatus(appt.status);
        if (statusFilter !== "Todos" && norm !== statusFilter) return false;

        if (q) {
          const matchBiz = appt.business_name?.toLowerCase().includes(q);
          const matchClient = appt.client_name?.toLowerCase().includes(q);
          const matchPhone = appt.client_phone?.toLowerCase().includes(q);
          const matchCity = appt.city?.toLowerCase().includes(q);
          if (!matchBiz && !matchClient && !matchPhone && !matchCity) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (a.preferred_date !== b.preferred_date) {
          return a.preferred_date.localeCompare(b.preferred_date);
        }
        return timeToMinutes(a.preferred_time) - timeToMinutes(b.preferred_time);
      });
  }, [appointments, statusFilter, searchQuery]);

  // Group appointments by YYYY-MM-DD
  const appointmentsByDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const appt of sortedFilteredAppointments) {
      if (!map[appt.preferred_date]) map[appt.preferred_date] = [];
      map[appt.preferred_date].push(appt);
    }
    return map;
  }, [sortedFilteredAppointments]);

  // KPI Metrics (America/Bogota)
  const kpis = useMemo(() => {
    const next7End = addDaysISO(todayISO, 7);
    let todayCount = 0;
    let pendingCount = 0;
    let confirmedWeekCount = 0;
    let completedCount = 0;

    for (const appt of appointments) {
      const norm = normalizeStatus(appt.status);
      if (appt.preferred_date === todayISO && norm !== "cancelada") {
        todayCount++;
      }
      if (norm === "pendiente") pendingCount++;
      if (
        norm === "confirmada" &&
        appt.preferred_date >= todayISO &&
        appt.preferred_date <= next7End
      ) {
        confirmedWeekCount++;
      }
      if (norm === "completada") completedCount++;
    }

    return { todayCount, pendingCount, confirmedWeekCount, completedCount };
  }, [appointments, todayISO]);

  // Open Create Manual Modal
  const openCreateModal = (presetDateISO?: string) => {
    setEditingAppointment(null);
    setConfirmDeleteId(null);
    setFormBusinessName("");
    setFormClientName("");
    setFormClientEmail("");
    setFormClientPhone("");
    setFormCity("Cali");
    setFormPlan(PLAN_OPTIONS[1]);
    setFormDate(presetDateISO || todayISO);
    setFormTime("10:00 AM");
    setFormDuration(30);
    setFormStatus("confirmada");
    setFormNotes("");
    setFormInternalNotes("");
    setModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (appt: Appointment) => {
    setEditingAppointment(appt);
    setConfirmDeleteId(null);
    setFormBusinessName(appt.business_name);
    setFormClientName(appt.client_name);
    setFormClientEmail(appt.client_email);
    setFormClientPhone(appt.client_phone);
    setFormCity(appt.city || "");
    setFormPlan(appt.plan_selected || PLAN_OPTIONS[1]);
    setFormDate(appt.preferred_date);
    setFormTime(appt.preferred_time);
    setFormDuration(appt.duration_minutes || 30);
    setFormStatus(normalizeStatus(appt.status));
    setFormNotes(appt.notes || "");
    setFormInternalNotes(appt.internal_notes || "");
    setModalOpen(true);
  };

  // Save Create or Edit
  const handleSaveAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSavingModal(true);
    try {
      if (editingAppointment) {
        const updatePatch = {
          business_name: formBusinessName.trim(),
          client_name: formClientName.trim(),
          client_email: formClientEmail.trim(),
          client_phone: formClientPhone.trim(),
          city: formCity.trim() || null,
          plan_selected: formPlan,
          preferred_date: formDate,
          preferred_time: formTime,
          duration_minutes: formDuration,
          status: formStatus,
          notes: formNotes.trim() || null,
          internal_notes: formInternalNotes.trim() || null,
        };

        const { data, error } = await supabase
          .from("appointments")
          .update(updatePatch)
          .eq("id", editingAppointment.id)
          .select("*")
          .single();

        if (error) throw error;

        if (data) {
          const updated = data as Appointment;
          setAppointments((prev) =>
            prev.map((a) => (a.id === updated.id ? updated : a))
          );
        }
        toast(
          "Cita actualizada",
          `${formBusinessName.trim()} · ${formatShortDateCO(formDate)} ${formTime}`,
          "success"
        );
        setModalOpen(false);
      } else {
        const insertPayload: AppointmentInsert = {
          business_name: formBusinessName.trim(),
          client_name: formClientName.trim(),
          client_email: formClientEmail.trim(),
          client_phone: formClientPhone.trim(),
          city: formCity.trim() || null,
          plan_selected: formPlan,
          preferred_date: formDate,
          preferred_time: formTime,
          duration_minutes: formDuration,
          status: formStatus,
          notes: formNotes.trim() || null,
          internal_notes: formInternalNotes.trim() || null,
          source: "manual",
        };

        const { data, error } = await supabase
          .from("appointments")
          .insert(insertPayload)
          .select("*")
          .single();

        if (error) throw error;

        if (data) {
          const created = data as Appointment;
          setAppointments((prev) =>
            prev.some((a) => a.id === created.id) ? prev : [...prev, created]
          );
        }
        toast(
          "Cita creada en tu agenda",
          `${formBusinessName.trim()} · ${formatShortDateCO(formDate)} ${formTime}`,
          "success"
        );
        setModalOpen(false);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Error guardando la cita.";
      toast("No se pudo guardar", msg, "error");
    } finally {
      setSavingModal(false);
    }
  };

  // Quick status update directly from Agenda View
  const handleQuickStatusChange = async (
    appt: Appointment,
    newStatus: NormalizedStatus
  ) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setAppointments((prev) =>
      prev.map((a) => (a.id === appt.id ? { ...a, status: newStatus } : a))
    );

    const { error } = await supabase
      .from("appointments")
      .update({ status: newStatus })
      .eq("id", appt.id);

    if (error) {
      toast("Error actualizando estado", error.message, "error");
      await fetchAppointments();
      return;
    }

    toast("Estado actualizado", `${appt.business_name} → ${newStatus}`, "info");
  };

  // Delete Appointment
  const handleDeleteAppointment = async (id: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSavingModal(true);
    try {
      const { error } = await supabase
        .from("appointments")
        .delete()
        .eq("id", id);
      if (error) throw error;

      setAppointments((prev) => prev.filter((a) => a.id !== id));
      setModalOpen(false);
      setConfirmDeleteId(null);
      toast("Cita eliminada", undefined, "info");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "No se pudo eliminar";
      toast("Error al eliminar", msg, "error");
    } finally {
      setSavingModal(false);
    }
  };

  // Month Grid Cells (42 cells: 6 rows x 7 cols Mon..Sun)
  const monthGridCells = useMemo(() => {
    const { y, m } = parseISODateParts(cursorDateISO);
    const firstOfMonthISO = toISODate(y, m, 1);
    const startOffset = getWeekdayMonIndex(firstOfMonthISO);
    const gridStartISO = addDaysISO(firstOfMonthISO, -startOffset);

    const cells: { iso: string; dayNumber: number; inCurrentMonth: boolean }[] =
      [];
    for (let i = 0; i < 42; i++) {
      const iso = addDaysISO(gridStartISO, i);
      const parts = parseISODateParts(iso);
      cells.push({
        iso,
        dayNumber: parts.d,
        inCurrentMonth: parts.m === m && parts.y === y,
      });
    }
    return cells;
  }, [cursorDateISO]);

  // Week Columns (7 days Mon..Sun)
  const weekDays = useMemo(() => {
    const mondayISO = getMondayOfWeekISO(cursorDateISO);
    return Array.from({ length: 7 }, (_, i) => {
      const iso = addDaysISO(mondayISO, i);
      const parts = parseISODateParts(iso);
      return {
        iso,
        weekdayLabel: WEEKDAY_LABELS[i],
        dayNumber: parts.d,
        monthShort: MONTH_NAMES[parts.m - 1]?.slice(0, 3) || "",
      };
    });
  }, [cursorDateISO]);

  // Agenda Grouped Dates
  const agendaGroups = useMemo(() => {
    const groups: { dateISO: string; items: Appointment[] }[] = [];
    const seen = new Set<string>();
    for (const appt of sortedFilteredAppointments) {
      if (!seen.has(appt.preferred_date)) {
        seen.add(appt.preferred_date);
        groups.push({
          dateISO: appt.preferred_date,
          items: appointmentsByDate[appt.preferred_date] || [],
        });
      }
    }
    return groups;
  }, [sortedFilteredAppointments, appointmentsByDate]);

  // Navigation Handlers
  const handlePrev = () => {
    if (viewMode === "month") {
      setCursorDateISO((prev) => addMonthsISO(prev, -1));
    } else if (viewMode === "week") {
      setCursorDateISO((prev) => addDaysISO(prev, -7));
    } else {
      setCursorDateISO((prev) => addDaysISO(prev, -1));
    }
  };

  const handleNext = () => {
    if (viewMode === "month") {
      setCursorDateISO((prev) => addMonthsISO(prev, 1));
    } else if (viewMode === "week") {
      setCursorDateISO((prev) => addDaysISO(prev, 7));
    } else {
      setCursorDateISO((prev) => addDaysISO(prev, 1));
    }
  };

  const periodTitle = useMemo(() => {
    const { y, m } = parseISODateParts(cursorDateISO);
    if (viewMode === "month") {
      return `${MONTH_NAMES[m - 1]} ${y}`;
    }
    if (viewMode === "week") {
      const first = weekDays[0];
      const last = weekDays[6];
      return `${first.dayNumber} ${first.monthShort} – ${last.dayNumber} ${last.monthShort} ${y}`;
    }
    return "Agenda Cronológica (America/Bogota)";
  }, [cursorDateISO, viewMode, weekDays]);

  // 1. Booting State
  if (booting) {
    return (
      <div className="min-h-screen w-full noveka-ambient-bg flex flex-col items-center justify-center gap-4">
        <NovekaLogo />
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <RefreshCw className="h-4 w-4 animate-spin text-[#60A5FA]" />
          <span>Verificando acceso exclusivo a Mi Calendario...</span>
        </div>
      </div>
    );
  }

  // 2. Restricted Access Screen (if authenticated as another user)
  if (!authorizedOwner) {
    return (
      <div className="min-h-screen w-full noveka-ambient-bg flex flex-col items-center justify-center p-4">
        <div className="liquid-glass-elevated max-w-md w-full rounded-3xl p-8 text-center space-y-5 animate-modal-pop">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-400/35 text-rose-400">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[#F8FAFC]">
              Acceso Restringido
            </h1>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Este módulo de <strong className="text-white">Calendario Interno</strong> es
              privado y exclusivo para el administrador principal de Noveka. Tu
              sesión actual (<span className="text-[#60A5FA]">{userEmail}</span>)
              no tiene permisos para consultar esta agenda.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link
              href="/aliados"
              className="btn-sapphire rounded-xl px-4 py-2.5 text-xs font-semibold text-white flex-1 inline-flex items-center justify-center gap-2"
            >
              <Radar className="h-4 w-4" />
              <span>Ir a Radar B2B</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-xl px-4 py-2.5 text-xs font-medium text-[#94A3B8] hover:text-white border border-white/10 hover:bg-white/5 transition-colors inline-flex items-center justify-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Cambiar cuenta</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authorized Owner Calendar Workspace
  return (
    <div className="flex-1 w-full overflow-x-clip flex flex-col">
      {/* Header Liquid Glass */}
      <header className="relative z-20 border-b border-white/[0.08] bg-[#05070B]/70 backdrop-blur-2xl">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <NovekaLogo />

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Timezone & Realtime Pill */}
            <div className="hidden lg:inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium border bg-emerald-500/10 border-emerald-400/30 text-emerald-300">
              <Wifi
                className={`h-3.5 w-3.5 ${
                  realtimeOnline ? "text-emerald-400" : "text-amber-400"
                }`}
              />
              <span>
                {realtimeOnline ? "Realtime · " : ""}America/Bogota (COT)
              </span>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-white transition-all"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span className="hidden sm:inline">Web Noveka</span>
            </Link>

            <button
              type="button"
              onClick={fetchAppointments}
              disabled={refreshing}
              title="Actualizar citas"
              className="rounded-xl p-2 bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#94A3B8] hover:text-white transition-all"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin text-[#60A5FA]" : ""}`}
              />
            </button>

            <div className="flex items-center gap-2 rounded-2xl bg-white/[0.04] border border-white/10 pl-3 pr-2 py-1.5">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-[#F8FAFC] leading-none">
                  {userName}
                </p>
                <p className="text-[10px] text-[#60A5FA] mt-0.5 flex items-center justify-end gap-1">
                  <Lock className="h-2.5 w-2.5" />
                  Agenda Privada
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Cerrar sesión"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        {/* Title + KPI Summary Row */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                <CalendarDays className="h-4 w-4" />
                <span>Calendario Interno Exclusivo</span>
              </div>
              <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight mt-0.5">
                Mi Agenda Comercial Noveka
              </h1>
            </div>

            <button
              type="button"
              onClick={() => openCreateModal(todayISO)}
              className="btn-sapphire inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Nueva Cita Manual</span>
            </button>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="liquid-glass liquid-glass-interactive rounded-2xl p-4">
              <p className="text-xs text-[#94A3B8]">Citas Hoy (COT)</p>
              <p className="mt-1.5 text-2xl font-bold text-[#F8FAFC]">
                {kpis.todayCount}
              </p>
            </div>
            <div className="liquid-glass liquid-glass-interactive rounded-2xl p-4">
              <p className="text-xs text-[#94A3B8]">Pendientes por Confirmar</p>
              <p className="mt-1.5 text-2xl font-bold text-amber-300">
                {kpis.pendingCount}
              </p>
            </div>
            <div className="liquid-glass liquid-glass-interactive rounded-2xl p-4">
              <p className="text-xs text-[#94A3B8]">Confirmadas (Próx. 7 días)</p>
              <p className="mt-1.5 text-2xl font-bold text-[#60A5FA]">
                {kpis.confirmedWeekCount}
              </p>
            </div>
            <div className="liquid-glass liquid-glass-interactive rounded-2xl p-4">
              <p className="text-xs text-[#94A3B8]">Sesiones Completadas</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-400">
                {kpis.completedCount}
              </p>
            </div>
          </div>
        </section>

        {/* Controls Bar: Period Nav + View Switch + Search + Status Filter */}
        <section className="liquid-glass rounded-3xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Left: Period Navigation */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center rounded-xl bg-[#05070B]/70 border border-white/10 p-1">
              <button
                type="button"
                onClick={handlePrev}
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors"
                aria-label="Periodo anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCursorDateISO(todayISO)}
                className="px-3 py-1 text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors"
                aria-label="Periodo siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <h2 className="text-sm sm:text-base font-semibold text-[#F8FAFC] px-1">
              {periodTitle}
            </h2>
          </div>

          {/* Right: Search, Status Filter, View Switch */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="h-3.5 w-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar negocio o cliente..."
                className="w-full liquid-input rounded-xl pl-8 pr-3 py-2 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "Todos" | NormalizedStatus)
              }
              className="liquid-input rounded-xl px-3 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="Todos">Estado: Todos</option>
              <option value="pendiente">Pendiente</option>
              <option value="confirmada">Confirmada</option>
              <option value="completada">Completada</option>
              <option value="cancelada">Cancelada</option>
            </select>

            {/* View Switch: Mes / Semana / Agenda */}
            <div className="inline-flex items-center rounded-2xl bg-[#05070B]/85 border border-white/[0.08] p-1">
              {(
                [
                  { id: "month", label: "Mes", Icon: CalendarDays },
                  { id: "week", label: "Semana", Icon: CalendarIcon },
                  { id: "agenda", label: "Agenda", Icon: ListTodo },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-300 ease-apple ${
                    viewMode === id
                      ? "bg-blue-600/90 text-white shadow-[0_2px_12px_rgba(37,99,235,0.5)]"
                      : "text-[#94A3B8] hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* VIEW 1: MONTH GRID (horizontally scrollable on mobile 360px-430px) */}
        {viewMode === "month" && (
          <section className="liquid-glass rounded-3xl overflow-hidden animate-fade-in">
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                <div className="grid grid-cols-7 border-b border-white/[0.08] bg-[#05070B]/60">
                  {WEEKDAY_LABELS.map((day) => (
                    <div
                      key={day}
                      className="py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 divide-x divide-y divide-white/[0.06]">
                  {monthGridCells.map((cell) => {
                    const dayItems = appointmentsByDate[cell.iso] || [];
                    const isToday = cell.iso === todayISO;
                    return (
                      <div
                        key={cell.iso}
                        className={`min-h-[120px] p-2 flex flex-col gap-1.5 transition-colors group ${
                          cell.inCurrentMonth
                            ? "bg-transparent hover:bg-white/[0.02]"
                            : "bg-black/25 opacity-55"
                        } ${isToday ? "ring-1 ring-inset ring-blue-500/45 bg-blue-950/15" : ""}`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                              isToday
                                ? "bg-[#3B82F6] text-white shadow-[0_0_12px_rgba(59,130,246,0.7)]"
                                : cell.inCurrentMonth
                                ? "text-[#F8FAFC]"
                                : "text-[#94A3B8]"
                            }`}
                          >
                            {cell.dayNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => openCreateModal(cell.iso)}
                            title={`Agendar el ${cell.iso}`}
                            className="sm:opacity-0 sm:group-hover:opacity-100 rounded-lg p-1 text-[#94A3B8] hover:text-white hover:bg-white/10 transition-all"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="space-y-1 overflow-y-auto max-h-[84px]">
                          {dayItems.map((appt) => {
                            const meta = statusMeta(appt.status);
                            return (
                              <button
                                key={appt.id}
                                type="button"
                                onClick={() => openEditModal(appt)}
                                className={`w-full text-left rounded-lg border px-2 py-1 text-[11px] font-medium truncate flex items-center gap-1.5 transition-transform hover:scale-[1.01] ${meta.pillClass}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.dotClass}`}
                                />
                                <span className="font-semibold shrink-0">
                                  {appt.preferred_time.replace(":00 ", "")}
                                </span>
                                <span className="truncate">{appt.business_name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 2: WEEK COLUMNS */}
        {viewMode === "week" && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 animate-fade-in">
            {weekDays.map((day) => {
              const items = appointmentsByDate[day.iso] || [];
              const isToday = day.iso === todayISO;
              return (
                <div
                  key={day.iso}
                  className={`liquid-glass rounded-2xl p-3 flex flex-col min-h-[340px] ${
                    isToday ? "border-blue-400/50 bg-blue-950/20" : ""
                  }`}
                >
                  <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-white/[0.07]">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#94A3B8] font-semibold">
                        {day.weekdayLabel}
                      </p>
                      <p
                        className={`text-sm font-bold ${
                          isToday ? "text-[#60A5FA]" : "text-[#F8FAFC]"
                        }`}
                      >
                        {day.dayNumber} {day.monthShort}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCreateModal(day.iso)}
                      className="rounded-lg p-1.5 bg-white/[0.04] hover:bg-blue-600/25 border border-white/10 text-[#94A3B8] hover:text-white transition-all"
                      title="Agregar cita este día"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {items.length === 0 ? (
                      <div className="h-24 rounded-xl border border-dashed border-white/10 flex items-center justify-center text-[11px] text-[#94A3B8]/60">
                        Sin citas
                      </div>
                    ) : (
                      items.map((appt) => {
                        const meta = statusMeta(appt.status);
                        return (
                          <button
                            key={appt.id}
                            type="button"
                            onClick={() => openEditModal(appt)}
                            className="w-full text-left rounded-xl bg-[#05070B]/75 hover:bg-[#0B0F17] border border-white/10 hover:border-blue-400/40 p-2.5 space-y-1.5 transition-all"
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px]">
                              <span className="font-semibold text-[#60A5FA]">
                                {appt.preferred_time}
                              </span>
                              <span className="text-[#94A3B8]">
                                {appt.duration_minutes || 30}m
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#F8FAFC] line-clamp-2">
                              {appt.business_name}
                            </p>
                            <p className="text-[11px] text-[#94A3B8] truncate">
                              {appt.client_name}
                            </p>
                            <div className="flex items-center justify-between gap-1 pt-1">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.pillClass}`}
                              >
                                {meta.label}
                              </span>
                              <span className="text-[10px] text-[#94A3B8]">
                                {appt.source === "manual" ? "Manual" : "Web"}
                              </span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* VIEW 3: AGENDA / LIST */}
        {viewMode === "agenda" && (
          <section className="space-y-4 animate-fade-in">
            {agendaGroups.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-12 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 border border-blue-400/30 text-[#60A5FA]">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-[#F8FAFC]">
                  Tu agenda no tiene citas con estos filtros
                </h3>
                <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
                  Las citas agendadas desde la página pública aparecerán aquí al
                  instante, o puedes crear una manualmente.
                </p>
              </div>
            ) : (
              agendaGroups.map((group) => {
                const isToday = group.dateISO === todayISO;
                return (
                  <div
                    key={group.dateISO}
                    className="liquid-glass rounded-3xl overflow-hidden"
                  >
                    <div
                      className={`px-5 py-3 border-b border-white/[0.08] flex items-center justify-between ${
                        isToday ? "bg-blue-950/35" : "bg-[#05070B]/55"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4 text-[#60A5FA]" />
                        <span className="text-sm font-semibold text-[#F8FAFC] capitalize">
                          {formatReadableDateCO(group.dateISO)}
                        </span>
                        {isToday && (
                          <span className="rounded-full bg-[#3B82F6] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                            Hoy
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#94A3B8]">
                        {group.items.length}{" "}
                        {group.items.length === 1 ? "cita" : "citas"}
                      </span>
                    </div>

                    <div className="divide-y divide-white/[0.06]">
                      {group.items.map((appt) => {
                        const meta = statusMeta(appt.status);
                        return (
                          <div
                            key={appt.id}
                            className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-white/[0.025] transition-colors"
                          >
                            <div className="flex items-start gap-4 min-w-0">
                              <div className="rounded-2xl bg-[#05070B]/80 border border-white/10 px-3.5 py-2 text-center shrink-0 min-w-[92px]">
                                <p className="text-sm font-bold text-[#60A5FA]">
                                  {appt.preferred_time}
                                </p>
                                <p className="text-[11px] text-[#94A3B8]">
                                  {appt.duration_minutes || 30} min
                                </p>
                              </div>

                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="text-base font-semibold text-[#F8FAFC]">
                                    {appt.business_name}
                                  </h4>
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.pillClass}`}
                                  >
                                    {meta.label}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] border border-white/10 px-2 py-0.5 text-[10px] text-[#94A3B8]">
                                    {appt.source === "manual" ? (
                                      <>
                                        <PenLine className="h-2.5 w-2.5" />
                                        Manual
                                      </>
                                    ) : (
                                      <>
                                        <Globe className="h-2.5 w-2.5 text-[#60A5FA]" />
                                        Web Pública
                                      </>
                                    )}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#94A3B8]">
                                  <span className="inline-flex items-center gap-1 text-slate-200">
                                    <User className="h-3.5 w-3.5 text-[#60A5FA]" />
                                    {appt.client_name}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                                    {appt.client_phone}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Mail className="h-3.5 w-3.5 text-[#60A5FA]" />
                                    {appt.client_email}
                                  </span>
                                  {appt.city && (
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="h-3.5 w-3.5 text-[#60A5FA]" />
                                      {appt.city}
                                    </span>
                                  )}
                                </div>

                                <p className="text-xs text-[#60A5FA] font-medium">
                                  {appt.plan_selected}
                                </p>

                                {(appt.notes || appt.internal_notes) && (
                                  <div className="pt-1 space-y-1 text-xs">
                                    {appt.notes && (
                                      <p className="text-slate-300">
                                        <strong className="text-[#94A3B8]">
                                          Cliente:
                                        </strong>{" "}
                                        {appt.notes}
                                      </p>
                                    )}
                                    {appt.internal_notes && (
                                      <p className="text-amber-200/90">
                                        <strong className="text-amber-300">
                                          Nota interna:
                                        </strong>{" "}
                                        {appt.internal_notes}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <select
                                value={normalizeStatus(appt.status)}
                                onChange={(e) =>
                                  handleQuickStatusChange(
                                    appt,
                                    e.target.value as NormalizedStatus
                                  )
                                }
                                className="liquid-input rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer"
                                aria-label="Cambiar estado de cita"
                              >
                                <option value="pendiente">Pendiente</option>
                                <option value="confirmada">Confirmada</option>
                                <option value="completada">Completada</option>
                                <option value="cancelada">Cancelada</option>
                              </select>

                              <a
                                href={buildWhatsAppUrl(
                                  appt.client_phone,
                                  `Hola ${appt.client_name}, te saluda Juan de Noveka para confirmar nuestra sesión para ${appt.business_name} el ${formatShortDateCO(appt.preferred_date)} a las ${appt.preferred_time}.`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 px-3 py-2 text-xs font-semibold text-emerald-300 transition-all"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>WhatsApp</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => openEditModal(appt)}
                                className="rounded-xl bg-white/[0.06] hover:bg-blue-600/25 border border-white/10 hover:border-blue-400/40 px-3 py-2 text-xs font-semibold text-[#F8FAFC] transition-all"
                              >
                                Editar / Notas
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}
      </main>

      {/* CREATE / EDIT APPOINTMENT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="liquid-glass-elevated w-full max-w-2xl rounded-3xl p-6 sm:p-7 animate-modal-pop my-6 relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 rounded-xl p-2 text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600/20 border border-blue-400/35 text-[#60A5FA]">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#F8FAFC]">
                  {editingAppointment
                    ? "Gestionar Cita Agendada"
                    : "Crear Cita Manual"}
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Horario local Colombia (America/Bogota) ·{" "}
                  {editingAppointment
                    ? editingAppointment.source === "manual"
                      ? "Creada manualmente"
                      : "Agendada desde Web Pública"
                    : "Registro directo en tu calendario privado"}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveAppointment} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                    Negocio / Empresa *
                  </label>
                  <input
                    type="text"
                    required
                    value={formBusinessName}
                    onChange={(e) => setFormBusinessName(e.target.value)}
                    placeholder="Ej. Clínica Sonrisa"
                    className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                    Nombre del Cliente *
                  </label>
                  <input
                    type="text"
                    required
                    value={formClientName}
                    onChange={(e) => setFormClientName(e.target.value)}
                    placeholder="Ej. Andrés Gómez"
                    className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    value={formClientEmail}
                    onChange={(e) => setFormClientEmail(e.target.value)}
                    placeholder="cliente@empresa.com"
                    className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                    WhatsApp / Teléfono *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formClientPhone}
                    onChange={(e) => setFormClientPhone(e.target.value)}
                    placeholder="315 000 0000"
                    className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                    Ciudad
                  </label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="Cali, Medellín, Bogotá..."
                    className="w-full liquid-input rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                    Plan / Motivo
                  </label>
                  <select
                    value={formPlan}
                    onChange={(e) => setFormPlan(e.target.value)}
                    className="w-full liquid-input rounded-xl px-3 py-2 text-sm"
                  >
                    {PLAN_OPTIONS.map((p) => (
                      <option key={p} value={p} className="bg-[#0B0F17]">
                        {p}
                      </option>
                    ))}
                    {!PLAN_OPTIONS.includes(formPlan) && formPlan && (
                      <option value={formPlan} className="bg-[#0B0F17]">
                        {formPlan}
                      </option>
                    )}
                  </select>
                </div>
              </div>

              {/* Date, Time, Duration, Status */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-[#05070B]/70 border border-white/[0.08] p-3.5">
                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full liquid-input rounded-xl px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#60A5FA]" />
                    Hora (COT) *
                  </label>
                  <select
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full liquid-input rounded-xl px-2.5 py-2 text-xs"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot} className="bg-[#0B0F17]">
                        {slot}
                      </option>
                    ))}
                    {!TIME_SLOTS.includes(formTime) && formTime && (
                      <option value={formTime} className="bg-[#0B0F17]">
                        {formTime}
                      </option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
                    Duración
                  </label>
                  <select
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    className="w-full liquid-input rounded-xl px-2.5 py-2 text-xs"
                  >
                    {DURATION_OPTIONS.map((mins) => (
                      <option key={mins} value={mins} className="bg-[#0B0F17]">
                        {mins} min
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
                    Estado
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(e.target.value as NormalizedStatus)
                    }
                    className="w-full liquid-input rounded-xl px-2.5 py-2 text-xs"
                  >
                    <option value="pendiente" className="bg-[#0B0F17]">
                      Pendiente
                    </option>
                    <option value="confirmada" className="bg-[#0B0F17]">
                      Confirmada
                    </option>
                    <option value="completada" className="bg-[#0B0F17]">
                      Completada
                    </option>
                    <option value="cancelada" className="bg-[#0B0F17]">
                      Cancelada
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">
                    Notas del Cliente
                  </label>
                  <textarea
                    rows={3}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Mensaje enviado por el cliente al agendar..."
                    className="w-full liquid-input rounded-xl px-3.5 py-2 text-xs resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#60A5FA] mb-1">
                    Notas Internas Privadas (Solo tú las ves)
                  </label>
                  <textarea
                    rows={3}
                    value={formInternalNotes}
                    onChange={(e) => setFormInternalNotes(e.target.value)}
                    placeholder="Ej. Preparar demo sector dental, presupuesto aprobado, enviar enlace Meet..."
                    className="w-full liquid-input rounded-xl px-3.5 py-2 text-xs resize-none border-blue-400/25"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.08]">
                <div className="flex items-center gap-2">
                  {editingAppointment && (
                    <>
                      <a
                        href={buildWhatsAppUrl(
                          formClientPhone,
                          `Hola ${formClientName}, te saluda Juan de Noveka respecto a tu sesión para ${formBusinessName} (${formatShortDateCO(formDate)} · ${formTime}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 px-3 py-2 text-xs font-semibold text-emerald-300 transition-all"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Abrir WhatsApp</span>
                      </a>

                      {confirmDeleteId === editingAppointment.id ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteAppointment(editingAppointment.id)
                          }
                          disabled={savingModal}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 px-3 py-2 text-xs font-semibold text-white transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Confirmar Eliminación</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDeleteId(editingAppointment.id)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 px-3 py-2 text-xs font-medium text-rose-300 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Eliminar</span>
                        </button>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingModal}
                    className="btn-sapphire rounded-xl px-5 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-2 disabled:opacity-60"
                  >
                    {savingModal ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Guardando...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          {editingAppointment
                            ? "Guardar Cambios"
                            : "Agendar en Mi Calendario"}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
