import { ResumeData } from "@/types/resume";

export type StepId =
  | "personal" | "summary" | "experience" | "education" | "projects" | "skills" | "certifications" | "more";

export interface CompletionItem {
  id: string;
  label: string;
  /** What to do when it is missing. */
  hint: string;
  step: StepId;
  weight: number;
  done: boolean;
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const has = (s: string | undefined) => !!s && s.trim().length > 0;

/**
 * How complete the resume really is, from what has been typed — never from which step is open.
 * Only essentials count. Work experience is not required: a project or an internship counts just as much,
 * so someone with no job history can still reach 100% without inventing one.
 */
export function resumeCompletion(d: ResumeData): { percent: number; items: CompletionItem[]; done: number; total: number } {
  const p = d.personal;
  const background =
    d.experience.some((e) => has(e.title) && (has(e.company) || has(e.description))) ||
    d.projects.some((x) => has(x.name) && has(x.description)) ||
    d.customSections.some((s) => s.items.some((it) => has(it.title)));
  const items: CompletionItem[] = [
    { id: "name", label: "Your name", hint: "Add your full name", step: "personal", weight: 10, done: has(p.fullName) },
    { id: "contact", label: "Email or phone", hint: "Add an email address or phone number", step: "personal", weight: 10, done: has(p.email) || has(p.phone) },
    { id: "title", label: "Job title", hint: "Add the job title you are applying for", step: "personal", weight: 5, done: has(p.jobTitle) },
    { id: "summary", label: "Summary or objective", hint: "Write a short summary or career objective", step: "summary", weight: 15, done: words(d.summary) >= 20 },
    { id: "education", label: "Education", hint: "Add your education", step: "education", weight: 20, done: d.education.some((e) => has(e.degree) && has(e.school)) },
    { id: "skills", label: "Five or more skills", hint: "List at least five skills you have", step: "skills", weight: 15, done: d.skills.technical.length + d.skills.soft.length >= 5 },
    { id: "background", label: "A job, project or internship", hint: "Add a job, a project or an internship you did", step: "experience", weight: 25, done: background },
  ];
  const total = items.reduce((a, i) => a + i.weight, 0);
  const got = items.reduce((a, i) => a + (i.done ? i.weight : 0), 0);
  return { percent: Math.round((got / total) * 100), items, done: items.filter((i) => i.done).length, total: items.length };
}

export type StepState = "done" | "started" | "empty";

/** Whether each editor step has content, for the section list. */
export function stepStates(d: ResumeData): Record<StepId, StepState> {
  const p = d.personal;
  const state = (done: boolean, started: boolean): StepState => (done ? "done" : started ? "started" : "empty");
  const skills = d.skills.technical.length + d.skills.soft.length;
  return {
    personal: state(has(p.fullName) && (has(p.email) || has(p.phone)), Object.values(p).some((v) => has(v as string))),
    summary: state(words(d.summary) >= 20, has(d.summary)),
    experience: state(d.experience.some((e) => has(e.title) && has(e.company)), d.experience.length > 0),
    education: state(d.education.some((e) => has(e.degree) && has(e.school)), d.education.length > 0),
    projects: state(d.projects.some((x) => has(x.name)), d.projects.length > 0),
    skills: state(skills >= 5, skills > 0),
    certifications: state(d.certifications.some((c) => has(c.name)), d.certifications.length > 0),
    more: state(d.customSections.some((s) => s.items.some((it) => has(it.title))), d.customSections.length > 0),
  };
}
