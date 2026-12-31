import type { Accent } from "./types";

// My developer journey as "releases". Facts from the resume only.
// Order of the middle chapters is approximate — reorder freely.
export type Chapter = {
  version: string;
  codename: string;
  when: string;
  title: string;
  summary: string;
  added: string[]; // what I learned / started doing
  shipped: string[]; // what went out the door
  stack: string[]; // tools unlocked in this chapter
  accent: Accent;
  current?: boolean;
};

export const journey: Chapter[] = [
  {
    version: "v0.1",
    codename: "hello-world",
    when: "→ 2023",
    title: "B.Tech, Computer Science",
    summary: "Kuppam Engineering College (JNTU Anantapur). Where the code habit started.",
    added: ["Computer science fundamentals", "Programming basics", "Web basics: HTML, CSS, JavaScript"],
    shipped: ["Graduated, B.Tech CSE — 2023"],
    stack: ["HTML5", "CSS3", "JavaScript"],
    accent: "accent",
  },
  {
    version: "v1.0",
    codename: "first-commit",
    when: "Nov 2023",
    title: "Joined NIRA Systems",
    summary: "Software Engineer (Frontend). Real users, real releases, code reviews from day one.",
    added: ["React + TypeScript in production", "Tailwind design tokens, light & dark themes", "Shared component library for web + mobile"],
    shipped: ["Responsive web apps from approved designs"],
    stack: ["React", "TypeScript", "Tailwind CSS", "Vite", "Git"],
    accent: "accentSoft",
  },
  {
    version: "v1.5",
    codename: "going-mobile",
    when: "at NIRA",
    title: "Android + iOS",
    summary: "Took React skills to mobile with React Native and shipped to both stores.",
    added: ["React Native (CLI) for Android & iOS", "Push notifications with Firebase Cloud Messaging", "App state with Redux Toolkit"],
    shipped: ["VirtuoFit — corporate wellness app", "Production releases on both stores"],
    stack: ["React Native", "Redux Toolkit", "Firebase", "FCM"],
    accent: "primary",
  },
  {
    version: "v2.0",
    codename: "full-stack",
    when: "at NIRA",
    title: "Into the backend",
    summary: "Stopped waiting on APIs — wrote them. C# and ASP.NET Core behind my own UIs.",
    added: ["ASP.NET Core Web API in C#", "JWT auth with role-based access (5 roles)", "Blazor screens"],
    shipped: ["School Management System — web, mobile and API", "Prescribe Ease — digital prescriptions"],
    stack: ["C#", "ASP.NET Core", "Blazor", "JWT"],
    accent: "tertiary",
  },
  {
    version: "v2.5",
    codename: "scale-and-speed",
    when: "at NIRA",
    title: "Bigger systems, faster screens",
    summary: "React 19 on top of .NET microservices, and a habit of hunting slow screens.",
    added: ["TanStack Query: caching, invalidation, optimistic updates", "Clean Architecture microservices", "Perf: memo, lazy loading, smaller payloads"],
    shipped: ["Do Good Drive — School module", "Six-step event wizard, without breaking NGO & corporate flows"],
    stack: ["React 19", "TanStack Query", "PostgreSQL", "RabbitMQ", "Redis", "Docker"],
    accent: "accentSoft",
  },
  {
    version: "v3.0",
    codename: "ai-era",
    when: "now",
    title: "Building with AI",
    summary: "GenAI features in products, and AI tools in my daily workflow — every change still reviewed.",
    added: ["OpenAI API, embeddings, semantic search", "FastAPI endpoints in Python", "Claude + Cursor, daily"],
    shipped: ["AI Resume Matcher — job matching + mock interview POC"],
    stack: ["OpenAI API", "FastAPI", "FAISS", "ChromaDB", "Playwright"],
    accent: "primarySoft",
    current: true,
  },
];
