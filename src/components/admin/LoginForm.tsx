import * as React from "react"
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabaseBrowser } from "@/lib/supabase"

export default function LoginForm({ next, initialError }: { next: string; initialError?: string }) {
  const [error, setError] = React.useState(initialError ?? "")
  const [loading, setLoading] = React.useState(false)
  const [showPassword, setShowPassword] = React.useState(false)
  const passwordRef = React.useRef<HTMLInputElement>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const sb = supabaseBrowser()
    if (!sb) return setError("Supabase isn't connected yet.")
    const form = new FormData(e.currentTarget)
    setLoading(true)
    setError("")
    const { error } = await sb.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    })
    if (error) {
      setLoading(false)
      return setError(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message)
    }
    // Only same-site paths are allowed as a redirect target.
    window.location.href = next.startsWith("/admin") ? next : "/admin"
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required placeholder="you@example.com" className="h-11 rounded-xl px-3.5" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input ref={passwordRef} id="password" name="password" type={showPassword ? "text" : "password"}
            autoComplete="current-password" required placeholder="••••••••" className="h-11 rounded-xl pr-12 pl-3.5" />
          <button type="button"
            onClick={() => { setShowPassword((v) => !v); passwordRef.current?.focus() }}
            aria-label={showPassword ? "Hide password" : "Show password"} title={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
            {showPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
          </button>
        </div>
      </div>
      {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <Button type="submit" size="pill-lg" disabled={loading} className="mt-1">
        {loading ? <Loader2 className="animate-spin" /> : null}
        Sign in {!loading && <ArrowRight />}
      </Button>
    </form>
  )
}
