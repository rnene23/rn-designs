// Sample projects, shown only when Supabase is not connected (local dev).
// The Project type is the shape the whole site uses.

export type Category = "UX/UI" | "Graphic Design" | "Branding" | "Web Development";

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  category: Category;
  type: string; // e.g. "Mobile App · UX/UI"
  year: string;
  role: string[];
  timeline: string;
  tools: string[];
  builtByMe: boolean; // "Designed & built by me" tag
  featured: boolean;
  mockup: "phone" | "laptop" | "brand";
  cover?: string; // cover image URL
  images?: { url: string; alt: string }[]; // gallery, in order
  overview: string;
  problem: string;
  process: { title: string; body: string }[];
  solution: string;
  results: { value: string; label: string }[];
}

export const projects: Project[] = [
  {
    slug: "finora",
    title: "Finora",
    tagline: "A modern finance app for smarter money management.",
    summary: "A personal finance app that makes budgets, goals and spending insights feel simple.",
    category: "UX/UI",
    type: "Mobile App · UX/UI",
    year: "2026",
    role: ["UX Research", "UI Design", "Prototyping"],
    timeline: "8 weeks",
    tools: ["Figma", "FigJam", "Illustrator"],
    builtByMe: false,
    featured: true,
    mockup: "phone",
    overview:
      "Finora helps people take control of their finances with clear insights, simple budgeting and goal tracking. Placeholder text: replace with the real project overview.",
    problem:
      "Most finance apps overwhelm people with numbers. Users told us they wanted to know one thing quickly: am I on track this month? Placeholder text.",
    process: [
      { title: "Research", body: "Interviews and a competitive audit to map pain points around budgeting." },
      { title: "Information architecture", body: "Card sorting to simplify navigation into four core areas." },
      { title: "Wireframes & testing", body: "Low-fi flows tested with five users, iterated twice." },
      { title: "Visual design", body: "A calm dark UI with a single accent colour for key actions." },
    ],
    solution:
      "A home screen built around one balance and one goal, with spending insights a tap away. Placeholder text.",
    results: [
      { value: "+32%", label: "task success in testing" },
      { value: "4.6/5", label: "usability score" },
      { value: "−40%", label: "steps to set a goal" },
    ],
  },
  {
    slug: "velle",
    title: "Velle",
    tagline: "A wellness platform for a calmer, healthier day.",
    summary: "A responsive web platform for guided routines, habits and mindful breaks.",
    category: "UX/UI",
    type: "Web Platform · Product Design",
    year: "2025",
    role: ["Product Design", "UI Design", "Front-end Build"],
    timeline: "10 weeks",
    tools: ["Figma", "Astro", "Tailwind CSS"],
    builtByMe: true,
    featured: true,
    mockup: "laptop",
    overview: "Velle brings routines, habits and short mindful breaks into one calm space. Placeholder text.",
    problem: "Wellness apps often feel like another to-do list. Velle needed to feel light and optional. Placeholder text.",
    process: [
      { title: "Discovery", body: "Diary study with eight participants over two weeks." },
      { title: "Concepts", body: "Three directions explored; the 'gentle nudge' concept won." },
      { title: "Design system", body: "Tokens and components built for web first." },
      { title: "Build", body: "Designed and built as a fast static site." },
    ],
    solution: "A daily view with one suggested routine and quiet progress, nothing more. Placeholder text.",
    results: [
      { value: "98", label: "Lighthouse performance" },
      { value: "+25%", label: "weekly return rate" },
      { value: "1.2s", label: "load time" },
    ],
  },
  {
    slug: "lume",
    title: "Lume",
    tagline: "Brand identity for a modern lighting studio.",
    summary: "Logo, identity system and visual guidelines for a contemporary lighting brand.",
    category: "Branding",
    type: "Brand Identity · Graphic Design",
    year: "2025",
    role: ["Brand Strategy", "Logo Design", "Guidelines"],
    timeline: "6 weeks",
    tools: ["Illustrator", "Photoshop", "Figma"],
    builtByMe: false,
    featured: true,
    mockup: "brand",
    overview: "Lume designs warm, sculptural lighting. The identity needed to feel crafted yet modern. Placeholder text.",
    problem: "The studio's old look felt generic and didn't reflect its premium products. Placeholder text.",
    process: [
      { title: "Brand workshop", body: "Defined values, audience and personality with the founders." },
      { title: "Logo exploration", body: "Wordmark concepts inspired by light falling on a surface." },
      { title: "Identity system", body: "Type, colour, photography direction and layouts." },
      { title: "Guidelines", body: "A concise brand book for the team and partners." },
    ],
    solution: "A light, confident wordmark and a warm, minimal system across print and digital. Placeholder text.",
    results: [
      { value: "40+", label: "brand assets delivered" },
      { value: "3", label: "launch campaigns" },
      { value: "1", label: "brand book" },
    ],
  },
];

// The database stores these values; `label` is what the Work page tabs show.
export const categories: { value: Category; label: string }[] = [
  { value: "UX/UI", label: "UX/UI Design" },
  { value: "Graphic Design", label: "Graphic Design" },
  { value: "Branding", label: "Branding" },
  { value: "Web Development", label: "Web Development" },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
