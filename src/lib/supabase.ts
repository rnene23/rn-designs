import { createBrowserClient, createServerClient, parseCookieHeader } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { AstroCookies } from "astro"

export const SUPABASE_URL = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined
export const SUPABASE_KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY)

export const BUCKET = "portfolio"

/** Server-side client bound to the request's cookies (Astro pages, middleware). */
export function createSupabaseServer(ctx: { request: Request; cookies: AstroCookies }): SupabaseClient {
  return createServerClient(SUPABASE_URL!, SUPABASE_KEY!, {
    cookies: {
      getAll() {
        return parseCookieHeader(ctx.request.headers.get("Cookie") ?? "").map((c) => ({
          name: c.name,
          value: c.value ?? "",
        }))
      },
      setAll(list) {
        list.forEach(({ name, value, options }) => ctx.cookies.set(name, value, options))
      },
    },
  })
}

let browserClient: SupabaseClient | null = null
/** Browser client (React islands). Shares the auth session via cookies. */
export function supabaseBrowser(): SupabaseClient | null {
  if (!supabaseConfigured) return null
  browserClient ??= createBrowserClient(SUPABASE_URL!, SUPABASE_KEY!)
  return browserClient
}

export function publicImageUrl(path: string | null | undefined): string | undefined {
  if (!path || !SUPABASE_URL) return undefined
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`
}
