import type { Job, Profile, SkillGroup } from "./types";

export const profile: Profile = {
  name: "Abin Mathew",
  handle: "abin",
  role: "React / React Native Developer",
  location: "Thiruvananthapuram, Kerala",
  summary:
    "3 years building and shipping web and mobile apps with React, React Native and TypeScript. One shared component library across web and mobile, Android and iOS releases in production, and the .NET APIs behind them when needed.",
  tagline: "Web and mobile apps in React, React Native and TypeScript, shipped to Android, iOS and the web.",
  email: "ebiabi410@gmail.com",
  phone: "+916282958471",
  availability: "Open to React / React Native roles",
  timezone: "Asia/Kolkata",
  platforms: ["Web", "Android", "iOS"],
  socials: [
    { label: "LinkedIn", href: "https://linkedin.com/in/abin-mathew-thakadiyel" },
    // TODO: add GitHub URL (not on resume)
  ],
  education: {
    degree: "B.Tech, Computer Science and Engineering",
    school: "Kuppam Engineering College (JNTU Anantapur)",
    year: "2023",
  },
};

export const skills: SkillGroup[] = [
  { label: "Languages", items: ["TypeScript", "JavaScript (ES6+)", "C#", "Python", "HTML5", "CSS3"] },
  { label: "Web", items: ["React 19", "React Router", "Vite", "Micro-frontends (Module Federation)"] },
  { label: "Mobile", items: ["React Native (CLI)", "Android", "iOS", "Firebase Cloud Messaging"] },
  { label: "State & Data", items: ["Redux Toolkit", "TanStack Query", "Context API", "React Hooks"] },
  { label: "Styling", items: ["Tailwind CSS", "Design Tokens", "Dark Mode", "SCSS", "Bootstrap"] },
  { label: "Backend", items: [".NET Core", "ASP.NET Core Web API", ".NET Microservices", "Clean Architecture", "Blazor", "FastAPI"] },
  { label: "Data & Infra", items: ["PostgreSQL", "Redis", "RabbitMQ", "Docker", "Docker Compose"] },
  { label: "GenAI", items: ["OpenAI API", "Embeddings", "FAISS", "ChromaDB", "Playwright"] },
  { label: "Practices", items: ["JWT + Role-based Auth", "Code Splitting", "Memoization", "Code Reviews", "Agile/Scrum", "Claude", "Cursor"] },
];

export const experience: Job[] = [
  {
    title: "Software Engineer (Frontend)",
    company: "NIRA Systems",
    place: "Thiruvananthapuram, Kerala",
    period: "Nov 2023 – Present",
    start: "2023-11",
    highlight: { value: "Web + Mobile", label: "one shared UI library" },
    points: [
      "Build and ship React Native features for Android and iOS, plus React web apps alongside them, in TypeScript.",
      "Built a shared React + TypeScript component library used by both web and mobile modules.",
      "State with Redux Toolkit and Context API; server data with TanStack Query (caching, invalidation, optimistic updates).",
      "REST API integration with JWT auth, role-based access and clear error states.",
      "Push notifications with Firebase Cloud Messaging; supported production releases on both stores.",
      "Fixed slow screens: cut re-renders (useMemo, useCallback, React.lazy) and trimmed oversized API payloads with the backend team.",
      "Responsive UI from designs using Tailwind design tokens with light and dark themes.",
      "Review React / React Native code, join sprint planning, and use Claude and Cursor daily with a review of every change.",
    ],
    backend: {
      summary: "Not just the screens: I write and maintain the .NET APIs behind them when the work needs it.",
      points: [
        "Wrote the C# / ASP.NET Core Web API for a multi-tenant school system, serving both the React web app and the React Native app.",
        "JWT auth with role-based access for parent, teacher, student, admin and super admin users.",
        "Built React clients for .NET microservices following Clean Architecture (PostgreSQL, RabbitMQ, Redis, Docker Compose).",
        "Found slow .NET Core endpoints with the backend team and trimmed oversized responses.",
        "Built Blazor screens in C# for digital prescriptions and patient history (Prescribe Ease).",
        "Review .NET code alongside React and React Native reviews.",
      ],
      tags: ["C#", "ASP.NET Core Web API", ".NET Microservices", "Clean Architecture", "Blazor", "PostgreSQL", "RabbitMQ", "Redis", "Docker Compose", "JWT + RBAC"],
    },
    impact: [
      { icon: "phone", title: "Ship to both stores", text: "React Native features for Android and iOS, with push notifications and production releases.", tags: ["React Native", "FCM", "Android", "iOS"] },
      { icon: "layers", title: "One UI, web + mobile", text: "A shared React + TypeScript component library on Tailwind design tokens, light and dark.", tags: ["Design tokens", "Dark mode", "Tailwind"] },
      { icon: "database", title: "Data that stays fresh", text: "Redux Toolkit and Context for app state; TanStack Query for caching, invalidation and optimistic updates.", tags: ["Redux Toolkit", "TanStack Query"] },
      { icon: "zap", title: "Fast heavy screens", text: "Cut re-renders with useMemo, useCallback and React.lazy, and trimmed oversized API payloads with backend.", tags: ["Memoization", "Code splitting"] },
      { icon: "shield", title: "Secure API layer", text: "REST integration with JWT auth, role-based access and clear error states.", tags: ["JWT", "RBAC", "REST"] },
      { icon: "users", title: "Team player", text: "Code reviews, sprint planning, and daily Claude + Cursor use with every change reviewed.", tags: ["Code review", "Agile", "AI-assisted"] },
    ],
  },
];
