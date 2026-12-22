import { ResumeData, ResumeSettings } from "@/types/resume";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2022-03" → "Mar 2022". Anything that is not YYYY-MM is shown exactly as typed. */
export function formatDate(value: string): string {
  const s = (value || "").trim();
  const m = s.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (!m) return s;
  const month = parseInt(m[2], 10);
  if (month < 1 || month > 12) return m[1];
  return `${MONTHS[month - 1]} ${m[1]}`;
}

export function dateRange(start: string, end: string, current?: boolean): string {
  const left = formatDate(start);
  const right = current ? "Present" : formatDate(end);
  return [left, right].filter(Boolean).join(" – ");
}

/** Split a multi-line field into bullet lines, dropping any bullet marker the user typed. */
export function bullets(text: string): string[] {
  return (text || "")
    .split("\n")
    .map((s) => s.replace(/^\s*(?:[-–—•·▪*▸>]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);
}

export type LinkKind = "email" | "phone" | "url";

/** Build a safe href for a contact value, or undefined when it is not link-shaped. */
export function toHref(kind: LinkKind, value: string): string | undefined {
  const v = (value || "").trim();
  if (!v) return undefined;
  if (kind === "email") return isEmail(v) ? `mailto:${v}` : undefined;
  if (kind === "phone") {
    const digits = v.replace(/[^\d+]/g, "");
    return digits.replace(/\D/g, "").length >= 7 ? `tel:${digits}` : undefined;
  }
  if (!isUrl(v)) return undefined;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isUrl = (v: string) =>
  /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?(\/[^\s]*)?$/i.test(v.trim());
export const isPhone = (v: string) => {
  const digits = v.replace(/\D/g, "");
  return /^[+\d][\d\s().-]*$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
};

/** Field-level messages. An empty string means the value is fine (blank is always allowed). */
export const fieldError = {
  email: (v: string) => (!v.trim() || isEmail(v) ? "" : "This doesn't look like an email address."),
  phone: (v: string) => (!v.trim() || isPhone(v) ? "" : "Use digits only, with an optional + country code."),
  url: (v: string) => (!v.trim() || isUrl(v) ? "" : "Enter a web address such as example.com/you."),
  name: (v: string) => (v.length > 80 ? "Names longer than 80 characters may not fit on one line." : ""),
  date: (v: string) => {
    const s = v.trim();
    if (!s) return "";
    const m = s.match(/^(\d{4})(?:-(\d{1,2}))?$/);
    if (!m) return "Use YYYY-MM, for example 2022-03.";
    if (m[2] && (+m[2] < 1 || +m[2] > 12)) return "The month must be between 01 and 12.";
    return "";
  },
  range: (start: string, end: string) => {
    const a = start.trim().match(/^\d{4}(-\d{1,2})?$/) ? start.trim() : "";
    const b = end.trim().match(/^\d{4}(-\d{1,2})?$/) ? end.trim() : "";
    if (!a || !b) return "";
    const norm = (s: string) => {
      const [y, m = "1"] = s.split("-");
      return +y * 12 + +m;
    };
    return norm(b) < norm(a) ? "The end date is before the start date." : "";
  },
};

/** "Jane Doe" → "Jane_Doe_Resume" */
export function exportFileName(fullName: string): string {
  const base = (fullName || "")
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s+/g, "_");
  return base ? `${base}_Resume` : "Resume";
}

export const BASE_SECTIONS = [
  "summary",
  "experience",
  "education",
  "projects",
  "skills",
  "certifications",
  "personalDetails",
] as const;

export const SECTION_LABELS: Record<string, string> = {
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  projects: "Projects",
  skills: "Skills",
  certifications: "Certifications",
  personalDetails: "Personal Details",
};

export const customKey = (id: string) => `custom:${id}`;

/**
 * The section keys to render, in order: the user's order when they set one,
 * otherwise the template's. Sections the order does not mention are appended.
 */
export function resolveSectionOrder(
  data: ResumeData,
  settings: Pick<ResumeSettings, "sectionOrder">,
  templateOrder?: string[],
): string[] {
  const customs = (data.customSections || []).map((c) => customKey(c.id));
  const base = templateOrder?.length ? templateOrder : [...BASE_SECTIONS];
  const withCustoms: string[] = [];
  for (const k of base) {
    if (k === "personalDetails") withCustoms.push(...customs);
    withCustoms.push(k);
  }
  for (const k of [...BASE_SECTIONS, ...customs]) if (!withCustoms.includes(k)) withCustoms.push(k);
  const user = (settings.sectionOrder || []).filter((k) => withCustoms.includes(k));
  if (!user.length) return withCustoms;
  return [...user, ...withCustoms.filter((k) => !user.includes(k))];
}

/** Move the item with `id` one place up (-1) or down (+1). Returns the same array when it cannot move. */
export function moveById<T extends { id: string }>(arr: T[], id: string, dir: -1 | 1): T[] {
  const i = arr.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
