import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase";

type PendingCookie = { name: string; value: string; options: CookieOptions };

/** A server client that records auth cookies so a route can attach them to its response. */
export function createAuthServerClient(request: NextRequest) {
  const env = getSupabaseEnv();
  const pending: PendingCookie[] = [];
  if (!env) return { supabase: null, apply: (response: NextResponse) => response };
  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          pending.push({ name, value, options });
        });
      },
    },
  });
  return {
    supabase,
    apply(response: NextResponse) {
      for (const cookie of pending) response.cookies.set(cookie.name, cookie.value, cookie.options);
      return response;
    },
  };
}
