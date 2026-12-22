import { KEY_DATA, loadResume } from "@/store/resumeStore";
import { isBlankResume, isSampleResume } from "@/lib/resumeData";
import { ResumeData } from "@/types/resume";

/** True when this browser has stored a resume at all (even the untouched sample). */
export function hasStoredResume(): boolean {
  try {
    return !!localStorage.getItem(KEY_DATA);
  } catch {
    return false;
  }
}

/** The person's own resume, or null when there is none yet (nothing saved, the sample, or a blank one). */
export function loadOwnDraft(): ResumeData | null {
  if (!hasStoredResume()) return null;
  const { data } = loadResume();
  return isSampleResume(data) || isBlankResume(data) ? null : data;
}
