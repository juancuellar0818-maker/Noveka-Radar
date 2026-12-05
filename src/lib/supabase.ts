import { createClient, SupabaseClient } from "@supabase/supabase-js";

const ENV_SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://xfuockekqduaxnqqfmlc.supabase.co";

const ENV_SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_OuuAzM1GhHDkBxLJ-1lnZA_Zfe0g90l";

const STORAGE_KEY_OVERRIDE = "noveka_supabase_anon_key_override";

export function isPlaceholderKey(key: string | null | undefined): boolean {
  if (!key) return true;
  const trimmed = key.trim();
  return (
    trimmed === "" ||
    trimmed === "[TU_SUPABASE_ANON_KEY]" ||
    trimmed.includes("TU_SUPABASE_ANON_KEY")
  );
}

export function getEffectiveAnonKey(): string {
  if (!isPlaceholderKey(ENV_SUPABASE_ANON_KEY)) {
    return ENV_SUPABASE_ANON_KEY.trim();
  }
  if (typeof window !== "undefined") {
    const saved = window.localStorage.getItem(STORAGE_KEY_OVERRIDE);
    if (saved && !isPlaceholderKey(saved)) {
      return saved.trim();
    }
  }
  return "";
}

export function saveRuntimeAnonKey(key: string): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY_OVERRIDE, key.trim());
  }
}

export function clearRuntimeAnonKey(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY_OVERRIDE);
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(ENV_SUPABASE_URL && getEffectiveAnonKey());
}

let cachedClient: SupabaseClient | null = null;
let cachedKeyUsed: string | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const effectiveKey = getEffectiveAnonKey();
  if (!effectiveKey) {
    return null;
  }

  if (cachedClient && cachedKeyUsed === effectiveKey) {
    return cachedClient;
  }

  cachedKeyUsed = effectiveKey;
  cachedClient = createClient(ENV_SUPABASE_URL, effectiveKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 15,
      },
    },
  });

  return cachedClient;
}

export const N8N_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL &&
  !process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL.includes("TU_N8N_PRODUCTION_WEBHOOK_URL")
    ? process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL
    : "https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-radar-trigger";

export const N8N_VIDEO_SCRIPT_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_N8N_VIDEO_SCRIPT_WEBHOOK_URL &&
  process.env.NEXT_PUBLIC_N8N_VIDEO_SCRIPT_WEBHOOK_URL.trim() !== ""
    ? process.env.NEXT_PUBLIC_N8N_VIDEO_SCRIPT_WEBHOOK_URL.trim()
    : "https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-video-script";

export const N8N_VIDEO_CODE_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_N8N_VIDEO_CODE_WEBHOOK_URL &&
  process.env.NEXT_PUBLIC_N8N_VIDEO_CODE_WEBHOOK_URL.trim() !== ""
    ? process.env.NEXT_PUBLIC_N8N_VIDEO_CODE_WEBHOOK_URL.trim()
    : "https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-video-code";

export const CALENDAR_OWNER_EMAIL = (
  process.env.NEXT_PUBLIC_CALENDAR_OWNER_EMAIL || "juancuellar0818@gmail.com"
)
  .trim()
  .toLowerCase();

export function isCalendarOwner(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === CALENDAR_OWNER_EMAIL;
}
