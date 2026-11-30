import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const PLACEHOLDER_URL = "https://your-project.supabase.co";
const PLACEHOLDER_KEY = "your-anon-key";

export function getSupabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  if (url === PLACEHOLDER_URL || key === PLACEHOLDER_KEY) return null;
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const env = getSupabaseEnv();
  if (!env) return null;
  if (typeof window === "undefined") {
    return createClient(env.url, env.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  if (!client) {
    client = createBrowserClient(env.url, env.key, {
      isSingleton: true,
      auth: {
        flowType: "pkce",
        // The confirm button exchanges the code. Automatic detection burns links that email scanners prefetch.
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
