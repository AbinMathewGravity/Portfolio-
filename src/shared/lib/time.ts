import { experience } from "@/content/profile";

/** "YYYY-MM" of my first job — single source for every "years" number on the site. */
export const CAREER_START = experience.at(-1)?.start ?? "2023-11";

function monthsSince(start: string, now = new Date()) {
  const [y, m] = start.split("-").map(Number);
  return Math.max(0, (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m));
}

/** Whole years since `start` (min 1). */
export const yearsSince = (start = CAREER_START) => Math.max(1, Math.floor(monthsSince(start) / 12));

/** "3 yrs 1 mo" */
export function durationSince(start = CAREER_START) {
  const total = monthsSince(start);
  const yrs = Math.floor(total / 12);
  const mo = total % 12;
  return `${yrs ? `${yrs} yr${yrs > 1 ? "s" : ""} ` : ""}${mo} mo`;
}

/** "Nov 2023" */
export function monthLabel(start: string) {
  const [y, m] = start.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-US", { month: "short", year: "numeric" });
}
