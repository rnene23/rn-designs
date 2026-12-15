-- RN Creative: Profile (photos + personal details) and project-order fix.
-- Paste this whole file into Supabase → SQL Editor → Run. Safe to run more than once.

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
