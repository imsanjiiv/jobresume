import { Award, Briefcase, FileText, FolderGit2, GraduationCap, LayoutList, LucideIcon, User, Wrench } from "lucide-react";
import type { StepId } from "@/lib/resumeCompletion";

export interface StepInfo {
  id: StepId;
  label: string;
  /** Short name for narrow places. */
  short: string;
  icon: LucideIcon;
  hint: string;
  /** A resume is fine without it. */
  optional?: boolean;
}

/** The editor's sections, in the order they are filled in. */
export const STEPS: StepInfo[] = [
  { id: "personal", label: "Personal Details", short: "Personal", icon: User, hint: "Your name and how employers can reach you." },
  { id: "summary", label: "Professional Summary", short: "Summary", icon: FileText, hint: "A short introduction at the top of your resume." },
  { id: "experience", label: "Work Experience", short: "Experience", icon: Briefcase, hint: "Jobs you have held, newest first.", optional: true },
  { id: "education", label: "Education", short: "Education", icon: GraduationCap, hint: "Degrees, diplomas and schooling, newest first." },
  { id: "projects", label: "Projects", short: "Projects", icon: FolderGit2, hint: "Work you built or led, at college, at work or on your own.", optional: true },
  { id: "skills", label: "Skills", short: "Skills", icon: Wrench, hint: "Tools and strengths that match the job." },
  { id: "certifications", label: "Certifications", short: "Certs", icon: Award, hint: "Courses and certificates you have completed.", optional: true },
  { id: "more", label: "More Sections", short: "More", icon: LayoutList, hint: "Achievements, internships, awards, languages and anything else.", optional: true },
];
