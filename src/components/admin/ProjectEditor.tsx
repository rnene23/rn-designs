import * as React from "react"
import { toast } from "sonner"
import { ArrowLeft, ExternalLink, Eye, Loader2, Plus, Trash2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import ImageManager, { type ImageRow } from "./ImageManager"
import { BUCKET, supabaseBrowser } from "@/lib/supabase"
import { slugify } from "@/lib/format"
import { categories } from "@/data/projects"
import type { ProjectRow } from "@/lib/content"

type Editable = Omit<ProjectRow, "id" | "created_at" | "updated_at" | "project_images">

const EMPTY: Editable = {
  slug: "",
  title: "",
  tagline: "",
  summary: "",
  category: "UX/UI",
  type: "",
  year: String(new Date().getFullYear()),
  role: [],
  timeline: "",
  tools: [],
  built_by_me: false,
  featured: false,
  status: "draft",
  mockup: "phone",
  cover_path: null,
  overview: "",
  problem: "",
  solution: "",
  process: [],
  results: [],
  sort_order: 0,
}

interface Props {
  project: ProjectRow | null
  images: ImageRow[]
}

const field = "h-11 rounded-xl px-3.5"
const area = "rounded-xl px-3.5 py-3"

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5 rounded-3xl border border-border bg-card p-6">
      <div className="grid gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export default function ProjectEditor({ project, images }: Props) {
  const sb = supabaseBrowser()!
  const isNew = !project
  const [data, setData] = React.useState<Editable>(() => {
    if (!project) return EMPTY
    const { id, created_at, updated_at, project_images, ...rest } = project
    return rest
  })
  const [slugTouched, setSlugTouched] = React.useState(!isNew)
  const [saving, setSaving] = React.useState<null | "draft" | "published">(null)
  const [dirty, setDirty] = React.useState(false)

  const set = <K extends keyof Editable>(key: K, value: Editable[K]) => {
    setData((d) => ({ ...d, [key]: value }))
    setDirty(true)
  }

  React.useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault()
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  const listToText = (l: string[]) => l.join(", ")
  const textToList = (t: string) => t.split(",").map((s) => s.trim()).filter(Boolean)

  async function save(status: "draft" | "published") {
    const payload = { ...data, status, slug: data.slug || slugify(data.title) }
    if (!payload.title.trim()) return toast.error("Give the project a title first.")
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(payload.slug)) return toast.error("The URL slug can only use lowercase letters, numbers and dashes.")
    if (status === "published" && !payload.summary.trim()) return toast.error("Add a short summary before publishing.")

    setSaving(status)
    const res = isNew
      ? await sb.from("projects").insert(payload).select("id").single()
      : await sb.from("projects").update(payload).eq("id", project!.id).select("id").single()
    setSaving(null)

    if (res.error) {
      const msg = res.error.code === "23505" ? `Another project already uses the URL “${payload.slug}”.` : res.error.message
      return toast.error(msg)
    }
    setDirty(false)
    setData(payload)
    if (isNew) {
      window.location.href = `/admin/projects/${res.data.id}?created=1`
      return
    }
    toast.success(status === "published" ? "Published. It will be live on your site within a minute." : "Saved as draft.")
  }

  async function remove() {
    if (!project) return
    // Remove every file in the project's folder (including images added this session).
    const folder = `projects/${project.id}`
    const { data: files } = await sb.storage.from(BUCKET).list(folder, { limit: 1000 })
    const paths = (files ?? []).map((f) => `${folder}/${f.name}`)
    if (paths.length) await sb.storage.from(BUCKET).remove(paths)
    const { error } = await sb.from("projects").delete().eq("id", project.id)
    if (error) return toast.error(error.message)
    window.location.href = "/admin/projects?deleted=1"
  }

  React.useEffect(() => {
    if (new URLSearchParams(location.search).get("created")) {
      toast.success("Project created. Now add some images.")
      history.replaceState(null, "", location.pathname)
    }
  }, [])

  const published = data.status === "published"

  return (
    <div className="grid gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <a href="/admin/projects" className="grid size-10 place-items-center rounded-full border border-border hover:bg-muted" aria-label="Back to projects">
          <ArrowLeft className="size-4" />
        </a>
        <div className="grid min-w-0 flex-1">
          <h1 className="truncate text-2xl font-semibold">{data.title || "Untitled project"}</h1>
          <p className="text-sm text-muted-foreground">
            {isNew ? "New project" : published ? "Published" : "Draft"}
            {dirty && " · Unsaved changes"}
          </p>
        </div>
        {!isNew && published && (
          <Button variant="ghost" size="pill" asChild>
            <a href={`/work/${data.slug}`} target="_blank" rel="noopener"><ExternalLink /> View live</a>
          </Button>
        )}
        <Button variant="outline" size="pill" onClick={() => save("draft")} disabled={!!saving}>
          {saving === "draft" && <Loader2 className="animate-spin" />}
          {published ? "Unpublish" : "Save draft"}
        </Button>
        <Button size="pill" onClick={() => save("published")} disabled={!!saving}>
          {saving === "published" ? <Loader2 className="animate-spin" /> : <Eye />}
          {published ? "Save & update" : "Publish"}
        </Button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-6">
          <Section title="Basics" hint="What visitors see on project cards.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Title" htmlFor="title">
                <Input id="title" className={field} value={data.title} placeholder="e.g. Finora"
                  onChange={(e) => {
                    set("title", e.target.value)
                    if (!slugTouched) set("slug", slugify(e.target.value))
                  }} />
              </Field>
              <Field label="URL slug" htmlFor="slug" hint={`/work/${data.slug || "your-project"}`}>
                <Input id="slug" className={field} value={data.slug}
                  onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)) }} />
              </Field>
            </div>
            <Field label="Tagline" htmlFor="tagline" hint="One line shown under the title on the case study.">
              <Input id="tagline" className={field} value={data.tagline} placeholder="A modern finance app for smarter money management."
                onChange={(e) => set("tagline", e.target.value)} />
            </Field>
            <Field label="Card summary" htmlFor="summary" hint="1–2 sentences for project cards.">
              <Textarea id="summary" className={area} rows={2} value={data.summary}
                onChange={(e) => set("summary", e.target.value)} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Category" htmlFor="category">
                <Select value={data.category} onValueChange={(v) => set("category", v as Editable["category"])}>
                  <SelectTrigger id="category" className={`w-full ${field} data-[size=default]:h-11`}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Type label" htmlFor="type">
                <Input id="type" className={field} value={data.type} placeholder="Mobile App · UX/UI" onChange={(e) => set("type", e.target.value)} />
              </Field>
              <Field label="Year" htmlFor="year">
                <Input id="year" className={field} value={data.year} onChange={(e) => set("year", e.target.value)} />
              </Field>
            </div>
          </Section>

          <Section title="Images" hint="Drag to reorder. The cover shows on cards; all images show in the case study gallery.">
            {isNew ? (
              <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                Save the project once (as a draft is fine) to start uploading images.
              </p>
            ) : (
              <ImageManager
                projectId={project!.id}
                initial={images}
                coverPath={data.cover_path}
                onCoverChange={(p) => setData((d) => ({ ...d, cover_path: p }))}
              />
            )}
          </Section>

          <Section title="Case study" hint="Leave a section empty to hide it on the site.">
            <Field label="Overview" htmlFor="overview">
              <Textarea id="overview" className={area} rows={4} value={data.overview} onChange={(e) => set("overview", e.target.value)} />
            </Field>
            <Field label="The problem" htmlFor="problem">
              <Textarea id="problem" className={area} rows={3} value={data.problem} onChange={(e) => set("problem", e.target.value)} />
            </Field>

            <div className="grid gap-3">
              <Label>Process steps</Label>
              {data.process.map((step, i) => (
                <div key={i} className="grid gap-2 rounded-2xl border border-border p-3 sm:grid-cols-[180px_1fr_auto]">
                  <Input className={field} value={step.title} placeholder="Step title"
                    onChange={(e) => set("process", data.process.map((s, j) => j === i ? { ...s, title: e.target.value } : s))} />
                  <Input className={field} value={step.body} placeholder="What you did"
                    onChange={(e) => set("process", data.process.map((s, j) => j === i ? { ...s, body: e.target.value } : s))} />
                  <Button variant="ghost" size="icon-lg" aria-label="Remove step"
                    onClick={() => set("process", data.process.filter((_, j) => j !== i))}><X /></Button>
                </div>
              ))}
              <Button variant="outline" size="pill" className="justify-self-start"
                onClick={() => set("process", [...data.process, { title: "", body: "" }])}><Plus /> Add step</Button>
            </div>

            <Field label="Solution" htmlFor="solution">
              <Textarea id="solution" className={area} rows={3} value={data.solution} onChange={(e) => set("solution", e.target.value)} />
            </Field>

            <div className="grid gap-3">
              <Label>Results</Label>
              {data.results.map((r, i) => (
                <div key={i} className="grid gap-2 rounded-2xl border border-border p-3 sm:grid-cols-[140px_1fr_auto]">
                  <Input className={field} value={r.value} placeholder="+32%"
                    onChange={(e) => set("results", data.results.map((x, j) => j === i ? { ...x, value: e.target.value } : x))} />
                  <Input className={field} value={r.label} placeholder="task success in testing"
                    onChange={(e) => set("results", data.results.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
                  <Button variant="ghost" size="icon-lg" aria-label="Remove result"
                    onClick={() => set("results", data.results.filter((_, j) => j !== i))}><X /></Button>
                </div>
              ))}
              <Button variant="outline" size="pill" className="justify-self-start"
                onClick={() => set("results", [...data.results, { value: "", label: "" }])}><Plus /> Add result</Button>
            </div>
          </Section>
        </div>

        {/* Sidebar */}
        <div className="grid gap-6 lg:sticky lg:top-8">
          <Section title="Display">
            <label className="flex items-center justify-between gap-4">
              <span className="grid"><span className="text-sm font-medium">Featured on Home</span><span className="text-xs text-muted-foreground">Shows in “Selected projects”</span></span>
              <Switch checked={data.featured} onCheckedChange={(v) => set("featured", v)} />
            </label>
            <label className="flex items-center justify-between gap-4">
              <span className="grid"><span className="text-sm font-medium">Designed & built by me</span><span className="text-xs text-muted-foreground">Adds the front-end badge</span></span>
              <Switch checked={data.built_by_me} onCheckedChange={(v) => set("built_by_me", v)} />
            </label>
            <Field label="Display order" htmlFor="order" hint="Lower numbers show first.">
              <Input id="order" type="number" className={field} value={data.sort_order}
                onChange={(e) => set("sort_order", Number(e.target.value) || 0)} />
            </Field>
          </Section>

          <Section title="Details">
            <Field label="Role" htmlFor="role" hint="Comma-separated">
              <Input id="role" className={field} defaultValue={listToText(data.role)} placeholder="UX Research, UI Design"
                onChange={(e) => set("role", textToList(e.target.value))} />
            </Field>
            <Field label="Timeline" htmlFor="timeline">
              <Input id="timeline" className={field} value={data.timeline} placeholder="8 weeks" onChange={(e) => set("timeline", e.target.value)} />
            </Field>
            <Field label="Tools" htmlFor="tools" hint="Comma-separated">
              <Input id="tools" className={field} defaultValue={listToText(data.tools)} placeholder="Figma, Illustrator"
                onChange={(e) => set("tools", textToList(e.target.value))} />
            </Field>
          </Section>

          {!isNew && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="pill" className="justify-self-start"><Trash2 /> Delete project</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete “{data.title}”?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently deletes the project and all of its uploaded images. This can't be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={remove} className="bg-destructive text-white hover:bg-destructive/90">Delete forever</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </div>
  )
}
