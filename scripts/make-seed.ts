// Generates supabase/seed.sql from the placeholder projects in src/data/projects.ts.
// Run: node scripts/make-seed.ts
import { writeFileSync } from "node:fs";
import { projects } from "../src/data/projects.ts";

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const arr = (a: string[]) => `array[${a.map(q).join(", ")}]::text[]`;
const rows = projects.map((p, i) => `(${[
  q(p.slug), q(p.title), q(p.tagline), q(p.summary), q(p.category), q(p.type), q(p.year),
  arr(p.role), q(p.timeline), arr(p.tools), p.builtByMe, p.featured, q("published"), q(p.mockup),
  q(p.overview), q(p.problem), q(p.solution), `${q(JSON.stringify(p.process))}::jsonb`,
  `${q(JSON.stringify(p.results))}::jsonb`, i,
].join(", ")})`);

writeFileSync("supabase/seed.sql", `-- Optional: load the placeholder projects (Finora, Velle, Lume) so the site isn't empty.
-- Run in Supabase → SQL Editor after schema.sql. Edit or delete them later in /admin.
insert into public.projects (slug, title, tagline, summary, category, type, year, role, timeline, tools,
  built_by_me, featured, status, mockup, overview, problem, solution, process, results, sort_order)
values
${rows.join(",\n")}
on conflict (slug) do nothing;
`);
console.log(`seed.sql written with ${rows.length} projects`);
