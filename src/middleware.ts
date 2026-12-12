import { defineMiddleware } from "astro:middleware"
import { createSupabaseServer, supabaseConfigured } from "@/lib/supabase"

const PUBLIC_ADMIN = new Set(["/admin/login", "/admin/setup"])

export const onRequest = defineMiddleware(async (ctx, next) => {
  if (ctx.isPrerendered) return next()

  ctx.locals.supabase = supabaseConfigured ? createSupabaseServer(ctx) : null
  ctx.locals.user = null
  ctx.locals.isAdmin = false

  const path = ctx.url.pathname.replace(/\/$/, "")
  if (!path.startsWith("/admin")) return next()

  // Not connected to Supabase yet → show the setup guide.
  if (!ctx.locals.supabase) {
    return path === "/admin/setup" ? next() : ctx.redirect("/admin/setup")
  }

  const sb = ctx.locals.supabase
  const { data } = await sb.auth.getUser()
  const user = data.user
  let isAdmin = false
  if (user) {
    const { data: ok } = await sb.rpc("is_admin")
    isAdmin = ok === true
  }
  ctx.locals.user = user
  ctx.locals.isAdmin = isAdmin

  if (PUBLIC_ADMIN.has(path)) {
    if (isAdmin && path === "/admin/login") return ctx.redirect("/admin")
    return next()
  }
  if (!user) return ctx.redirect(`/admin/login?next=${encodeURIComponent(path)}`)
  if (!isAdmin) return ctx.redirect("/admin/login?error=not-admin")

  const res = await next()
  res.headers.set("Cache-Control", "private, no-store")
  res.headers.set("X-Robots-Tag", "noindex")
  return res
})
