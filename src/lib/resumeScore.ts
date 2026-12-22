import { ResumeData } from "@/types/resume";

export type ScoreCategory = "skills" | "experience" | "education" | "keywords";

export interface CategoryWeights {
  skills: number;
  experience: number;
  education: number;
  keywords: number;
}

export const DEFAULT_WEIGHTS: CategoryWeights = {
  skills: 25,
  experience: 40,
  education: 15,
  keywords: 20,
};

export const WEIGHTS_STORAGE_KEY = "ats-score-weights-v1";

export function loadWeights(): CategoryWeights {
  try {
    const raw = localStorage.getItem(WEIGHTS_STORAGE_KEY);
    if (!raw) return DEFAULT_WEIGHTS;
    const parsed = JSON.parse(raw);
    return {
      skills: Number(parsed.skills) || 0,
      experience: Number(parsed.experience) || 0,
      education: Number(parsed.education) || 0,
      keywords: Number(parsed.keywords) || 0,
    };
  } catch {
    return DEFAULT_WEIGHTS;
  }
}

export function saveWeights(w: CategoryWeights) {
  try {
    localStorage.setItem(WEIGHTS_STORAGE_KEY, JSON.stringify(w));
  } catch { /* storage unavailable — weights simply are not remembered */ }
}

export interface ScoreCheck {
  label: string;
  pass: boolean;
  category: ScoreCategory;
  weight: number; // relative weight inside the category
  tip?: string;
}

export interface CategoryScore {
  category: ScoreCategory;
  label: string;
  ratio: number; // 0..1
  weight: number; // user-configured weight (as %)
  checks: ScoreCheck[];
}

export interface ScoreResult {
  score: number; // 0-100
  categories: CategoryScore[];
  breakdown: ScoreCheck[]; // flat, for backward compat
}

const CATEGORY_LABEL: Record<ScoreCategory, string> = {
  skills: "Skills",
  experience: "Experience",
  education: "Education",
  keywords: "Keywords & Content",
};

function buildChecks(d: ResumeData): ScoreCheck[] {
  return [
    // Experience
    {
      label: "At least 2 work experiences",
      pass: d.experience.length >= 2,
      category: "experience",
      weight: 3,
      tip: "Add more roles to strengthen your story.",
    },
    {
      label: "Bullets use action verbs",
      pass: d.experience.some((e) =>
        /^\s*(?:[-•*]\s*)?(Led|Built|Designed|Shipped|Drove|Launched|Increased|Reduced|Owned|Created|Delivered|Mentored|Improved|Architected|Managed|Developed|Implemented|Automated|Analy[sz]ed|Coordinated|Optimi[sz]ed|Resolved|Maintained|Configured|Deployed|Trained|Streamlined|Achieved|Established|Supported|Administered|Monitored|Negotiated|Generated|Spearheaded|Migrated|Tested|Organi[sz]ed|Planned|Conducted|Collaborated|Handled|Prepared|Provided|Installed|Troubleshot)\b/im.test(
          e.description
        )
      ),
      category: "experience",
      weight: 2,
      tip: "Start bullets with strong verbs (Led, Shipped, Increased…).",
    },
    {
      label: "Quantified achievements (numbers/%)",
      pass: d.experience.some((e) => /\d+%|\d+x|\$\d|\d{2,}/.test(e.description)),
      category: "experience",
      weight: 3,
      tip: "Add metrics like %, $, or counts to bullets.",
    },
    {
      label: "Job title set",
      pass: !!d.personal.jobTitle,
      category: "experience",
      weight: 1,
      tip: "Set a target job title for ATS matching.",
    },
    // Skills
    {
      label: "8+ relevant skills",
      pass: d.skills.technical.length + d.skills.soft.length >= 8,
      category: "skills",
      weight: 3,
      tip: "Add more job-relevant skills (technical + soft).",
    },
    {
      label: "Technical skills listed",
      pass: d.skills.technical.length >= 4,
      category: "skills",
      weight: 2,
      tip: "Include at least 4 technical skills.",
    },
    {
      label: "Soft skills listed",
      pass: d.skills.soft.length >= 2,
      category: "skills",
      weight: 1,
      tip: "Add a couple of soft skills.",
    },
    // Education
    {
      label: "Education listed",
      pass: d.education.length >= 1,
      category: "education",
      weight: 3,
      tip: "Add at least one education entry.",
    },
    {
      label: "Certifications or projects present",
      pass: (d.certifications?.length || 0) >= 1 || (d.projects?.length || 0) >= 1,
      category: "education",
      weight: 1,
      tip: "Add a certification or a notable project.",
    },
    // Keywords / Content
    {
      label: "Contact info complete",
      pass: !!(d.personal.fullName && d.personal.email && d.personal.phone),
      category: "keywords",
      weight: 2,
      tip: "Add full name, email, and phone.",
    },
    {
      label: "Professional summary (40+ words)",
      pass: (d.summary || "").trim().split(/\s+/).filter(Boolean).length >= 40,
      category: "keywords",
      weight: 3,
      tip: "Write a 3–4 sentence summary highlighting impact.",
    },
    {
      label: "LinkedIn / portfolio link",
      pass: !!(d.personal.linkedin || d.personal.website),
      category: "keywords",
      weight: 1,
      tip: "Add a LinkedIn or portfolio URL.",
    },
    {
      label: "Dates on every job and degree",
      pass:
        d.experience.every((e) => e.startDate.trim() && (e.current || e.endDate.trim())) &&
        d.education.every((e) => e.endDate.trim() || e.startDate.trim()) &&
        d.experience.length + d.education.length > 0,
      category: "keywords",
      weight: 1,
      tip: "Add start and end dates so hiring systems can read your timeline.",
    },
    {
      label: "No filler words",
      pass: !/\b(responsible for|duties included|hard worker|team player)\b/i.test(
        d.summary + " " + d.experience.map((e) => e.description).join(" ")
      ),
      category: "keywords",
      weight: 1,
      tip: "Replace generic filler with specific accomplishments.",
    },
  ];
}

export function computeScore(
  d: ResumeData,
  weights: CategoryWeights = DEFAULT_WEIGHTS
): ScoreResult {
  const checks = buildChecks(d);
  const categories: CategoryScore[] = (["skills", "experience", "education", "keywords"] as ScoreCategory[]).map(
    (cat) => {
      const catChecks = checks.filter((c) => c.category === cat);
      const total = catChecks.reduce((a, c) => a + c.weight, 0) || 1;
      const got = catChecks.reduce((a, c) => a + (c.pass ? c.weight : 0), 0);
      return {
        category: cat,
        label: CATEGORY_LABEL[cat],
        ratio: got / total,
        weight: Math.max(0, weights[cat] || 0),
        checks: catChecks,
      };
    }
  );

  const totalW = categories.reduce((a, c) => a + c.weight, 0);
  const score = totalW === 0 ? 0 : Math.round(
    categories.reduce((a, c) => a + c.ratio * c.weight, 0) / totalW * 100
  );

  return { score, categories, breakdown: checks };
}

export function keywordMatch(d: ResumeData, jobDescription: string) {
  if (!jobDescription.trim()) return { matched: [], missing: [], coverage: 0 };
  const stop = new Set([
    "the","and","for","with","you","your","our","are","will","that","this","from","have","has","was","were","but","not","any","all","can","into","their","they","them","its","also","more","than","who","what","when","where","why","how","a","an","of","to","in","on","at","by","is","be","or","as","we","us","it",
  ]);
  const words = jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w));
  const freq: Record<string, number> = {};
  words.forEach((w) => (freq[w] = (freq[w] || 0) + 1));
  const top = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([w]) => w);

  const resumeText = (
    d.summary +
    " " +
    [...d.skills.technical, ...d.skills.soft].join(" ") +
    " " +
    (d.projects || []).map((p) => `${p.name} ${p.techStack} ${p.description}`).join(" ") +
    " " +
    d.experience.map((e) => `${e.title} ${e.company} ${e.description}`).join(" ") +
    " " +
    d.personal.jobTitle +
    " " +
    (d.certifications || []).map((c) => c.name).join(" ") +
    " " +
    (d.customSections || []).map((s) => s.items.map((it) => `${it.title} ${it.subtitle} ${it.description}`).join(" ")).join(" ")
  ).toLowerCase();

  const matched = top.filter((w) => resumeText.includes(w));
  const missing = top.filter((w) => !resumeText.includes(w));
  return { matched, missing, coverage: top.length ? Math.round((matched.length / top.length) * 100) : 0 };
}
