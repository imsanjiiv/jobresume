import {
  DEFAULT_RESUME, DEFAULT_SETTINGS, EMPTY_RESUME, ResumeData, ResumeSettings, TEMPLATE_IDS, PAGE_SIZES,
} from "@/types/resume";

const str = (v: unknown, max = 20000) => (typeof v === "string" ? v.slice(0, max) : v == null ? "" : String(v).slice(0, max));
const list = (v: unknown): any[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? Array.from(new Set(v.map((x) => str(x, 120).trim()).filter(Boolean))) : [];

const newId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** Give every entry a unique, stable id — duplicate or missing ids would make "delete" hit the wrong entry. */
function withIds<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.map((it) => {
    let id = str(it.id, 80);
    if (!id || seen.has(id)) id = newId();
    seen.add(id);
    return { ...it, id };
  });
}

/**
 * Turn anything (an older saved resume, an imported file, AI output) into a valid ResumeData.
 * Unknown shapes fall back to empty values instead of crashing the editor.
 */
export function normalizeResume(input: unknown, fallback: ResumeData = EMPTY_RESUME): ResumeData {
  const d: any = input && typeof input === "object" ? input : {};
  const p: any = d.personal && typeof d.personal === "object" ? d.personal : {};
  const fp = fallback.personal;
  const photo = str(p.photo, 400000);
  // Legacy: skills used to be a plain string[]
  const skillsIn = Array.isArray(d.skills) ? { technical: d.skills, soft: [] } : d.skills || {};
  return {
    personal: {
      fullName: str(p.fullName ?? fp.fullName, 200),
      jobTitle: str(p.jobTitle ?? fp.jobTitle, 200),
      email: str(p.email ?? fp.email, 200),
      phone: str(p.phone ?? fp.phone, 60),
      location: str(p.location ?? fp.location, 200),
      website: str(p.website ?? fp.website, 300),
      linkedin: str(p.linkedin ?? fp.linkedin, 300),
      dateOfBirth: str(p.dateOfBirth ?? fp.dateOfBirth, 40),
      gender: str(p.gender ?? fp.gender, 40),
      maritalStatus: str(p.maritalStatus ?? fp.maritalStatus, 40),
      languages: str(p.languages ?? fp.languages, 300),
      photo: photo.startsWith("data:image/") ? photo : "",
    },
    summary: str(d.summary ?? fallback.summary),
    experience: withIds(
      list(d.experience ?? fallback.experience).map((e) => ({
        id: str(e.id), title: str(e.title, 200), company: str(e.company, 200), location: str(e.location, 200),
        startDate: str(e.startDate, 40), endDate: str(e.endDate, 40), current: !!e.current, description: str(e.description),
      })),
    ),
    education: withIds(
      list(d.education ?? fallback.education).map((e) => ({
        id: str(e.id), degree: str(e.degree, 200), school: str(e.school, 200), location: str(e.location, 200),
        startDate: str(e.startDate, 40), endDate: str(e.endDate, 40), description: str(e.description),
      })),
    ),
    projects: withIds(
      list(d.projects ?? fallback.projects).map((e) => ({
        id: str(e.id), name: str(e.name, 200), techStack: str(e.techStack, 300), link: str(e.link, 300), description: str(e.description),
      })),
    ),
    skills: { technical: strings(skillsIn.technical), soft: strings(skillsIn.soft) },
    certifications: withIds(
      list(d.certifications ?? fallback.certifications).map((e) => ({
        id: str(e.id), name: str(e.name, 200), issuer: str(e.issuer, 200), date: str(e.date, 40),
      })),
    ),
    customSections: withIds(
      list(d.customSections).map((s) => ({
        id: str(s.id),
        title: str(s.title, 80),
        items: withIds(
          list(s.items).map((it) => ({
            id: str(it.id), title: str(it.title, 200), subtitle: str(it.subtitle, 200), date: str(it.date, 40), description: str(it.description),
          })),
        ),
      })),
    ),
  };
}

const clamp = (n: unknown, min: number, max: number, dflt: number) => {
  const v = typeof n === "number" && isFinite(n) ? n : dflt;
  return Math.min(max, Math.max(min, v));
};

export function normalizeSettings(input: unknown): ResumeSettings {
  const s: any = input && typeof input === "object" ? input : {};
  const D = DEFAULT_SETTINGS;
  return {
    template: TEMPLATE_IDS.includes(s.template) ? s.template : D.template,
    accentColor: /^#[0-9a-f]{6}$/i.test(s.accentColor) ? s.accentColor : D.accentColor,
    fontFamily: ["inter", "jakarta", "lora", "merri", "mont", "source"].includes(s.fontFamily) ? s.fontFamily : D.fontFamily,
    spacing: ["compact", "normal", "relaxed"].includes(s.spacing) ? s.spacing : D.spacing,
    pageSize: s.pageSize in PAGE_SIZES ? s.pageSize : D.pageSize,
    fontScale: clamp(s.fontScale, 0.85, 1.2, D.fontScale),
    lineHeight: clamp(s.lineHeight, 1.2, 1.9, D.lineHeight),
    margins: ["narrow", "normal", "wide"].includes(s.margins) ? s.margins : D.margins,
    showPageNumbers: typeof s.showPageNumbers === "boolean" ? s.showPageNumbers : D.showPageNumbers,
    showPhoto: typeof s.showPhoto === "boolean" ? s.showPhoto : D.showPhoto,
    sectionOrder: strings(s.sectionOrder),
    hiddenSections: strings(s.hiddenSections),
    sectionTitles:
      s.sectionTitles && typeof s.sectionTitles === "object"
        ? Object.fromEntries(Object.entries(s.sectionTitles).filter(([, v]) => typeof v === "string").map(([k, v]) => [k, (v as string).slice(0, 60)]))
        : {},
  };
}

/** True when the resume is still the untouched sample (so replacing it loses nothing). */
export const isSampleResume = (d: ResumeData) =>
  JSON.stringify(normalizeResume(d)) === JSON.stringify(normalizeResume(DEFAULT_RESUME));

/** True when nothing has been typed yet. */
export const isBlankResume = (d: ResumeData) =>
  JSON.stringify(normalizeResume(d)) === JSON.stringify(normalizeResume(EMPTY_RESUME));

export { newId };
