import { ResumeData } from "@/types/resume";

export interface ScoreResult {
  score: number; // 0-100
  breakdown: { label: string; pass: boolean; weight: number; tip?: string }[];
}

export function computeScore(d: ResumeData): ScoreResult {
  const checks = [
    {
      label: "Contact info complete",
      pass: !!(d.personal.fullName && d.personal.email && d.personal.phone),
      weight: 10,
      tip: "Add full name, email, and phone.",
    },
    {
      label: "Professional summary (40+ words)",
      pass: (d.summary || "").trim().split(/\s+/).filter(Boolean).length >= 40,
      weight: 15,
      tip: "Write a 3–4 sentence summary highlighting impact.",
    },
    {
      label: "At least 2 work experiences",
      pass: d.experience.length >= 2,
      weight: 15,
      tip: "Add more roles to strengthen your story.",
    },
    {
      label: "Bullets use action verbs",
      pass: d.experience.some((e) =>
        /^(Led|Built|Designed|Shipped|Drove|Launched|Increased|Reduced|Owned|Created|Delivered|Mentored|Improved|Architected)/m.test(
          e.description
        )
      ),
      weight: 10,
      tip: "Start bullets with strong verbs (Led, Shipped, Increased…).",
    },
    {
      label: "Quantified achievements (numbers/%)",
      pass: d.experience.some((e) => /\d+%|\d+x|\$\d|\d{2,}/.test(e.description)),
      weight: 15,
      tip: "Add metrics like %, $, or counts to bullets.",
    },
    {
      label: "8+ relevant skills",
      pass: d.skills.technical.length + d.skills.soft.length >= 8,
      weight: 10,
      tip: "Add more job-relevant skills (technical + soft).",
    },
    {
      label: "At least 1 project",
      pass: (d.projects?.length || 0) >= 1,
      weight: 5,
      tip: "Add a notable project with tech stack and impact.",
    },
    {
      label: "Education listed",
      pass: d.education.length >= 1,
      weight: 10,
      tip: "Add at least one education entry.",
    },
    {
      label: "Job title set",
      pass: !!d.personal.jobTitle,
      weight: 5,
      tip: "Set a target job title for ATS matching.",
    },
    {
      label: "LinkedIn / portfolio link",
      pass: !!(d.personal.linkedin || d.personal.website),
      weight: 5,
      tip: "Add a LinkedIn or portfolio URL.",
    },
    {
      label: "No filler words",
      pass: !/\b(responsible for|duties included|hard worker|team player)\b/i.test(
        d.summary + " " + d.experience.map((e) => e.description).join(" ")
      ),
      weight: 5,
      tip: "Replace generic filler with specific accomplishments.",
    },
  ];
  const total = checks.reduce((acc, c) => acc + c.weight, 0);
  const got = checks.reduce((acc, c) => acc + (c.pass ? c.weight : 0), 0);
  return {
    score: Math.round((got / total) * 100),
    breakdown: checks,
  };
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
    d.experience.map((e) => `${e.title} ${e.company} ${e.description}`).join(" ")
  ).toLowerCase();

  const matched = top.filter((w) => resumeText.includes(w));
  const missing = top.filter((w) => !resumeText.includes(w));
  return { matched, missing, coverage: Math.round((matched.length / top.length) * 100) };
}
