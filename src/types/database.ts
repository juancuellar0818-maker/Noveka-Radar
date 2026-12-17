export type PhoneType = "celular" | "fijo" | "sin_telefono";

export type PriorityTier = "Alta" | "Media" | "Archivado";

export type RecommendedPackage = "Básico" | "Avanzado" | "Premium";

export type LeadStage =
  | "Nuevo"
  | "Por Contactar"
  | "Contactado"
  | "En Conversación"
  | "Demo Agendada"
  | "Propuesta Enviada"
  | "Ganado"
  | "Descartado";

export type ActivityType =
  | "nota"
  | "whatsapp_enviado"
  | "llamada"
  | "cambio_etapa"
  | "demo_agendada"
  | "creacion";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: string;
  is_active: boolean;
}

export interface Lead {
  id: string;
  place_id: string | null;
  business_name: string;
  brand_group: string | null;
  branch_count: number;
  category: string;
  is_high_flow_niche: boolean;
  city: string;
  department: string | null;
  address: string | null;
  has_website: boolean;
  raw_website_url: string | null;
  google_maps_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  phone_raw: string | null;
  phone_clean: string | null;
  phone_type: PhoneType;
  operational_status: string | null;
  reviews_count: number;
  rating: number | null;
  price_level: number | null;
  score_volume: number;
  score_digital_pain: number;
  score_niche_affinity: number;
  score_total: number;
  priority_tier: PriorityTier;
  recommended_package: RecommendedPackage;
  estimated_deal_value: number;
  ai_hook: string | null;
  stage: LeadStage;
  assigned_to: string | null;
  contacted_by_name: string | null;
  last_contacted_at: string | null;
  next_followup_at: string | null;
  objections: string[];
  source_api: string | null;
  created_at: string;
}

export interface LeadInsert {
  place_id?: string | null;
  business_name: string;
  brand_group?: string | null;
  branch_count?: number;
  category: string;
  is_high_flow_niche?: boolean;
  city: string;
  department?: string | null;
  address?: string | null;
  has_website?: boolean;
  raw_website_url?: string | null;
  google_maps_url?: string | null;
  instagram_url?: string | null;
  facebook_url?: string | null;
  phone_raw?: string | null;
  phone_clean?: string | null;
  phone_type?: PhoneType;
  operational_status?: string | null;
  reviews_count?: number;
  rating?: number | null;
  price_level?: number | null;
  score_volume?: number;
  score_digital_pain?: number;
  score_niche_affinity?: number;
  recommended_package?: RecommendedPackage;
  estimated_deal_value?: number;
  ai_hook?: string | null;
  stage?: LeadStage;
  assigned_to?: string | null;
  contacted_by_name?: string | null;
  last_contacted_at?: string | null;
  next_followup_at?: string | null;
  objections?: string[];
  source_api?: string | null;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  user_id: string | null;
  user_name: string;
  activity_type: ActivityType;
  description: string;
  created_at: string;
}

export interface MessageTemplate {
  id: string;
  title: string;
  category: string;
  target_package: RecommendedPackage | "Todos";
  content: string;
  is_active: boolean;
}

export interface ApiBudgetControl {
  month_year: string;
  monthly_limit_cop: number;
  spent_cop: number;
  leads_captured_count: number;
  last_manual_trigger_at: string | null;
  cooldown_minutes: number;
}

export type SortField = "score_total" | "reviews_count" | "created_at";

export interface LeadFilters {
  search: string;
  city: string;
  priority: "Todos" | "Alta" | "Media";
  packageType: "Todos" | RecommendedPackage;
  phoneType: "Todos" | PhoneType;
  stage: "Todos" | LeadStage;
  sortBy: SortField;
  showArchived: boolean;
}

export const PIPELINE_STAGES: LeadStage[] = [
  "Nuevo",
  "Por Contactar",
  "Contactado",
  "En Conversación",
  "Demo Agendada",
  "Propuesta Enviada",
  "Ganado",
  "Descartado",
];

export const PACKAGE_VALUES: Record<RecommendedPackage, number> = {
  Básico: 1500000,
  Avanzado: 3000000,
  Premium: 5000000,
};

export const COLOMBIAN_CITIES = [
  "Cali",
  "Medellín",
  "Bogotá",
  "Barranquilla",
  "Bucaramanga",
  "Cartagena",
  "Pereira",
];

export const COMMON_OBJECTIONS = [
  "Sin presupuesto ahora",
  "Usa solo Instagram/WhatsApp",
  "Socio debe aprobar",
  "Mala experiencia previa",
  "Pide propuesta por correo",
  "Contactar próximo mes",
];

export type AppointmentStatus =
  | "pendiente"
  | "confirmada"
  | "completada"
  | "cancelada"
  | "pendiente_sync"
  | "programada";

export type AppointmentSource = "web_publica" | "manual";

export interface Appointment {
  id: string;
  created_at: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  business_name: string;
  city: string | null;
  plan_selected: string;
  preferred_date: string;
  preferred_time: string;
  duration_minutes: number;
  notes: string | null;
  internal_notes: string | null;
  source: AppointmentSource;
  /** UTM de la primera visita (utm_source, utm_medium, utm_campaign). */
  utm?: Record<string, string> | null;
  status: AppointmentStatus;
  synced_to_calendar?: boolean;
  calendar_event_id?: string | null;
  synced_at?: string | null;
}

export interface AppointmentInsert {
  client_name: string;
  client_email: string;
  client_phone: string;
  business_name: string;
  city?: string | null;
  plan_selected: string;
  preferred_date: string;
  preferred_time: string;
  duration_minutes?: number;
  notes?: string | null;
  internal_notes?: string | null;
  source?: AppointmentSource;
  utm?: Record<string, string> | null;
  status?: AppointmentStatus;
}

export const VIDEO_JOB_STATUSES = [
  "pending_script",
  "script_ready",
  "code_ready",
  "audio_uploaded",
  "rendering",
  "done",
  "failed",
] as const;

export type VideoJobStatus = (typeof VIDEO_JOB_STATUSES)[number];

export const VIDEO_PUBLISH_CHANNELS = [
  "Instagram Reels",
  "TikTok",
  "YouTube Shorts",
  "Facebook",
  "LinkedIn",
] as const;

export type VideoPublishChannel = (typeof VIDEO_PUBLISH_CHANNELS)[number];

export interface VideoJob {
  id: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  status: VideoJobStatus;
  niche: string;
  publish_channels: string[];
  angle: string;
  format_type: string;
  duration_seconds: number;
  cta: string | null;
  notes: string | null;
  audio_url: string | null;
  output_url: string | null;
  error: string | null;
  /** Columnas de la migración 20261207120100 (opcionales hasta aplicarla). */
  render_started_at?: string | null;
  render_attempts?: number;
  render_claimed_at?: string | null;
}

export interface VideoJobInsert {
  niche: string;
  publish_channels: string[];
  angle: string;
  format_type: string;
  duration_seconds: number;
  cta?: string | null;
  notes?: string | null;
  status?: VideoJobStatus;
}

export interface VideoScript {
  id: string;
  created_at: string;
  job_id: string;
  version: number;
  script_json: Record<string, unknown>;
  voice_text: string;
}

export interface VideoCode {
  id: string;
  created_at: string;
  job_id: string;
  version: number;
  render_stack: string;
  filename: string;
  code: string;
  props_json: Record<string, unknown>;
}

// ───────────── Lotes de video (migración 20261207120000_video_batches) ─────────────

export const VIDEO_BATCH_FORMATS = ["publicidad", "historia", "mixto"] as const;

/** publicidad = formato 1 (explicativo), historia = formato 2 (2.5D de emprendedores), mixto = ambos. */
export type VideoBatchFormat = (typeof VIDEO_BATCH_FORMATS)[number];

export const VIDEO_BATCH_STATES = [
  "pendiente_briefs",
  "briefs_listos",
  "en_produccion",
  "completado",
  "cancelado",
] as const;

export type VideoBatchState = (typeof VIDEO_BATCH_STATES)[number];

export const VIDEO_BRIEF_STATES = [
  "borrador",
  "aprobado",
  "descartado",
  "en_produccion",
  "listo",
  "programado",
  "publicado",
] as const;

export type VideoBriefState = (typeof VIDEO_BRIEF_STATES)[number];

export const VIDEO_BRIEF_NETWORKS = [
  "tiktok",
  "instagram",
  "youtube",
  "facebook",
  "linkedin",
] as const;

export type VideoBriefNetwork = (typeof VIDEO_BRIEF_NETWORKS)[number];

export interface VideoBatch {
  id: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  objetivo: string;
  semana_inicio: string | null;
  cantidad?: number;
  /** Migración 20261209120000_video_batches_formato; si falta, se asume 'publicidad'. */
  formato?: VideoBatchFormat;
  metrica_principal: string | null;
  estrategia: string | null;
  estado: VideoBatchState;
}

export interface VideoBrief {
  id: string;
  created_at: string;
  updated_at: string;
  batch_id: string;
  posicion: number;
  nicho: string;
  angulo: string;
  pilar: number | null;
  formato: string;
  estilo_animacion: "F1" | "F2" | "F3" | "F4" | "F5" | "F6";
  objetivo: string | null;
  titulo: string;
  descripcion: string | null;
  hashtags: string[];
  cta: string | null;
  cta_keyword: string | null;
  red: VideoBriefNetwork;
  scheduled_at: string | null;
  duration_seconds: number;
  notas_retencion: string | null;
  por_que: Record<string, string>;
  estado: VideoBriefState;
  job_id: string | null;
  published_url: string | null;
  metricas: Record<string, unknown>;
}
