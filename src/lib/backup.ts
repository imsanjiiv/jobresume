import { ResumeData, ResumeSettings } from "@/types/resume";
import { normalizeResume, normalizeSettings } from "@/lib/resumeData";

const APP = "job-resume";

/** The backup file: plain JSON holding the resume and its style settings. */
export function serializeBackup(data: ResumeData, settings: ResumeSettings): string {
  return JSON.stringify({ app: APP, version: 2, exportedAt: new Date().toISOString(), data, settings }, null, 2);
}

/**
 * Read a backup file. Accepts files from earlier versions of the app ({ data, settings })
 * and rejects anything that is not a resume, with a message that can be shown as-is.
 */
export function parseBackup(text: string): { data: ResumeData; settings: ResumeSettings | null } {
  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file isn't a resume backup (it could not be read).");
  }
  const raw = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed.data ?? parsed : null;
  if (!raw || typeof raw !== "object" || typeof raw.personal !== "object" || raw.personal === null) {
    throw new Error("That file isn't a resume backup from this app.");
  }
  return {
    data: normalizeResume(raw),
    settings: parsed.settings && typeof parsed.settings === "object" ? normalizeSettings(parsed.settings) : null,
  };
}
