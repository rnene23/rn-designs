// Personal details and photos, edited in Admin → Profile and stored in the
// Supabase `profile` table. Falls back to the defaults in src/data/site.ts
// when Supabase isn't connected or the table hasn't been created yet.
import type { SupabaseClient } from "@supabase/supabase-js"
import { defaultBio, experience as defaultExperience, site } from "@/data/site"
import { publicImageUrl } from "@/lib/supabase"

export interface Social { label: string; href: string }
export interface Role { role: string; place: string; years: string; summary?: string }

export interface ProfileRow {
  owner: string
  role: string
  email: string
  location: string
  available: boolean
  availability: string
  bio: string
  socials: Social[]
  experience: Role[]
  hero_photo_path: string | null
  about_photo_path: string | null
}

export interface Profile extends Omit<ProfileRow, "hero_photo_path" | "about_photo_path"> {
  /** Paragraphs of the bio, split on blank lines. */
  bioParagraphs: string[]
  heroPhoto: string
  aboutPhoto?: string
}

/** Bundled hero photo, used until one is uploaded in the admin. */
export const DEFAULT_HERO_PHOTO = "/images/randy-cutout.webp"

export const DEFAULT_PROFILE: ProfileRow = {
  owner: site.owner,
  role: site.role,
  email: site.email,
  location: site.location,
  available: site.available,
  availability: site.availability,
  bio: defaultBio,
  socials: site.socials,
  experience: defaultExperience,
  hero_photo_path: null,
  about_photo_path: null,
}

export const PROFILE_COLUMNS =
  "owner, role, email, location, available, availability, bio, socials, experience, hero_photo_path, about_photo_path"

export function toProfile(row: ProfileRow): Profile {
  const { hero_photo_path, about_photo_path, ...rest } = row
  return {
    ...rest,
    socials: (row.socials ?? []).filter((s) => s.label.trim() && s.href.trim()),
    experience: (row.experience ?? []).filter((e) => e.role.trim() || e.place.trim()),
    bioParagraphs: row.bio.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
    heroPhoto: publicImageUrl(hero_photo_path) ?? DEFAULT_HERO_PHOTO,
    aboutPhoto: publicImageUrl(about_photo_path),
  }
}

export async function loadProfileRow(sb: SupabaseClient | null): Promise<ProfileRow> {
  if (!sb) return DEFAULT_PROFILE
  const { data, error } = await sb.from("profile").select(PROFILE_COLUMNS).eq("id", 1).maybeSingle()
  if (error || !data) return DEFAULT_PROFILE
  return { ...DEFAULT_PROFILE, ...(data as ProfileRow) }
}

/** Profile for the current request, loaded once and shared by the page and layout. */
export async function getProfile(locals: App.Locals): Promise<Profile> {
  locals.profile ??= loadProfileRow(locals.supabase ?? null).then(toProfile)
  return locals.profile
}
