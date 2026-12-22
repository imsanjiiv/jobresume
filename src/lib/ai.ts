import { supabase } from "@/integrations/supabase/client";
import { ResumeData } from "@/types/resume";
import { BankMode, bankSuggestion } from "@/lib/suggestionBank";

export type AIMode = "summary" | "objective" | "bullets" | "skills" | "improve" | "tailor" | "parse";

const FALLBACK = "AI help is unavailable right now. You can keep editing by hand.";

/** Ask the AI writing helper. Always rejects with a message that is safe to show the user. */
export async function callAI(payload: {
  mode: AIMode;
  jobTitle?: string;
  experience?: string;
  summary?: string;
  context?: string;
  resume?: string;
  jobDescription?: string;
  rawText?: string;
}): Promise<string> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error("You're offline. AI help needs an internet connection — everything else still works.");
  }
  let data: unknown;
  let error: any;
  try {
    ({ data, error } = await supabase.functions.invoke("ai-resume", { body: payload }));
  } catch {
    throw new Error(FALLBACK);
  }
  if (error) {
    // Non-2xx responses carry our own friendly message in the body.
    let message = "";
    try {
      const body = await error.context?.json?.();
      if (body && typeof body.error === "string") message = body.error;
    } catch { /* body was not JSON */ }
    throw new Error(message || FALLBACK);
  }
  const d = data as { content?: string; error?: string } | null;
  if (d?.error) throw new Error(d.error);
  const content = (d?.content || "").trim();
  if (!content) throw new Error("The AI returned an empty answer. Please try again.");
  return content;
}

const attempts = new Map<string, number>();

/**
 * Writing suggestion for a job title. The built-in bank answers first (no AI call,
 * a new variant on each request); the AI service is asked only when the bank has
 * nothing for this title.
 */
export async function suggest(
  mode: BankMode,
  jobTitle: string,
  data: ResumeData,
  fallback: () => Promise<string>,
  pauseMs = 650 + Math.random() * 500,
): Promise<string> {
  const key = `${mode}|${jobTitle.trim().toLowerCase()}`;
  const attempt = attempts.get(key) ?? 0;
  const text = bankSuggestion(mode, jobTitle, data, attempt);
  if (!text) return fallback();
  attempts.set(key, attempt + 1);
  // A short pause so the suggestion window does not flash open and shut its loading state.
  if (pauseMs > 0) await new Promise((r) => setTimeout(r, pauseMs));
  return text;
}

/** The facts the AI is allowed to use when writing a summary or objective. */
export function resumeFacts(d: ResumeData): string {
  const parts = [
    ...d.experience.map((e) => `${e.title}${e.company ? ` at ${e.company}` : ""}${e.description ? `: ${e.description.replace(/\n/g, "; ")}` : ""}`),
    ...d.education.map((e) => `${e.degree}${e.school ? `, ${e.school}` : ""}`),
    ...d.projects.map((p) => `Project: ${p.name}${p.techStack ? ` (${p.techStack})` : ""}`),
    d.skills.technical.length ? `Skills: ${d.skills.technical.join(", ")}` : "",
    ...d.certifications.map((c) => `Certification: ${c.name}`),
  ].filter(Boolean);
  return parts.join("\n").slice(0, 3000);
}

/** Plain-text version of the whole resume, for job-description matching. */
export function resumeText(d: ResumeData): string {
  return [
    d.personal.jobTitle,
    d.summary,
    resumeFacts(d),
    d.skills.soft.join(", "),
    ...d.customSections.flatMap((s) => [s.title, ...s.items.map((it) => `${it.title} ${it.subtitle} ${it.description}`)]),
  ].filter(Boolean).join("\n").slice(0, 8000);
}
