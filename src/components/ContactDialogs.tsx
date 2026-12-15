import * as React from "react"
import { ArrowRight, Check, FileText, Mail, Copy, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { supabaseBrowser } from "@/lib/supabase"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Which = "project" | "resume" | null

interface Props {
  email: string
  projectTypes: string[]
}

/**
 * "Start a project" and "Request my resume" pop-ups.
 * Open them from anywhere with an element carrying data-open="project" | "resume".
 *
 * Submissions are saved to the Supabase `messages` table (admin inbox). If
 * Supabase isn't connected, the visitor's email app opens instead.
 */
export default function ContactDialogs({ email, projectTypes }: Props) {
  const [open, setOpen] = React.useState<Which>(null)
  const [sent, setSent] = React.useState<Which>(null)
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement)?.closest<HTMLElement>("[data-open]")
      const which = el?.dataset.open
      if (which === "project" || which === "resume") {
        e.preventDefault()
        setSent(null)
        setError("")
        setOpen(which)
      }
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])

  const [sending, setSending] = React.useState(false)
  const [error, setError] = React.useState("")

  const submit = (which: Which) => async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    // Honeypot: bots fill hidden fields. Never claim success here: if a browser
    // or password manager filled it, a real visitor must know it wasn't sent.
    if (f.get("hp_check")) {
      return setError(email ? `Your message couldn't be sent. Please email me directly at ${email}.` : "Your message couldn't be sent. Please try again.")
    }
    const str = (k: string) => (String(f.get(k) ?? "").trim() || null)
    const row = {
      kind: which,
      name: str("name"),
      email: str("email"),
      company: str("company"),
      project_type: str("type"),
      message: str("message"),
    }
    const sb = supabaseBrowser()
    if (!sb) {
      // Not connected yet: fall back to the visitor's email app.
      if (!email) return setError("Messages can't be sent right now. Please try again later.")
      const body = [row.name, row.company, row.project_type, row.message].filter(Boolean).join("\n\n")
      const subject = which === "project" ? "New project enquiry" : "Resume request"
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      return setSent(which)
    }
    setSending(true)
    setError("")
    const { error } = await sb.from("messages").insert(row)
    setSending(false)
    if (error) return setError(email ? `Something went wrong. Please email me directly at ${email}.` : "Something went wrong. Please try again in a moment.")
    setSent(which)
  }

  const Honeypot = () => (
    <input type="text" name="hp_check" tabIndex={-1} autoComplete="off" aria-hidden="true"
      data-1p-ignore data-bwignore data-lpignore="true" data-form-type="other"
      className="absolute -left-[9999px] size-px opacity-0" />
  )
  const ErrorLine = () => error ? <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p> : null

  const resumeSubject = "Resume request"
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  const Eyebrow = ({ children }: { children: React.ReactNode }) => (
    <p className="eyebrow">
      {children}
    </p>
  )

  const Success = ({ title, body }: { title: string; body: string }) => (
    <div className="flex flex-col items-center gap-4 py-8 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-6" />
      </span>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="max-w-xs text-sm text-muted-foreground">{body}</p>
      <Button size="pill" variant="outline" onClick={() => setOpen(null)}>
        Close
      </Button>
    </div>
  )

  const fieldClass = "h-11 rounded-xl bg-background/60 px-3.5"

  return (
    <>
      {/* Start a project */}
      <Dialog open={open === "project"} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="gap-6 rounded-3xl border border-border bg-card p-7 sm:max-w-lg">
          {sent === "project" ? (
            <Success
              title="Thanks, message received!"
              body="I'll read your project details and reply by email."
            />
          ) : (
            <>
              <DialogHeader className="gap-2 text-left">
                <Eyebrow>Let's work together</Eyebrow>
                <DialogTitle className="font-heading text-3xl font-semibold">
                  Start a <span className="text-highlight">project</span>
                </DialogTitle>
                <DialogDescription>
                  Have a project in mind? Share a few details and I'll get back to you as soon as possible.
                </DialogDescription>
              </DialogHeader>
              <form className="relative grid gap-4" onSubmit={submit("project")}>
                <Honeypot />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="p-name">Your name</Label>
                    <Input id="p-name" name="name" required placeholder="Jane Doe" className={fieldClass} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="p-email">Your email</Label>
                    <Input id="p-email" name="email" type="email" required placeholder="jane@company.com" className={fieldClass} />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="p-type">Project type</Label>
                  <Select name="type" required>
                    <SelectTrigger id="p-type" className={`w-full ${fieldClass} data-[size=default]:h-11`}>
                      <SelectValue placeholder="Select a project type" />
                    </SelectTrigger>
                    <SelectContent>
                      {projectTypes.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="p-msg">Tell me about your project</Label>
                  <Textarea id="p-msg" name="message" required rows={4} placeholder="Goals, timeline, budget range…" className="min-h-28 rounded-xl bg-background/60 px-3.5 py-3" />
                </div>
                <ErrorLine />
                <div className="flex flex-col-reverse items-start justify-between gap-3 pt-1 sm:flex-row sm:items-center">
                  <p className="text-xs text-muted-foreground">I'll reply to the email you enter above.</p>
                  <Button type="submit" size="pill" disabled={sending}>
                    {sending ? <Loader2 className="animate-spin" /> : null}
                    Send message {!sending && <ArrowRight />}
                  </Button>
                </div>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Request my resume */}
      <Dialog open={open === "resume"} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="gap-6 rounded-3xl border border-border bg-card p-7 sm:max-w-lg">
          {sent === "resume" ? (
            <Success
              title="Request sent!"
              body="Thanks for your interest. I'll email my latest resume to you shortly."
            />
          ) : (
            <>
              <DialogHeader className="gap-2 text-left">
                <Eyebrow>Interested in working together?</Eyebrow>
                <DialogTitle className="font-heading text-3xl font-semibold">
                  Request my <span className="text-highlight">resume</span>
                </DialogTitle>
                <DialogDescription>
                  I'm open to full-time roles and new opportunities. Leave your details and I'll send my latest resume.
                </DialogDescription>
              </DialogHeader>
              <form className="relative grid gap-4" onSubmit={submit("resume")}>
                <Honeypot />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="r-name">Your name</Label>
                    <Input id="r-name" name="name" required placeholder="Alex Morgan" className={fieldClass} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="r-company">Company</Label>
                    <Input id="r-company" name="company" placeholder="Company name" className={fieldClass} />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="r-email">Work email</Label>
                  <Input id="r-email" name="email" type="email" required placeholder="alex@company.com" className={fieldClass} />
                </div>
                <ErrorLine />
                <Button type="submit" size="pill" className="justify-self-start" disabled={sending}>
                  {sending ? <Loader2 className="animate-spin" /> : null}
                  Send request {!sending && <ArrowRight />}
                </Button>
              </form>

              {email && <div className="grid gap-3 rounded-2xl border border-border bg-background/50 p-4">
                <p className="text-xs font-medium text-muted-foreground">Prefer email?</p>
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-highlight">
                    <Mail className="size-5" />
                  </span>
                  <a
                    href={`mailto:${email}?subject=${encodeURIComponent(resumeSubject)}`}
                    className="font-medium hover:text-highlight"
                  >
                    {email}
                  </a>
                  <Button variant="ghost" size="icon-sm" className="ml-auto" onClick={copyEmail} aria-label="Copy email">
                    {copied ? <Check /> : <Copy />}
                  </Button>
                </div>
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="size-3.5" /> Suggested subject: “{resumeSubject}”
                </p>
              </div>}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
