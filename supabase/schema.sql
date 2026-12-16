-- RN Creative — database schema
-- Run once in Supabase → SQL Editor. Safe to re-run.

-- ---------- Admins ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (user_id = auth.uid());

-- ---------- Projects ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  tagline text not null default '',
  summary text not null default '',
  category text not null default 'UX/UI' check (category in ('UX/UI', 'Graphic Design', 'Branding', 'Web Development')),
  type text not null default '',
  year text not null default '',
  role text[] not null default '{}',
  timeline text not null default '',
  tools text[] not null default '{}',
  built_by_me boolean not null default false,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  mockup text not null default 'phone' check (mockup in ('phone', 'laptop', 'brand')),
  cover_path text,
  overview text not null default '',
  problem text not null default '',
  solution text not null default '',
  process jsonb not null default '[]',
  results jsonb not null default '[]',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

alter table public.projects enable row level security;
drop policy if exists "projects public read" on public.projects;
create policy "projects public read" on public.projects for select
  using (status = 'published' or public.is_admin());
drop policy if exists "projects admin write" on public.projects;
create policy "projects admin write" on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Project images ----------
create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  path text not null,
  alt text not null default '',
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists project_images_project_idx on public.project_images (project_id, position);

alter table public.project_images enable row level security;
drop policy if exists "images public read" on public.project_images;
create policy "images public read" on public.project_images for select
  using (public.is_admin() or exists (
    select 1 from public.projects p where p.id = project_id and p.status = 'published'));
drop policy if exists "images admin write" on public.project_images;
create policy "images admin write" on public.project_images for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Messages (Start a project / Request my resume) ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('project', 'resume')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200 and email like '%@%'),
  company text check (char_length(company) <= 160),
  project_type text check (char_length(project_type) <= 80),
  message text check (char_length(message) <= 5000),
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now()
);
create index if not exists messages_created_idx on public.messages (created_at desc);

alter table public.messages enable row level security;
drop policy if exists "messages anyone can send" on public.messages;
create policy "messages anyone can send" on public.messages for insert to anon, authenticated
  with check (status = 'new');
drop policy if exists "messages admin read" on public.messages;
create policy "messages admin read" on public.messages for select to authenticated using (public.is_admin());
drop policy if exists "messages admin update" on public.messages;
create policy "messages admin update" on public.messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "messages admin delete" on public.messages;
create policy "messages admin delete" on public.messages for delete to authenticated using (public.is_admin());

-- ---------- Storage bucket for portfolio images ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio admin insert" on storage.objects;
create policy "portfolio admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and public.is_admin());
drop policy if exists "portfolio admin update" on storage.objects;
create policy "portfolio admin update" on storage.objects for update to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());
drop policy if exists "portfolio admin delete" on storage.objects;
create policy "portfolio admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());

-- ---------- Table permissions ----------
grant usage on schema public to anon, authenticated;

grant select on public.projects, public.project_images to anon, authenticated;
grant insert, update, delete on public.projects, public.project_images to authenticated;

grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;

grant select on public.admins to authenticated;

-- ---------- Make yourself the admin ----------
-- 1. Supabase → Authentication → Users → "Add user" (your email + a strong password).
-- 2. Replace the email below and run this line:
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com' on conflict do nothing;

-- ---------- Profile (also in supabase/profile.sql) ----------
-- ---------- Profile: one row holding your personal details ----------
create table if not exists public.profile (
  id int primary key default 1 check (id = 1),
  owner text not null default '',
  role text not null default '',
  email text not null default '',
  location text not null default '',
  available boolean not null default true,
  availability text not null default '',
  bio text not null default '',
  socials jsonb not null default '[]'::jsonb,
  experience jsonb not null default '[]'::jsonb,
  hero_photo_path text,
  about_photo_path text,
  updated_at timestamptz not null default now()
);

alter table public.profile enable row level security;

drop policy if exists "profile public read" on public.profile;
create policy "profile public read" on public.profile for select to anon, authenticated using (true);
drop policy if exists "profile admin write" on public.profile;
create policy "profile admin write" on public.profile for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop trigger if exists profile_touch on public.profile;
create trigger profile_touch before update on public.profile
  for each row execute function public.touch_updated_at();

grant select on public.profile to anon, authenticated;
grant insert, update on public.profile to authenticated;

-- Your current details, carried over from the site's code (edit them in Admin → Profile).
insert into public.profile (id, owner, role, email, location, available, availability, bio, socials, experience)
values (1,
  'Randy Nene',
  'UX/UI Designer & Front-end Developer',
  'randy23nene@gmail.com',
  'Remote · Worldwide',
  true,
  'Available for freelance projects & full-time roles',
  E'I''m Randy Nene, a UX/UI and product designer with a background in visual design and front-end development. I focus on interfaces that are easy to understand and websites that load fast.\n\nPlaceholder bio: add a sentence or two about where you''re based, the kinds of teams you''ve worked with, and what you enjoy designing most.',
  '[{"label":"LinkedIn","href":"#"},{"label":"Behance","href":"#"},{"label":"Dribbble","href":"#"},{"label":"GitHub","href":"#"}]',
  '[{"role":"UX/UI Designer","place":"Cloud Employee","years":"2021 to 2026","summary":"Designed user-centered interfaces and digital product experiences."},{"role":"UX/UI Designer / Front-end Developer","place":"Cloud Development Resources, Inc.","years":"2020 to 2021","summary":"Designed interfaces and translated approved designs into responsive front-end experiences."}]'
)
on conflict (id) do nothing;

-- ---------- Project order: reordering no longer changes "Updated" ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  if (to_jsonb(new) - 'sort_order' - 'updated_at') is distinct from (to_jsonb(old) - 'sort_order' - 'updated_at') then
    new.updated_at = now();
  end if;
  return new;
end; $$;
