// Single source of truth for portfolio content shapes.
export type Accent = "accentSoft" | "accent" | "primary" | "primarySoft" | "tertiary";

export type Project = {
  id: string;
  name: string;
  tagline: string;
  stack: string[];
  role: string;
  highlights: string[];
  links: { live?: string; repo?: string };
  accent: Accent;
  preview?: string; // /public path to screenshot or video
};

export type SkillGroup = { label: string; items: string[] };

export type Impact = {
  icon: "phone" | "layers" | "database" | "zap" | "shield" | "users";
  title: string;
  text: string;
  tags: string[];
};

export type Job = {
  title: string;
  company: string;
  place: string;
  period: string;
  start: string; // YYYY-MM — drives every "years" number on the site
  highlight: { value: string; label: string }; // third metric on the job card
  points: string[];
  impact: Impact[];
  backend?: { summary: string; points: string[]; tags: string[] };
};

export type Profile = {
  name: string;
  handle: string;
  role: string;
  location: string;
  summary: string;
  tagline: string; // one line for hero
  email: string;
  phone: string; // E.164, e.g. +916282958471
  availability: string;
  timezone: string; // IANA
  platforms: string[];
  socials: { label: string; href: string }[];
  education: { degree: string; school: string; year: string };
};
