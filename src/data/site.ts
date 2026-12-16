// Site-wide content. Leave a field empty ("" or []) to hide it on the site.
// Personal details (owner, role, email, location, availability, socials, bio,
// experience) are edited in Admin → Profile; the values here are only the
// defaults used before the profile table exists.

export const site = {
  name: "RN Creative",
  owner: "Randy Nene",
  role: "UX/UI Designer & Front-end Developer",
  email: "randy23nene@gmail.com",
  location: "Remote · Worldwide", // placeholder
  available: true,
  availability: "Available for freelance projects & full-time roles",
  description:
    "RN Creative is the portfolio of Randy Nene, a UX/UI designer and front-end developer who designs interfaces and brands and builds fast websites.",
  // Placeholder links: replace "#" with your real profile URLs.
  socials: [
    { label: "LinkedIn", href: "#" },
    { label: "Behance", href: "#" },
    { label: "Dribbble", href: "#" },
    { label: "GitHub", href: "#" },
  ] as { label: string; href: string }[],
};

export const defaultBio =
  "I'm Randy Nene, a UX/UI and product designer with a background in visual design and front-end development. I focus on interfaces that are easy to understand and websites that load fast.\n\n" +
  "Placeholder bio: add a sentence or two about where you're based, the kinds of teams you've worked with, and what you enjoy designing most.";

export const nav = [
  { label: "Home", href: "/" },
  { label: "My projects", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const services = [
  {
    icon: "layout",
    title: "UX/UI Design",
    body: "Research, user flows, wireframes, prototypes and polished interfaces for web and mobile products.",
    points: ["Discover", "Research", "Plan", "Wireframes", "Prototype"],
  },
  {
    icon: "palette",
    title: "Brand & Graphic Design",
    body: "Logos, identities and visual assets that give a brand a clear, consistent voice.",
    points: ["Logo & identity", "Brand guidelines", "Marketing visuals"],
  },
  {
    icon: "code",
    title: "Front-end Development",
    body: "Fast, responsive websites built through vibe coding, from the approved design to a live site.",
    points: ["Responsive builds", "Performance & SEO basics", "Hand-off ready code"],
  },
];

// `from` and `to` are the steps each service covers (1 = Discover, 5 = Deliver).
export const approach = {
  steps: [
    { title: "Discover", body: "Learn about your users and your goals." },
    { title: "Plan", body: "Map out the content and user flows." },
    { title: "Design", body: "Go from wireframes to finished screens." },
    { title: "Develop", body: "Build it as a responsive website." },
    { title: "Deliver", body: "Launch it, or hand it over ready to use." },
  ],
  services: [
    { icon: "layout", title: "UX/UI Design", body: "User research, Wireframes & prototypes, Design systems", from: 1, to: 3, row: 1 },
    { icon: "palette", title: "Brand & Graphic Design", body: "Logo & identity, Brand guidelines, Marketing visuals", from: 2, to: 3, row: 2 },
    { icon: "code", title: "Front-end Development", body: "Responsive builds, Performance & SEO basics, Hand-off ready code", from: 4, to: 5, row: 1 },
  ],
} as const;

export const tools = {
  design: {
    description: "Product UI, visual design, and brand systems.",
    items: ["Figma", "FigJam", "Photoshop", "Illustrator", "After Effects"],
  },
  code: {
    description: "Build, style, and ship responsive web experiences.",
    items: ["HTML", "CSS", "Tailwind CSS", "Astro", "Git"],
  },
};

// Past roles, newest first. The Experience section stays hidden while this is empty.
export const experience: { role: string; place: string; years: string; summary?: string }[] = [
  {
    role: "UX/UI Designer",
    place: "Cloud Employee",
    years: "2021 to 2026",
    summary: "Designed user-centered interfaces and digital product experiences.",
  },
  {
    role: "UX/UI Designer / Front-end Developer",
    place: "Cloud Development Resources, Inc.",
    years: "2020 to 2021",
    summary: "Designed interfaces and translated approved designs into responsive front-end experiences.",
  },
];

export const projectTypes = [
  "UX/UI Design",
  "Brand & Graphic Design",
  "Front-end Development",
  "Design + Development",
  "Something else",
];
