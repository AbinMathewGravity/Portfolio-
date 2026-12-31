import type { Project } from "./types";

// TODO: add screenshots/videos to /public/projects and set `preview`; add live/repo links if public.
export const projects: Project[] = [
  {
    id: "virtuofit",
    name: "VirtuoFit",
    tagline: "Corporate wellness app for Android and iOS",
    stack: ["React Native", "Redux Toolkit", "REST APIs", "Firebase Cloud Messaging"],
    role: "Mobile developer",
    highlights: [
      "Doctor consultation, fitness challenge and activity tracking features",
      "App state in Redux Toolkit, REST API integration, push notifications",
      "Fixed performance issues and oversized API payloads; supported production releases",
    ],
    links: {},
    accent: "primary",
  },
  {
    id: "school-erp",
    name: "School Management System",
    tagline: "Multi-tenant school platform — web + mobile + API",
    stack: ["React Native", "React.js", "TypeScript", "ASP.NET Core Web API"],
    role: "Full-stack",
    highlights: [
      "Portals for parents, teachers, students and admins",
      "Attendance, homework, timetable, exam and report card modules",
      "Wrote the ASP.NET Core Web API serving both the React web app and React Native app",
      "JWT auth with role-based access for parent, teacher, student, admin and super admin",
    ],
    links: {},
    accent: "accentSoft",
  },
  {
    id: "do-good-drive",
    name: "Do Good Drive",
    tagline: "Volunteering & CSR platform",
    stack: ["React 19", "TypeScript", "TanStack Query", "Tailwind CSS", ".NET Microservices", "PostgreSQL"],
    role: "Frontend — School module",
    highlights: [
      "Built the School module: dashboard, assignments, events, student onboarding",
      "Hour-verification review flow backed by an audit trail",
      "Added school support to a shared six-step event wizard without breaking NGO and corporate flows",
    ],
    links: {},
    accent: "accent",
  },
  {
    id: "ai-resume-matcher",
    name: "AI Resume Matcher",
    tagline: "GenAI job matching + mock interview POC",
    stack: ["React.js", "FastAPI", "OpenAI API", "FAISS", "ChromaDB", "Playwright"],
    role: "Company POC",
    highlights: [
      "Semantic search with embeddings in FAISS and ChromaDB to match candidates to jobs",
      "OpenAI-generated interview questions",
      "Playwright to collect job descriptions from external sites",
    ],
    links: {},
    accent: "primarySoft",
  },
  {
    id: "prescribe-ease",
    name: "Prescribe Ease",
    tagline: "Digital prescriptions",
    stack: ["Blazor", "C#", "ASP.NET Core Web API"],
    role: "Developer",
    highlights: [
      "Screens for writing digital prescriptions",
      "Patient prescription history view",
    ],
    links: {},
    accent: "tertiary",
  },
];
