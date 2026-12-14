import * as React from "react"
import { toast } from "sonner"
import { GripVertical, ImagePlus, Loader2, Plus, RotateCcw, Trash2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { BUCKET, publicImageUrl, supabaseBrowser } from "@/lib/supabase"
import { DEFAULT_HERO_PHOTO, type ProfileRow, type Role, type Social } from "@/lib/profile"
import { cn } from "@/lib/utils"

type PhotoKey = "hero_photo_path" | "about_photo_path"
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"]
const field = "h-11 rounded-xl"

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

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/**
 * Makes a plain white / light background transparent: flood-fills light pixels
 * from the image edges, then softens the outline. Busy backgrounds are left
 * alone (upload a cut-out PNG for those). Also scales the image to ≤1600px.
 */
async function prepareImage(file: File, removeBackground: boolean): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const W = Math.round(bitmap.width * scale), H = Math.round(bitmap.height * scale)
  const canvas = document.createElement("canvas")
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(bitmap, 0, 0, W, H)

  if (removeBackground) {
    const img = ctx.getImageData(0, 0, W, H)
    const d = img.data
    const light = (p: number) => Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2])
    const bg = new Uint8Array(W * H)
    const stack: number[] = []
    const push = (p: number) => { if (!bg[p] && d[p * 4 + 3] > 0 && light(p) > 225) { bg[p] = 1; stack.push(p) } }
    for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x) }
    for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1) }
    while (stack.length) {
      const p = stack.pop()!, x = p % W
      if (x > 0) push(p - 1)
      if (x < W - 1) push(p + 1)
      if (p >= W) push(p - W)
      if (p < W * (H - 1)) push(p + W)
    }
    for (let p = 0; p < W * H; p++) {
      if (bg[p]) { d[p * 4 + 3] = 0; continue }
      const x = p % W
      const edge = (x > 0 && bg[p - 1]) || (x < W - 1 && bg[p + 1]) || (p >= W && bg[p - W]) || (p < W * (H - 1) && bg[p + W])
      if (edge) d[p * 4 + 3] = Math.max(0, Math.min(255, (255 - light(p)) * 3))
    }
    ctx.putImageData(img, 0, 0)
  }

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.9))
  if (blob?.type === "image/webp") return blob
  return (await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png")))!
}

function PhotoField({
  label, hint, path, fallback, fallbackLabel, onChange,
}: {
  label: string
  hint: string
  path: string | null
  fallback?: string
  fallbackLabel: string
  onChange: (path: string | null) => Promise<void>
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [removeBg, setRemoveBg] = React.useState(true)
  const [busy, setBusy] = React.useState(false)
  const src = publicImageUrl(path) ?? fallback
  const id = React.useId()

  async function upload(file: File) {
    if (!TYPES.includes(file.type)) return toast.error("Use a JPG, PNG, WebP or AVIF image.")
    if (file.size > 10 * 1024 * 1024) return toast.error("That image is over 10 MB.")
    const sb = supabaseBrowser()
    if (!sb) return
    setBusy(true)
    try {
      const blob = await prepareImage(file, removeBg)
      const ext = blob.type === "image/webp" ? "webp" : "png"
      const newPath = `site/${label.toLowerCase().startsWith("home") ? "hero" : "about"}-${Date.now()}.${ext}`
      const { error } = await sb.storage.from(BUCKET).upload(newPath, blob, { contentType: blob.type })
      if (error) throw error
      await onChange(newPath)
    } catch (e) {
      toast.error(`Upload failed: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid content-start gap-3">
      <div className="relative grid aspect-square place-items-end justify-center overflow-hidden rounded-2xl border border-border bg-[#0d0f0c] bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--color-brand-400)_22%,transparent),transparent_65%)]">
        {src
          ? <img key={src} src={src} alt="" className="dissolve-in h-[92%] w-auto max-w-full object-contain object-bottom" />
          : <span className="self-center text-sm text-muted-foreground">{fallbackLabel}</span>}
        {busy && <span className="absolute inset-0 grid place-items-center bg-black/50"><Loader2 className="size-6 animate-spin text-white" /></span>}
      </div>
      <div className="grid gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" className="rounded-full" disabled={busy} onClick={() => inputRef.current?.click()}>
          <ImagePlus /> Upload photo
        </Button>
        {path && (
          <Button size="sm" variant="outline" className="rounded-full" disabled={busy} onClick={() => onChange(null)}>
            {fallback ? <><RotateCcw /> Use default photo</> : <><Trash2 /> Remove</>}
          </Button>
        )}
      </div>
      <label htmlFor={id} className="flex items-center gap-2 text-xs text-muted-foreground">
        <input id={id} type="checkbox" checked={removeBg} onChange={(e) => setRemoveBg(e.target.checked)} className="accent-primary" />
        Remove plain white/light background automatically
      </label>
      <input ref={inputRef} type="file" accept={TYPES.join(",")} hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = "" }} />
    </div>
  )
}

export default function ProfileEditor({ initial, tableMissing }: { initial: ProfileRow; tableMissing: boolean }) {
  const [data, setData] = React.useState<ProfileRow>(initial)
  const [saved, setSaved] = React.useState<ProfileRow>(initial)
  const [saving, setSaving] = React.useState(false)
  const dragFrom = React.useRef<number | null>(null)
  const dirty = JSON.stringify(data) !== JSON.stringify(saved)
  const set = <K extends keyof ProfileRow>(k: K, v: ProfileRow[K]) => setData((d) => ({ ...d, [k]: v }))

  React.useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault() }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  async function save() {
    const sb = supabaseBrowser()
    if (!sb) return
    setSaving(true)
    const clean: ProfileRow = {
      ...data,
      socials: data.socials.map((s) => ({ label: s.label.trim(), href: s.href.trim() })).filter((s) => s.label || s.href),
      experience: data.experience.map((e) => {
        const summary = e.summary?.trim()
        return {
          role: e.role.trim(),
          place: e.place.trim(),
          years: e.years.trim(),
          ...(summary ? { summary } : {}),
        }
      }).filter((e) => e.role || e.place || e.years),
    }
    const experienceOnly = JSON.stringify({ ...data, experience: saved.experience }) === JSON.stringify(saved)
    const { error } = experienceOnly
      ? await sb.from("profile").update({ experience: clean.experience }).eq("id", 1).select("id").single()
      : await sb.from("profile").upsert({ id: 1, ...clean })
    setSaving(false)
    if (error) return toast.error(`Couldn't save: ${error.message}`)
    setData(clean); setSaved(clean)
    toast.success("Profile saved. Your site is updated.")
  }

  /** Photos save straight away; the old file is deleted from storage. */
  async function setPhoto(key: PhotoKey, path: string | null) {
    const sb = supabaseBrowser()
    if (!sb) return
    const old = saved[key]
    const { error } = await sb.from("profile").upsert({ id: 1, ...saved, [key]: path })
    if (error) { toast.error(`Couldn't save the photo: ${error.message}`); return }
    if (old && old !== path) await sb.storage.from(BUCKET).remove([old])
    setSaved((s) => ({ ...s, [key]: path }))
    setData((d) => ({ ...d, [key]: path }))
    toast.success(path ? "Photo updated on your site." : "Photo removed.")
  }

  const setSocial = (i: number, patch: Partial<Social>) =>
    set("socials", data.socials.map((s, idx) => (idx === i ? { ...s, ...patch } : s)))
  const setRole = (i: number, patch: Partial<Role>) =>
    set("experience", data.experience.map((r, idx) => (idx === i ? { ...r, ...patch } : r)))
  function moveRole(from: number, to: number) {
    if (from === to || to < 0 || to >= data.experience.length) return
    const next = [...data.experience]
    const [m] = next.splice(from, 1)
    next.splice(to, 0, m)
    set("experience", next)
  }

  if (tableMissing) {
    return (
      <div className="grid gap-3 rounded-3xl border border-border bg-card p-6">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-muted-foreground">
          One more setup step: open Supabase → SQL Editor, paste the contents of <code className="rounded bg-muted px-1.5 py-0.5">supabase/profile.sql</code>, and click Run. Then reload this page.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      <div className="sticky top-0 z-20 -mx-5 flex flex-wrap items-end justify-between gap-4 bg-background/90 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="grid gap-1">
          <h1 className="text-3xl font-semibold">Profile</h1>
          <p className="text-muted-foreground">Your photos and personal details shown across the site.</p>
        </div>
        <div className="flex items-center gap-3">
          {dirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
          <Button size="pill" disabled={!dirty || saving} onClick={save}>
            {saving && <Loader2 className="animate-spin" />} Save changes
          </Button>
        </div>
      </div>

      <Section title="Photos" hint="Upload a photo with a plain background, or a cut-out PNG. Photos save as soon as they upload.">
        <div className="grid gap-6 sm:grid-cols-2">
          <PhotoField label="Home hero photo" hint="Shown large on your Home page."
            path={data.hero_photo_path} fallback={DEFAULT_HERO_PHOTO} fallbackLabel=""
            onChange={(p) => setPhoto("hero_photo_path", p)} />
          <PhotoField label="About page photo" hint={'Shown on About and the Home "About me" teaser.'}
            path={data.about_photo_path} fallbackLabel="No photo yet, showing your logo"
            onChange={(p) => setPhoto("about_photo_path", p)} />
        </div>
      </Section>

      <Section title="Basic info" hint="Your name, role and how people reach you.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" htmlFor="owner">
            <Input id="owner" className={field} value={data.owner} onChange={(e) => set("owner", e.target.value)} />
          </Field>
          <Field label="Role / title" htmlFor="role">
            <Input id="role" className={field} value={data.role} onChange={(e) => set("role", e.target.value)} />
          </Field>
          <Field label="Contact email" htmlFor="email" hint="Shown in the footer and Contact page. Leave empty to hide.">
            <Input id="email" type="email" className={field} value={data.email} placeholder="you@example.com" onChange={(e) => set("email", e.target.value)} />
          </Field>
          <Field label="Location" htmlFor="location" hint="Leave empty to hide.">
            <Input id="location" className={field} value={data.location} placeholder="e.g. Manila, Philippines · Remote" onChange={(e) => set("location", e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-muted/50 p-4">
          <Switch id="available" checked={data.available} onCheckedChange={(v) => set("available", v)} />
          <div className="grid min-w-60 flex-1 gap-2">
            <Label htmlFor="available">Available for work</Label>
            <Input aria-label="Availability message" className={cn(field, !data.available && "opacity-50")} disabled={!data.available}
              value={data.availability} onChange={(e) => set("availability", e.target.value)} />
          </div>
        </div>
      </Section>

      <Section title="About me" hint="The intro on your About page. Leave a blank line between paragraphs.">
        <Field label="Bio" htmlFor="bio">
          <Textarea id="bio" rows={7} className="rounded-xl p-4" value={data.bio} onChange={(e) => set("bio", e.target.value)} />
        </Field>
      </Section>

      <Section title="Social links" hint="Shown in the footer and Contact page. Links left empty are hidden.">
        <div className="grid gap-2">
          {data.socials.map((s, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] gap-2">
              <Input aria-label="Link name" className={field} value={s.label} placeholder="Name" onChange={(e) => setSocial(i, { label: e.target.value })} />
              <Input aria-label={`${s.label || "Link"} URL`} type="url" className={field} value={s.href === "#" ? "" : s.href} placeholder="https://"
                onChange={(e) => setSocial(i, { href: e.target.value })} />
              <Button variant="outline" size="icon" className="size-11 rounded-xl" aria-label={`Remove ${s.label || "link"}`}
                onClick={() => set("socials", data.socials.filter((_, idx) => idx !== i))}><X /></Button>
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" className="w-fit rounded-full border-dashed"
          onClick={() => set("socials", [...data.socials, { label: "", href: "" }])}><Plus /> Add link</Button>
      </Section>

      <Section title="Experience" hint="Past roles on your About page, newest first. Drag to reorder.">
        <div className="grid gap-2">
          {data.experience.map((r, i) => (
            <div key={i} className="grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:grid-cols-[auto_1fr_1fr_10rem_auto]"
              onDragOver={(e) => { if (dragFrom.current !== null) e.preventDefault() }}
              onDrop={(e) => { e.preventDefault(); if (dragFrom.current !== null) moveRole(dragFrom.current, i); dragFrom.current = null }}>
              <button type="button" draggable aria-label={`Move ${r.role || "role"} (arrow keys)`} title="Drag to reorder"
                onDragStart={() => (dragFrom.current = i)} onDragEnd={() => (dragFrom.current = null)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") { e.preventDefault(); moveRole(i, i - 1) }
                  if (e.key === "ArrowDown") { e.preventDefault(); moveRole(i, i + 1) }
                }}
                className="grid h-11 w-7 cursor-grab place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                <GripVertical className="size-4" />
              </button>
              <Input aria-label="Role" className={field} value={r.role} placeholder="Role" onChange={(e) => setRole(i, { role: e.target.value })} />
              <Input aria-label="Company" className={cn(field, "col-start-2 sm:col-start-auto")} value={r.place} placeholder="Company" onChange={(e) => setRole(i, { place: e.target.value })} />
              <Input aria-label="Years" className={cn(field, "col-start-2 sm:col-start-auto")} value={r.years} placeholder="e.g. 2022 to now" onChange={(e) => setRole(i, { years: e.target.value })} />
              <Button variant="outline" size="icon" className="col-start-3 row-start-1 size-11 rounded-xl sm:col-start-auto sm:row-start-auto" aria-label={`Remove ${r.role || "role"}`}
                onClick={() => set("experience", data.experience.filter((_, idx) => idx !== i))}><X /></Button>
              <Input aria-label="Impact summary" className={cn(field, "col-start-2 sm:col-span-3")} value={r.summary ?? ""} placeholder="One concise impact statement" onChange={(e) => setRole(i, { summary: e.target.value })} />
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" className="w-fit rounded-full border-dashed"
          onClick={() => set("experience", [...data.experience, { role: "", place: "", years: "", summary: "" }])}><Plus /> Add role</Button>
      </Section>
    </div>
  )
}
