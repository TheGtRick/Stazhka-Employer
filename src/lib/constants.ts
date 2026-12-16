export const CATEGORIES = [
  "Marketing",
  "IT & Software",
  "Design",
  "Sales",
  "Customer Support",
  "Finance & Accounting",
  "HR",
  "Media & Content",
  "Operations",
  "Education",
];

export const EXPERIENCE_LEVELS = [
  { key: "none", label: "No experience" },
  { key: "up_to_6_months", label: "Up to 6 months" },
  { key: "up_to_1_year", label: "Up to 1 year" },
] as const;

export const STAGES = ["1st year", "2nd year", "3rd year", "4th year", "Recent graduate", "Graduate"];

import { currentLocale } from "./i18n";

export const splitSkills = (s?: string | null): string[] =>
  (s ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

export const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString(currentLocale(), { day: "numeric", month: "short", year: "numeric" });

export const initials = (name?: string | null) =>
  (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("") || "?";

export const BEGINNER_REASONS = [
  { key: "no_experience_needed", label: "No work experience needed" },
  { key: "projects_count", label: "Study projects count as experience" },
  { key: "training_provided", label: "Training is provided" },
  { key: "mentor_assigned", label: "A mentor or senior colleague helps the new person" },
  { key: "flexible_schedule", label: "Flexible schedule for students" },
];

export const fmtDateTime = (d: string) =>
  new Date(d).toLocaleString(currentLocale(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Ready-made reasons for "Not selected". The student sees the reason, so keep it kind and useful.
export const REJECTION_REASONS = [
  "We chose a candidate whose skills match this role more closely.",
  "The position has already been filled.",
  "We need someone available for more hours or a different schedule.",
  "We are looking for different skills for this role right now.",
];
