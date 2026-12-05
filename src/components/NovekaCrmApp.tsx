"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import {
  LogOut,
  Wifi,
  WifiOff,
  RefreshCw,
  MessageSquareText,
  Radar,
  KeyRound,
  Lock,
  Calendar,
  Bot,
  FileText,
  BarChart3,
  ArrowLeft,
} from "lucide-react";
import {
  ActivityType,
  ApiBudgetControl,
  Lead,
  LeadActivity,
  LeadFilters,
  LeadInsert,
  LeadStage,
  MessageTemplate,
  PACKAGE_VALUES,
  Profile,
  RecommendedPackage,
} from "@/types/database";
import {
  clearRuntimeAnonKey,
  getSupabaseClient,
  isCalendarOwner,
  isSupabaseConfigured,
} from "@/lib/supabase";
import {
  computeLeadScoring,
  normalizeColombianPhone,
} from "@/lib/formatters";
import {
  DEMO_ACTIVITIES,
  DEMO_LEADS,
  DEMO_PROFILE,
  DEMO_TEMPLATES,
} from "@/lib/demoData";
import { NovekaLogo } from "./NovekaLogo";
import { AuthScreen } from "./AuthScreen";
import { ExecutiveKpis } from "./ExecutiveKpis";
import { ActionFilterBar } from "./ActionFilterBar";
import { LeadsTableView } from "./LeadsTableView";
import { LeadsKanbanView } from "./LeadsKanbanView";
import { LeadDrawer } from "./LeadDrawer";
import { RadarModal } from "./RadarModal";
import { NewLeadModal } from "./NewLeadModal";
import { TemplatesManagerModal } from "./TemplatesManagerModal";
import { useToast } from "./ToastProvider";

const INITIAL_FILTERS: LeadFilters = {
  search: "",
  city: "Todas",
  priority: "Todos",
  packageType: "Todos",
  phoneType: "Todos",
  stage: "Todos",
  sortBy: "score_total",
  showArchived: false,
};

interface NovekaCrmAppProps {
  requireAuthRedirect?: string;
  showAlliesBar?: boolean;
}

export function NovekaCrmApp({
  requireAuthRedirect,
  showAlliesBar = false,
}: NovekaCrmAppProps) {
  const router = useRouter();
  const { toast } = useToast();

  // Session & Mode
  const [booting, setBooting] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<
    "connecting" | "online" | "demo"
  >("connecting");

  // Core Data Entities
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [budget, setBudget] = useState<ApiBudgetControl | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // UI View States
  const [filters, setFilters] = useState<LeadFilters>(INITIAL_FILTERS);
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  // Modals
  const [isRadarOpen, setIsRadarOpen] = useState(false);
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);

  // Fetch all CRM tables from Supabase
  const fetchCrmData = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setRefreshing(true);
    try {
      const [leadsRes, actsRes, tplsRes, budgetRes] = await Promise.all([
        supabase
          .from("leads")
          .select("*")
          .order("score_total", { ascending: false }),
        supabase
          .from("lead_activities")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(300),
        supabase
          .from("message_templates")
          .select("*")
          .order("title", { ascending: true }),
        supabase
          .from("api_budget_control")
          .select("*")
          .order("month_year", { ascending: false })
          .limit(1),
      ]);

      if (leadsRes.data) {
        setLeads(leadsRes.data as Lead[]);
      }
      if (actsRes.data) {
        setActivities(actsRes.data as LeadActivity[]);
      }
      if (tplsRes.data && tplsRes.data.length > 0) {
        setTemplates(tplsRes.data as MessageTemplate[]);
      } else {
        setTemplates(DEMO_TEMPLATES);
      }
      if (budgetRes.data && budgetRes.data.length > 0) {
        setBudget(budgetRes.data[0] as ApiBudgetControl);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Load authenticated user + profile
  const checkSessionAndLoad = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setBooting(false);
      if (requireAuthRedirect) {
        router.replace(requireAuthRedirect);
      }
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) {
      setBooting(false);
      if (requireAuthRedirect) {
        router.replace(requireAuthRedirect);
      }
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setIsAuthenticated(false);
        setBooting(false);
        if (requireAuthRedirect) {
          router.replace(requireAuthRedirect);
        }
        return;
      }

      const authUser = session.user;
      const { data: profData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();

      const fallbackName =
        (authUser.user_metadata?.full_name as string) ||
        authUser.email?.split("@")[0] ||
        "Asesor Noveka";

      if (profData) {
        setProfile(profData as Profile);
      } else {
        setProfile({
          id: authUser.id,
          full_name: fallbackName,
          email: authUser.email || "",
          avatar_url: null,
          role: "Asesor Comercial",
          is_active: true,
        });
      }

      setIsDemoMode(false);
      setIsAuthenticated(true);
      await fetchCrmData();
    } finally {
      setBooting(false);
    }
  }, [fetchCrmData, requireAuthRedirect, router]);

  useEffect(() => {
    checkSessionAndLoad();
  }, [checkSessionAndLoad]);

  // Listen to auth changes so sign-out or session expiration redirects immediately
  useEffect(() => {
    if (!requireAuthRedirect) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session?.user) {
        setIsAuthenticated(false);
        setIsDemoMode(false);
        router.replace(requireAuthRedirect);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [requireAuthRedirect, router]);

  // Subscribe to Supabase Realtime on `leads` and `lead_activities`
  useEffect(() => {
    if (!isAuthenticated || isDemoMode) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setRealtimeStatus("connecting");

    const channel = supabase
      .channel("noveka-b2b-live-collaboration")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leads" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const inserted = payload.new as Lead;
            setLeads((prev) => {
              if (prev.some((l) => l.id === inserted.id)) return prev;
              return [inserted, ...prev];
            });
            toast(
              "Nuevo Lead en Radar",
              `${inserted.business_name} (${inserted.city}) acaba de ingresar.`,
              "realtime"
            );
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as Lead;
            setLeads((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            );
          } else if (payload.eventType === "DELETE") {
            const removedId = (payload.old as { id?: string })?.id;
            if (removedId) {
              setLeads((prev) => prev.filter((item) => item.id !== removedId));
            }
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "lead_activities" },
        (payload) => {
          const newAct = payload.new as LeadActivity;
          setActivities((prev) => {
            if (prev.some((a) => a.id === newAct.id)) return prev;
            return [newAct, ...prev];
          });
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeStatus("online");
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAuthenticated, isDemoMode, toast]);

  // Enter Demo Mode (when inspecting UI without Anon Key or testing locally)
  const enterDemoMode = () => {
    setProfile(DEMO_PROFILE);
    setLeads(DEMO_LEADS);
    setActivities(DEMO_ACTIVITIES);
    setTemplates(DEMO_TEMPLATES);
    setBudget({
      month_year: "2026-12",
      monthly_limit_cop: 450000,
      spent_cop: 148000,
      leads_captured_count: 186,
      last_manual_trigger_at: new Date(Date.now() - 3600000 * 4).toISOString(),
      cooldown_minutes: 10,
    });
    setIsDemoMode(true);
    setRealtimeStatus("demo");
    setIsAuthenticated(true);
    toast(
      "Modo Vista Previa Activo",
      "Explora el CRM Liquid Glass completo. Conecta tu clave Supabase cuando desees operar en vivo.",
      "info"
    );
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase && !isDemoMode) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    setIsDemoMode(false);
    setSelectedLeadId(null);
    if (requireAuthRedirect) {
      router.replace(requireAuthRedirect);
    }
  };

  const advisorName = profile?.full_name || "Asesor Noveka";
  const advisorId = profile?.id || "";

  // Add Activity helper
  const handleAddActivity = async (
    leadId: string,
    type: ActivityType,
    description: string
  ) => {
    const optimisticActivity: LeadActivity = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      lead_id: leadId,
      user_id: advisorId || null,
      user_name: advisorName,
      activity_type: type,
      description,
      created_at: new Date().toISOString(),
    };

    if (isDemoMode) {
      setActivities((prev) => [optimisticActivity, ...prev]);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { data, error } = await supabase
      .from("lead_activities")
      .insert({
        lead_id: leadId,
        user_id: advisorId || null,
        user_name: advisorName,
        activity_type: type,
        description,
      })
      .select("*")
      .single();

    if (error) {
      toast("Error al registrar actividad", error.message, "error");
      return;
    }

    if (data) {
      const inserted = data as LeadActivity;
      setActivities((prev) =>
        prev.some((a) => a.id === inserted.id) ? prev : [inserted, ...prev]
      );
    }
  };

  // Update Lead + optional activity log
  const handleUpdateLead = async (
    leadId: string,
    patch: Partial<Lead>,
    activityLog?: { type: ActivityType; description: string }
  ) => {
    // Optimistic UI update for ultra-smooth macOS responsiveness
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, ...patch } : l))
    );

    if (!isDemoMode) {
      const supabase = getSupabaseClient();
      if (supabase) {
        // Strip generated columns just in case
        const dbPatch = { ...patch };
        delete (dbPatch as Partial<Lead>).score_total;
        delete (dbPatch as Partial<Lead>).priority_tier;

        const { error } = await supabase
          .from("leads")
          .update(dbPatch)
          .eq("id", leadId);

        if (error) {
          toast("Error al actualizar Lead", error.message, "error");
          await fetchCrmData();
          return;
        }
      }
    }

    if (activityLog) {
      await handleAddActivity(
        leadId,
        activityLog.type,
        activityLog.description
      );
    }
  };

  // Create Manual Lead
  const handleCreateLead = async (payload: LeadInsert) => {
    const computed = computeLeadScoring(
      payload.score_volume ?? 30,
      payload.score_digital_pain ?? 25,
      payload.score_niche_affinity ?? 12
    );

    if (isDemoMode) {
      const demoLead: Lead = {
        id: `demo-lead-${Date.now()}`,
        place_id: payload.place_id ?? null,
        business_name: payload.business_name,
        brand_group: payload.brand_group ?? null,
        branch_count: payload.branch_count ?? 1,
        category: payload.category,
        is_high_flow_niche: payload.is_high_flow_niche ?? true,
        city: payload.city,
        department: payload.department ?? null,
        address: payload.address ?? null,
        has_website: false,
        raw_website_url: payload.raw_website_url ?? null,
        google_maps_url: payload.google_maps_url ?? null,
        instagram_url: payload.instagram_url ?? null,
        facebook_url: payload.facebook_url ?? null,
        phone_raw: payload.phone_raw ?? null,
        phone_clean: payload.phone_clean ?? null,
        phone_type: payload.phone_type ?? "sin_telefono",
        operational_status: "OPERATIONAL",
        reviews_count: payload.reviews_count ?? 0,
        rating: payload.rating ?? null,
        price_level: null,
        score_volume: payload.score_volume ?? 30,
        score_digital_pain: payload.score_digital_pain ?? 25,
        score_niche_affinity: payload.score_niche_affinity ?? 12,
        score_total: computed.score_total,
        priority_tier: computed.priority_tier,
        recommended_package: payload.recommended_package ?? "Avanzado",
        estimated_deal_value: payload.estimated_deal_value ?? 3000000,
        ai_hook: payload.ai_hook ?? null,
        stage: payload.stage ?? "Nuevo",
        assigned_to: advisorId || null,
        contacted_by_name: null,
        last_contacted_at: null,
        next_followup_at: null,
        objections: [],
        source_api: "manual_crm",
        created_at: new Date().toISOString(),
      };
      setLeads((prev) => [demoLead, ...prev]);
      await handleAddActivity(
        demoLead.id,
        "creacion",
        `Lead creado manualmente por ${advisorName}.`
      );
      toast("Prospecto creado", demoLead.business_name, "success");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { data, error } = await supabase
      .from("leads")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      toast("No se pudo crear el Lead", error.message, "error");
      return;
    }

    if (data) {
      const created = data as Lead;
      setLeads((prev) =>
        prev.some((l) => l.id === created.id) ? prev : [created, ...prev]
      );
      await handleAddActivity(
        created.id,
        "creacion",
        `Lead registrado manualmente por ${advisorName}.`
      );
      toast("Prospecto guardado en Supabase", created.business_name, "success");
    }
  };

  // Templates CRUD (`message_templates`)
  const handleSaveTemplate = async (
    tplData: Omit<MessageTemplate, "id">,
    existingId?: string
  ) => {
    if (isDemoMode) {
      if (existingId) {
        setTemplates((prev) =>
          prev.map((t) =>
            t.id === existingId ? { ...tplData, id: existingId } : t
          )
        );
        toast("Plantilla actualizada", tplData.title, "success");
      } else {
        setTemplates((prev) => [
          ...prev,
          { ...tplData, id: `tpl-${Date.now()}` },
        ]);
        toast("Plantilla creada", tplData.title, "success");
      }
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    if (existingId) {
      const { data, error } = await supabase
        .from("message_templates")
        .update(tplData)
        .eq("id", existingId)
        .select("*")
        .single();

      if (error) {
        toast("Error actualizando plantilla", error.message, "error");
        return;
      }
      if (data) {
        setTemplates((prev) =>
          prev.map((t) => (t.id === existingId ? (data as MessageTemplate) : t))
        );
        toast("Plantilla actualizada", tplData.title, "success");
      }
    } else {
      const { data, error } = await supabase
        .from("message_templates")
        .insert(tplData)
        .select("*")
        .single();

      if (error) {
        toast("Error creando plantilla", error.message, "error");
        return;
      }
      if (data) {
        setTemplates((prev) => [...prev, data as MessageTemplate]);
        toast("Plantilla guardada", tplData.title, "success");
      }
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (isDemoMode) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      toast("Plantilla eliminada", undefined, "info");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("message_templates")
      .delete()
      .eq("id", id);

    if (error) {
      toast("No se pudo eliminar", error.message, "error");
      return;
    }
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    toast("Plantilla eliminada", undefined, "info");
  };

  // Filtered & Sorted Leads
  const filteredLeads = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    return leads
      .filter((lead) => {
        // Archive filter (exclude Archivado by default unless toggled)
        if (!filters.showArchived && lead.priority_tier === "Archivado") {
          return false;
        }

        // Instant Search by business_name, category or phone
        if (q) {
          const matchName = lead.business_name?.toLowerCase().includes(q);
          const matchCat = lead.category?.toLowerCase().includes(q);
          const matchPhone =
            lead.phone_clean?.toLowerCase().includes(q) ||
            lead.phone_raw?.toLowerCase().includes(q);
          if (!matchName && !matchCat && !matchPhone) return false;
        }

        // City filter
        if (
          filters.city !== "Todas" &&
          lead.city?.toLowerCase() !== filters.city.toLowerCase()
        ) {
          return false;
        }

        // Priority tier filter
        if (filters.priority === "Alta" && (lead.score_total ?? 0) < 75) {
          return false;
        }
        if (
          filters.priority === "Media" &&
          ((lead.score_total ?? 0) < 45 || (lead.score_total ?? 0) >= 75)
        ) {
          return false;
        }

        // Suggested package filter
        if (
          filters.packageType !== "Todos" &&
          lead.recommended_package !== filters.packageType
        ) {
          return false;
        }

        // Phone type filter
        if (
          filters.phoneType !== "Todos" &&
          lead.phone_type !== filters.phoneType
        ) {
          return false;
        }

        // Funnel stage filter
        if (filters.stage !== "Todos" && lead.stage !== filters.stage) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === "reviews_count") {
          return (b.reviews_count ?? 0) - (a.reviews_count ?? 0);
        }
        if (filters.sortBy === "created_at") {
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        }
        return (b.score_total ?? 0) - (a.score_total ?? 0);
      });
  }, [leads, filters]);

  // Export filtered leads to CSV (Excel-ready with UTF-8 BOM)
  const handleExportCsv = () => {
    if (filteredLeads.length === 0) {
      toast("Sin datos para exportar", "No hay leads en la vista actual.", "info");
      return;
    }

    const rows = filteredLeads.map((l) => ({
      business_name: l.business_name,
      branch_count: l.branch_count,
      category: l.category,
      city: l.city,
      department: l.department || "",
      address: l.address || "",
      phone_clean: l.phone_clean || l.phone_raw || "",
      phone_type: l.phone_type,
      reviews_count: l.reviews_count,
      rating: l.rating ?? "",
      score_total: l.score_total,
      priority_tier: l.priority_tier,
      recommended_package: l.recommended_package,
      estimated_deal_value: l.estimated_deal_value,
      stage: l.stage,
      contacted_by_name: l.contacted_by_name || "",
      google_maps_url: l.google_maps_url || "",
      instagram_url: l.instagram_url || "",
      ai_hook: l.ai_hook || "",
    }));

    const csv = Papa.unparse(rows);
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `noveka-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast(
      "CSV exportado correctamente",
      `${filteredLeads.length} prospectos descargados.`,
      "success"
    );
  };

  // Bulk Import CSV
  const handleImportCsvFile = (file: File) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const parsedRows = results.data || [];
        if (parsedRows.length === 0) {
          toast("Archivo CSV vacío", "Verifica las columnas del archivo.", "error");
          return;
        }

        const inserts: LeadInsert[] = parsedRows
          .map((row) => {
            const name =
              row.business_name || row.nombre || row.negocio || row.name || "";
            if (!name.trim()) return null;

            const rawPhone =
              row.phone_clean || row.phone_raw || row.telefono || row.phone || "";
            const { phone_clean, phone_type } = normalizeColombianPhone(rawPhone);

            const pkgRaw = (
              row.recommended_package ||
              row.paquete ||
              "Avanzado"
            ).trim();
            const pkg: RecommendedPackage =
              pkgRaw === "Básico" || pkgRaw === "Premium" ? pkgRaw : "Avanzado";

            return {
              business_name: name.trim(),
              category: (row.category || row.categoria || "Comercio B2B").trim(),
              city: (row.city || row.ciudad || "Cali").trim(),
              address: row.address || row.direccion || null,
              branch_count: Math.max(1, Number(row.branch_count || 1) || 1),
              has_website: false,
              phone_raw: rawPhone || null,
              phone_clean,
              phone_type,
              reviews_count: Math.max(
                0,
                Number(row.reviews_count || row.resenas || 0) || 0
              ),
              rating: row.rating ? Number(row.rating) : null,
              score_volume: Math.min(50, Number(row.score_volume || 34) || 34),
              score_digital_pain: Math.min(
                35,
                Number(row.score_digital_pain || 30) || 30
              ),
              score_niche_affinity: Math.min(
                15,
                Number(row.score_niche_affinity || 13) || 13
              ),
              recommended_package: pkg,
              estimated_deal_value:
                Number(row.estimated_deal_value) || PACKAGE_VALUES[pkg],
              stage: (row.stage as LeadStage) || "Nuevo",
              google_maps_url: row.google_maps_url || null,
              instagram_url: row.instagram_url || null,
              ai_hook: row.ai_hook || null,
              source_api: "csv_import",
            } satisfies LeadInsert;
          })
          .filter(Boolean) as LeadInsert[];

        if (inserts.length === 0) {
          toast(
            "Sin filas válidas",
            "Asegúrate de incluir la columna 'business_name' o 'negocio'.",
            "error"
          );
          return;
        }

        if (isDemoMode) {
          for (const item of inserts) {
            await handleCreateLead(item);
          }
          toast(
            "Importación CSV completada",
            `${inserts.length} prospectos cargados en vista previa.`,
            "success"
          );
          return;
        }

        const supabase = getSupabaseClient();
        if (!supabase) return;

        const { error } = await supabase.from("leads").insert(inserts);
        if (error) {
          toast("Error en importación CSV", error.message, "error");
          return;
        }

        toast(
          "CSV importado a Supabase",
          `${inserts.length} nuevos leads añadidos al pipeline.`,
          "success"
        );
        await fetchCrmData();
      },
      error: (err) => {
        toast("Error leyendo CSV", err.message, "error");
      },
    });
  };

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || null,
    [leads, selectedLeadId]
  );

  const availableCities = useMemo(
    () => Array.from(new Set(leads.map((l) => l.city).filter(Boolean))),
    [leads]
  );

  if (booting) {
    return (
      <div className="min-h-screen w-full noveka-ambient-bg flex flex-col items-center justify-center gap-4">
        <NovekaLogo />
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <RefreshCw className="h-4 w-4 animate-spin text-[#60A5FA]" />
          <span>Inicializando Noveka Liquid Glass Engine...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (requireAuthRedirect) {
      return (
        <div className="min-h-screen w-full noveka-ambient-bg flex flex-col items-center justify-center gap-4">
          <NovekaLogo />
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <RefreshCw className="h-4 w-4 animate-spin text-[#60A5FA]" />
            <span>Verificando sesión de Aliados Noveka...</span>
          </div>
        </div>
      );
    }

    return (
      <AuthScreen
        onAuthenticated={checkSessionAndLoad}
        onEnterDemoMode={enterDemoMode}
      />
    );
  }

  return (
    <div className="min-h-screen w-full noveka-ambient-bg flex flex-col">
      {/* Top Executive Liquid Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#05070B]/75 backdrop-blur-2xl">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
          <NovekaLogo />

          {/* Right Status & Team Member Bar */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Realtime Status Pill */}
            <div
              className={`hidden md:inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium border ${
                realtimeStatus === "online"
                  ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-300"
                  : realtimeStatus === "demo"
                  ? "bg-amber-500/10 border-amber-400/30 text-amber-200"
                  : "bg-blue-500/10 border-blue-400/30 text-[#60A5FA]"
              }`}
            >
              {realtimeStatus === "online" ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Realtime Sincronizado</span>
                </>
              ) : realtimeStatus === "demo" ? (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-amber-400" />
                  <span>Modo Demo Local</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Conectando Realtime...</span>
                </>
              )}
            </div>

            {isDemoMode && (
              <button
                type="button"
                onClick={() => {
                  clearRuntimeAnonKey();
                  handleSignOut();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-400/35 px-3 py-1.5 text-xs font-medium text-[#60A5FA] transition-all"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Conectar Supabase</span>
              </button>
            )}

            {/* Quick Radar Button on Mobile/Header */}
            {showAlliesBar && (
              <Link
                href="/"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-white transition-all"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Web Noveka</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsTemplatesOpen(true)}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-white transition-all"
            >
              <MessageSquareText className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>Scripts ({templates.length})</span>
            </button>

            {!isDemoMode && (
              <button
                type="button"
                onClick={fetchCrmData}
                disabled={refreshing}
                title="Refrescar datos"
                className="rounded-xl p-2 bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#94A3B8] hover:text-white transition-all"
              >
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? "animate-spin text-[#60A5FA]" : ""}`}
                />
              </button>
            )}

            {/* User Profile Pill */}
            <div className="flex items-center gap-2.5 rounded-2xl bg-white/[0.04] border border-white/10 pl-3 pr-2 py-1.5">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-[#F8FAFC] leading-none">
                  {advisorName}
                </p>
                <p className="text-[10px] text-[#94A3B8] mt-0.5">
                  {profile?.role || "Equipo Noveka"}
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#3B82F6] text-xs font-bold text-white">
                {advisorName.slice(0, 2).toUpperCase()}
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

        {/* Portal Aliados Noveka: Barra de Herramientas (Solo Radar B2B activo por ahora) */}
        {showAlliesBar && (
          <div className="border-t border-white/[0.06] bg-[#05070B]/60">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mr-1 shrink-0">
                Aliados Noveka:
              </span>

              {/* Módulo Activo: Radar B2B */}
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600/25 border border-blue-400/45 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_18px_-4px_rgba(59,130,246,0.45)] shrink-0"
              >
                <Radar className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>Radar B2B</span>
                <span className="rounded-md bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                  Activo
                </span>
              </button>

              {/* Módulo Exclusivo del Administrador: Mi Calendario */}
              {isCalendarOwner(profile?.email) && (
                <Link
                  href="/aliados/calendario"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/[0.05] hover:bg-blue-600/20 border border-white/15 hover:border-blue-400/45 px-3.5 py-1.5 text-xs font-semibold text-[#F8FAFC] transition-all shrink-0"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#60A5FA]" />
                  <span>Mi Calendario</span>
                  <span className="rounded-md bg-blue-500/20 border border-blue-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#60A5FA]">
                    Exclusivo
                  </span>
                </Link>
              )}

              {/* Herramientas Bloqueadas / Próximamente */}
              {[
                ...(!isCalendarOwner(profile?.email)
                  ? [{ label: "Citas Web", Icon: Calendar }]
                  : []),
                { label: "Agentes IA", Icon: Bot },
                { label: "Cotizador PDF", Icon: FileText },
                { label: "Métricas & Comisiones", Icon: BarChart3 },
              ].map(({ label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  disabled
                  title={`${label} estará disponible próximamente`}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/[0.02] border border-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#94A3B8]/60 cursor-not-allowed opacity-75 shrink-0"
                >
                  <Icon className="h-3.5 w-3.5 text-[#94A3B8]/50" />
                  <span>{label}</span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] border border-white/[0.08] px-1.5 py-0.5 text-[9px] font-medium text-[#94A3B8]/80">
                    <Lock className="h-2.5 w-2.5" />
                    Próximamente
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Executive Workspace */}
      <main className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        {/* 1. Executive KPIs */}
        <ExecutiveKpis
          leads={leads}
          showArchived={filters.showArchived}
          onToggleArchived={() =>
            setFilters((prev) => ({
              ...prev,
              showArchived: !prev.showArchived,
            }))
          }
        />

        {/* 2. Smart Action & Filter Bar */}
        <ActionFilterBar
          filters={filters}
          onUpdateFilters={(patch) =>
            setFilters((prev) => ({ ...prev, ...patch }))
          }
          onResetFilters={() =>
            setFilters((prev) => ({
              ...INITIAL_FILTERS,
              showArchived: prev.showArchived,
            }))
          }
          availableCities={availableCities}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          onOpenRadarModal={() => setIsRadarOpen(true)}
          onOpenNewLeadModal={() => setIsNewLeadOpen(true)}
          onOpenTemplatesModal={() => setIsTemplatesOpen(true)}
          onExportCsv={handleExportCsv}
          onImportCsvFile={handleImportCsvFile}
          filteredCount={filteredLeads.length}
        />

        {/* 3. Dual View: Smart Table or Drag & Drop Kanban */}
        {viewMode === "table" ? (
          <LeadsTableView
            leads={filteredLeads}
            selectedLeadId={selectedLeadId}
            onSelectLead={(lead) => setSelectedLeadId(lead.id)}
            onQuickStageChange={(lead, newStage) =>
              handleUpdateLead(
                lead.id,
                { stage: newStage },
                {
                  type:
                    newStage === "Demo Agendada"
                      ? "demo_agendada"
                      : "cambio_etapa",
                  description: `Etapa cambiada de «${lead.stage}» a «${newStage}» por ${advisorName}.`,
                }
              )
            }
          />
        ) : (
          <LeadsKanbanView
            leads={filteredLeads}
            onSelectLead={(lead) => setSelectedLeadId(lead.id)}
            onMoveLeadStage={(lead, targetStage) =>
              handleUpdateLead(
                lead.id,
                { stage: targetStage },
                {
                  type:
                    targetStage === "Demo Agendada"
                      ? "demo_agendada"
                      : "cambio_etapa",
                  description: `Movido en Kanban de «${lead.stage}» a «${targetStage}» por ${advisorName}.`,
                }
              )
            }
          />
        )}
      </main>

      {/* Footer Status */}
      <footer className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
        <div className="flex items-center gap-2">
          <Radar className="h-3.5 w-3.5 text-[#60A5FA]" />
          <span>Noveka CRM & Radar B2B · Plataforma Interna Colombia</span>
        </div>
        <span>Estética Noveka Liquid Glass · Sincronización Colaborativa</span>
      </footer>

      {/* 4. Sliding Prospection Drawer */}
      <LeadDrawer
        lead={selectedLead}
        activities={activities}
        templates={templates}
        advisorName={advisorName}
        advisorId={advisorId}
        onClose={() => setSelectedLeadId(null)}
        onUpdateLead={handleUpdateLead}
        onAddActivity={handleAddActivity}
        onOpenTemplatesManager={() => setIsTemplatesOpen(true)}
      />

      {/* Modals */}
      <RadarModal
        isOpen={isRadarOpen}
        onClose={() => setIsRadarOpen(false)}
        userId={advisorId}
        budget={budget}
        onRadarSuccess={() => {
          if (!isDemoMode) {
            setTimeout(() => {
              fetchCrmData();
            }, 3000);
          }
        }}
      />

      <NewLeadModal
        isOpen={isNewLeadOpen}
        onClose={() => setIsNewLeadOpen(false)}
        onCreateLead={handleCreateLead}
      />

      <TemplatesManagerModal
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        templates={templates}
        onSaveTemplate={handleSaveTemplate}
        onDeleteTemplate={handleDeleteTemplate}
      />
    </div>
  );
}
