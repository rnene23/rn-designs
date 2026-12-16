-- Adds the "Web Development" category and moves the web-development project into it.
-- Run once in Supabase: SQL Editor > New query > paste > Run. Safe to run again.
alter table public.projects drop constraint if exists projects_category_check;
alter table public.projects add constraint projects_category_check
  check (category in ('UX/UI', 'Graphic Design', 'Branding', 'Web Development'));

update public.projects set category = 'Web Development' where slug = 'web-development';
