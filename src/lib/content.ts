// Public-site data access. Reads published projects from Supabase when it's
// connected; otherwise falls back to the local placeholders in src/data/projects.ts.
import type { SupabaseClient } from "@supabase/supabase-js"
import { projects as localProjects, type Category, type Project } from "@/data/projects"
import { publicImageUrl } from "@/lib/supabase"

export interface ProjectRow {
  id: string
  slug: string
  title: string
  tagline: string
  summary: string
  category: Category
  type: string
  year: string
  role: string[]
  timeline: string
  tools: string[]
  built_by_me: boolean
  featured: boolean
  status: "draft" | "published"
  mockup: Project["mockup"]
  cover_path: string | null
  overview: string
  problem: string
  solution: string
  process: Project["process"]
  results: Project["results"]
  sort_order: number
  created_at: string
  updated_at: string
  project_images?: { path: string; alt: string; position: number }[]
}

export function rowToProject(r: ProjectRow): Project {
  const imgs = [...(r.project_images ?? [])].sort((a, b) => a.position - b.position)
  const images = imgs.map((i) => ({ url: publicImageUrl(i.path)!, alt: i.alt || r.title }))
  return {
    slug: r.slug,
    title: r.title,
    tagline: r.tagline,
    summary: r.summary,
    category: r.category,
    type: r.type,
    year: r.year,
    role: r.role ?? [],
    timeline: r.timeline,
    tools: r.tools ?? [],
    builtByMe: r.built_by_me,
    featured: r.featured,
    mockup: r.mockup,
    cover: publicImageUrl(r.cover_path) ?? images[0]?.url,
    images,
    overview: r.overview,
    problem: r.problem,
    process: Array.isArray(r.process) ? r.process : [],
    solution: r.solution,
    results: Array.isArray(r.results) ? r.results : [],
  }
}

const SELECT = "*, project_images(path, alt, position)"

export async function getProjects(sb: SupabaseClient | null): Promise<Project[]> {
  if (!sb) return localProjects
  const { data, error } = await sb
    .from("projects")
    .select(SELECT)
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
  if (error) {
    console.error("[content] getProjects:", error.message)
    return []
  }
  return (data as ProjectRow[]).map(rowToProject)
}

export async function getProjectBySlug(sb: SupabaseClient | null, slug: string): Promise<Project | undefined> {
  if (!sb) return localProjects.find((p) => p.slug === slug)
  const { data, error } = await sb
    .from("projects")
    .select(SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle()
  if (error) console.error("[content] getProjectBySlug:", error.message)
  return data ? rowToProject(data as ProjectRow) : undefined
}

/** Short CDN cache for public pages so new posts appear within a minute. */
export function cachePublic(headers: Headers) {
  headers.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=600")
}
