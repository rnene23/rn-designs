import * as React from "react"
import { toast } from "sonner"
import { GripVertical, ImagePlus, Loader2, Star, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BUCKET, publicImageUrl, supabaseBrowser } from "@/lib/supabase"
import { cn } from "@/lib/utils"

export interface ImageRow {
  id: string
  path: string
  alt: string
  position: number
}

interface Props {
  projectId: string
  initial: ImageRow[]
  coverPath: string | null
  onCoverChange: (path: string | null) => void
}

const MAX_BYTES = 10 * 1024 * 1024
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/svg+xml"]

export default function ImageManager({ projectId, initial, coverPath, onCoverChange }: Props) {
  const sb = supabaseBrowser()!
  const [items, setItems] = React.useState<ImageRow[]>(() => [...initial].sort((a, b) => a.position - b.position))
  const [uploading, setUploading] = React.useState<string[]>([])
  const [over, setOver] = React.useState(false)
  const dragFrom = React.useRef<number | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const itemsRef = React.useRef(items)
  React.useEffect(() => { itemsRef.current = items }, [items])

  const effectiveCover = coverPath ?? items[0]?.path ?? null

  async function upload(files: FileList | File[]) {
    const list = Array.from(files)
    for (const file of list) {
      if (!TYPES.includes(file.type)) { toast.error(`${file.name}: unsupported file type.`); continue }
      if (file.size > MAX_BYTES) { toast.error(`${file.name}: larger than 10 MB.`); continue }
      setUploading((u) => [...u, file.name])
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg"
      const path = `projects/${projectId}/${crypto.randomUUID()}.${ext}`
      const up = await sb.storage.from(BUCKET).upload(path, file, { cacheControl: "31536000", contentType: file.type })
      if (up.error) {
        toast.error(`${file.name}: ${up.error.message}`)
      } else {
        const cur = itemsRef.current
        const position = cur.length ? Math.max(...cur.map((i) => i.position)) + 1 : 0
        const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")
        const { data, error } = await sb.from("project_images").insert({ project_id: projectId, path, alt, position }).select("id, path, alt, position").single()
        if (error) {
          await sb.storage.from(BUCKET).remove([path])
          toast.error(`${file.name}: ${error.message}`)
        } else {
          itemsRef.current = [...itemsRef.current, data as ImageRow]
          setItems(itemsRef.current)
        }
      }
      setUploading((u) => u.filter((n) => n !== file.name))
    }
  }

  async function setCover(path: string) {
    const { error } = await sb.from("projects").update({ cover_path: path }).eq("id", projectId)
    if (error) return toast.error(error.message)
    onCoverChange(path)
    toast.success("Cover image updated.")
  }

  async function remove(img: ImageRow) {
    if (!window.confirm("Delete this image permanently? This can't be undone.")) return
    const prev = items
    setItems((cur) => cur.filter((i) => i.id !== img.id))
    const { error } = await sb.from("project_images").delete().eq("id", img.id)
    if (error) { setItems(prev); return toast.error(error.message) }
    await sb.storage.from(BUCKET).remove([img.path])
    if (coverPath === img.path) {
      await sb.from("projects").update({ cover_path: null }).eq("id", projectId)
      onCoverChange(null)
    }
  }

  async function saveAlt(img: ImageRow, alt: string) {
    if (alt === img.alt) return
    const { error } = await sb.from("project_images").update({ alt }).eq("id", img.id)
    if (error) return toast.error(error.message)
    setItems((cur) => cur.map((i) => (i.id === img.id ? { ...i, alt } : i)))
  }

  async function reorder(from: number, to: number) {
    if (from === to) return
    const next = [...items]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    const withPos = next.map((i, idx) => ({ ...i, position: idx }))
    setItems(withPos)
    const results = await Promise.all(
      withPos.map((i) => sb.from("project_images").update({ position: i.position }).eq("id", i.id)),
    )
    const failed = results.find((r) => r.error)
    if (failed?.error) toast.error(`Couldn't save the new order: ${failed.error.message}`)
  }

  return (
    <div className="grid gap-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true) } }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return
          e.preventDefault(); setOver(false); upload(e.dataTransfer.files)
        }}
        className={cn(
          "grid cursor-pointer place-items-center gap-2 rounded-2xl border-2 border-dashed border-border p-8 text-center transition-colors hover:border-brand-400/50 focus-visible:border-ring focus-visible:outline-none",
          over && "border-brand-400 bg-primary/5",
        )}
      >
        <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-highlight"><ImagePlus className="size-5" /></span>
        <p className="text-sm font-medium">Drop images here or click to upload</p>
        <p className="text-xs text-muted-foreground">JPG, PNG, WebP, AVIF, GIF or SVG · up to 10 MB each</p>
        <input ref={inputRef} type="file" accept={TYPES.join(",")} multiple hidden
          onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = "" }} />
      </div>

      {uploading.length > 0 && (
        <ul className="grid gap-1 text-sm text-muted-foreground">
          {uploading.map((n) => <li key={n} className="flex items-center gap-2"><Loader2 className="size-3.5 animate-spin" />Uploading {n}…</li>)}
        </ul>
      )}

      {items.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((img, idx) => {
            const isCover = img.path === effectiveCover
            return (
              <li
                key={img.id}
                draggable
                onDragStart={() => (dragFrom.current = idx)}
                onDragOver={(e) => { if (dragFrom.current !== null) e.preventDefault() }}
                onDrop={(e) => {
                  if (dragFrom.current === null) return
                  e.preventDefault(); e.stopPropagation()
                  reorder(dragFrom.current, idx); dragFrom.current = null
                }}
                onDragEnd={() => (dragFrom.current = null)}
                className="dissolve-in group grid gap-2 rounded-2xl border border-border bg-background/40 p-2"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                  <img src={publicImageUrl(img.path)} alt={img.alt} className="size-full object-cover" loading="lazy" />
                  <span className="absolute top-2 left-2 grid size-7 cursor-grab place-items-center rounded-lg bg-black/60 text-white" title="Drag to reorder">
                    <GripVertical className="size-4" />
                  </span>
                  {isCover && (
                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                      <Star className="size-3 fill-current" /> Cover
                    </span>
                  )}
                </div>
                <Input defaultValue={img.alt} placeholder="Describe the image (alt text)" className="h-9 rounded-lg text-xs"
                  onBlur={(e) => saveAlt(img, e.target.value.trim())} />
                <div className="flex gap-1">
                  {!isCover && <Button variant="ghost" size="sm" onClick={() => setCover(img.path)}><Star /> Make cover</Button>}
                  <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground hover:text-destructive" onClick={() => remove(img)} aria-label="Delete image">
                    <Trash2 />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
