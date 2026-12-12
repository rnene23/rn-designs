-- Table permissions for the website. Newer Supabase projects don't grant these
-- automatically. Row-level security (in schema.sql) still decides *which* rows
-- each visitor can see or change. Safe to re-run.
grant usage on schema public to anon, authenticated;

grant select on public.projects, public.project_images to anon, authenticated;
grant insert, update, delete on public.projects, public.project_images to authenticated;

grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;

grant select on public.admins to authenticated;
