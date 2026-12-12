import * as React from "react"
import { toast } from "sonner"
import { Archive, ArchiveRestore, Briefcase, Inbox as InboxIcon, Mail, Sparkles, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { supabaseBrowser } from "@/lib/supabase"
import { timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"

export interface Message {
  id: string
  kind: "project" | "resume"
  name: string
  email: string
  company: string | null
  project_type: string | null
  message: string | null
  status: "new" | "read" | "archived"
  created_at: string
}

type Filter = "inbox" | "project" | "resume" | "archived"

export default function Inbox({ initial }: { initial: Message[] }) {
  const sb = supabaseBrowser()!
  const [items, setItems] = React.useState(initial)
  const [filter, setFilter] = React.useState<Filter>("inbox")
  const [selectedId, setSelectedId] = React.useState<string | null>(null)

  const visible = items.filter((m) =>
    filter === "archived" ? m.status === "archived"
      : m.status !== "archived" && (filter === "inbox" || m.kind === filter))
  const selected = items.find((m) => m.id === selectedId) ?? null

  async function setStatus(m: Message, status: Message["status"]) {
    setItems((cur) => cur.map((x) => (x.id === m.id ? { ...x, status } : x)))
    const { error } = await sb.from("messages").update({ status }).eq("id", m.id)
    if (error) toast.error(error.message)
  }

  async function open(m: Message) {
    setSelectedId(m.id)
    if (m.status === "new") await setStatus(m, "read")
  }

  async function remove(m: Message) {
    if (!window.confirm(`Delete the message from ${m.name} permanently? This can't be undone.`)) return
    const { error } = await sb.from("messages").delete().eq("id", m.id)
    if (error) return toast.error(error.message)
    setItems((cur) => cur.filter((x) => x.id !== m.id))
    setSelectedId(null)
    toast.success("Message deleted.")
  }

  const counts = {
    inbox: items.filter((m) => m.status !== "archived").length,
    project: items.filter((m) => m.status !== "archived" && m.kind === "project").length,
    resume: items.filter((m) => m.status !== "archived" && m.kind === "resume").length,
    archived: items.filter((m) => m.status === "archived").length,
  }
  const tabs: { key: Filter; label: string }[] = [
    { key: "inbox", label: "All" },
    { key: "project", label: "Projects" },
    { key: "resume", label: "Resume requests" },
    { key: "archived", label: "Archived" },
  ]

  const replyHref = (m: Message) => {
    const subject = m.kind === "project" ? `Re: your ${m.project_type ?? "project"} enquiry` : "My resume, Randy Nene"
    return `mailto:${m.email}?subject=${encodeURIComponent(subject)}`
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-1 rounded-full border border-border bg-card p-1 w-fit">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => { setFilter(t.key); setSelectedId(null) }}
            aria-pressed={filter === t.key}
            className="rounded-full px-4 py-1.5 text-sm text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground">
            {t.label} <span className="text-xs opacity-60">{counts[t.key]}</span>
          </button>
        ))}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[380px_1fr]">
        <ul key={filter} className="dissolve-in grid overflow-hidden rounded-3xl border border-border bg-card">
          {visible.length === 0 && (
            <li className="grid place-items-center gap-2 p-12 text-center text-sm text-muted-foreground">
              <InboxIcon className="size-6" /> Nothing here.
            </li>
          )}
          {visible.map((m) => (
            <li key={m.id} className="border-b border-border last:border-0">
              <button onClick={() => open(m)}
                className={cn("flex w-full items-start gap-3 p-4 text-left hover:bg-muted/50", selectedId === m.id && "bg-muted")}>
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-highlight">
                  {m.kind === "project" ? <Sparkles className="size-4" /> : <Briefcase className="size-4" />}
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="flex items-center gap-2">
                    <span className={cn("truncate text-sm", m.status === "new" ? "font-semibold" : "font-medium")}>{m.name}</span>
                    {m.status === "new" && <span className="size-2 shrink-0 rounded-full bg-brand-400" />}
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">{timeAgo(m.created_at)}</span>
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {m.kind === "project" ? m.project_type ?? "Project enquiry" : `Resume request${m.company ? ` · ${m.company}` : ""}`}
                  </span>
                  {m.message && <span className="line-clamp-1 text-xs text-muted-foreground">{m.message}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="rounded-3xl border border-border bg-card p-6 lg:sticky lg:top-8">
          {!selected ? (
            <p className="dissolve-in grid place-items-center gap-2 py-16 text-center text-sm text-muted-foreground">
              <Mail className="size-6" /> Select a message to read it.
            </p>
          ) : (
            <article key={selected.id} className="dissolve-in grid gap-5">
              <div className="flex flex-wrap items-start gap-3">
                <div className="grid flex-1 gap-1">
                  <p className="text-xs font-semibold tracking-[0.16em] text-highlight uppercase">
                    {selected.kind === "project" ? "Project enquiry" : "Resume request"}
                  </p>
                  <h2 className="text-2xl font-semibold">{selected.name}</h2>
                  <a href={`mailto:${selected.email}`} className="text-sm text-muted-foreground hover:text-foreground">{selected.email}</a>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(selected.created_at).toLocaleString()}</span>
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                {selected.project_type && <div className="rounded-2xl bg-muted/60 p-3"><dt className="text-xs text-muted-foreground">Project type</dt><dd className="text-sm font-medium">{selected.project_type}</dd></div>}
                {selected.company && <div className="rounded-2xl bg-muted/60 p-3"><dt className="text-xs text-muted-foreground">Company</dt><dd className="text-sm font-medium">{selected.company}</dd></div>}
              </dl>
              {selected.message && <p className="whitespace-pre-wrap rounded-2xl border border-border p-4 text-sm leading-relaxed">{selected.message}</p>}
              <div className="flex flex-wrap gap-2">
                <Button size="pill" asChild><a href={replyHref(selected)}><Mail /> Reply by email</a></Button>
                {selected.status === "archived"
                  ? <Button size="pill" variant="outline" onClick={() => setStatus(selected, "read")}><ArchiveRestore /> Move to inbox</Button>
                  : <Button size="pill" variant="outline" onClick={() => { setStatus(selected, "archived"); setSelectedId(null) }}><Archive /> Archive</Button>}
                {selected.status === "read" && <Button size="pill" variant="ghost" onClick={() => setStatus(selected, "new")}>Mark unread</Button>}
                <Button size="pill" variant="ghost" className="ml-auto text-muted-foreground hover:text-destructive" onClick={() => remove(selected)}><Trash2 /> Delete</Button>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  )
}
