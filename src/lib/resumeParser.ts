import { DEFAULT_RESUME, ResumeData } from "@/types/resume";
import { supabase } from "@/integrations/supabase/client";

// ---------- Text extraction ----------

async function extractPdfText(file: File): Promise<string> {
  const pdfjs: any = await import("pdfjs-dist");
  // @ts-ignore vite ?url import
  const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let text = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const line = content.items.map((it: any) => it.str).join(" ");
    text += line + "\n";
  }
  return text;
}

async function extractDocxText(file: File): Promise<string> {
  const mammoth: any = await import("mammoth/mammoth.browser");
  const buf = await file.arrayBuffer();
  const res = await mammoth.extractRawText({ arrayBuffer: buf });
  return res.value || "";
}

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return extractPdfText(file);
  if (name.endsWith(".docx")) return extractDocxText(file);
  throw new Error("Unsupported file type. Upload a .pdf or .docx.");
}

// ---------- Heuristic parse ----------

const SECTION_HEADS = [
  "summary", "profile", "objective", "about",
  "experience", "work experience", "employment", "professional experience",
  "education", "academic",
  "skills", "technical skills", "core competencies",
  "projects",
  "certifications", "certificates", "licenses",
  "languages",
];

function heuristicParse(raw: string): ResumeData {
  const text = raw.replace(/\r/g, "").trim();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] || "";
  const phone = text.match(/(\+?\d[\d\s\-()]{7,}\d)/)?.[0] || "";
  const linkedin = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s]+/i)?.[0] || "";
  const website = text.match(/(?:https?:\/\/)?(?:www\.)?(?!linkedin)[a-z0-9-]+\.(?:com|io|dev|me|net|org|github\.io)[^\s]*/i)?.[0] || "";

  // First non-empty line that isn't an email/phone as a rough name
  const fullName = lines.find(
    (l) => l.length < 60 && !/@|\d{3}/.test(l) && /^[A-Za-z][A-Za-z .'-]+$/.test(l),
  ) || "";

  // Split into sections
  const sections: Record<string, string[]> = {};
  let current = "_head";
  sections[current] = [];
  for (const line of lines) {
    const lower = line.toLowerCase().replace(/[:•·\-]/g, "").trim();
    const match = SECTION_HEADS.find((h) => lower === h || lower.startsWith(h + " "));
    if (match && line.length < 40) {
      current = match;
      sections[current] = sections[current] || [];
    } else {
      sections[current].push(line);
    }
  }

  const summary = (sections["summary"] || sections["profile"] || sections["objective"] || sections["about"] || []).join(" ").slice(0, 800);

  const skillsRaw = (sections["skills"] || sections["technical skills"] || sections["core competencies"] || []).join(", ");
  const technical = skillsRaw.split(/[,•·\n|/]/).map((s) => s.trim()).filter((s) => s && s.length < 40).slice(0, 20);

  return {
    ...DEFAULT_RESUME,
    personal: {
      ...DEFAULT_RESUME.personal,
      fullName: fullName || "",
      jobTitle: "",
      email,
      phone,
      website,
      linkedin,
      location: "",
      dateOfBirth: "",
      gender: "",
      maritalStatus: "",
      languages: "",
    },
    summary,
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    skills: { technical, soft: [] },
  };
}

// ---------- AI structuring pass ----------

async function aiStructure(rawText: string, heuristic: ResumeData): Promise<ResumeData | null> {
  try {
    const { data, error } = await supabase.functions.invoke("ai-resume", {
      body: { mode: "parse", rawText: rawText.slice(0, 12000), heuristic },
    });
    if (error) throw error;
    const content: string = (data as any)?.content || "";
    if (!content) return null;
    // Extract JSON block
    const jsonStr = content.match(/\{[\s\S]*\}/)?.[0];
    if (!jsonStr) return null;
    const parsed = JSON.parse(jsonStr);
    return parsed as ResumeData;
  } catch (e) {
    console.warn("AI structuring failed", e);
    return null;
  }
}

function mergeResume(heur: ResumeData, ai: ResumeData | null): ResumeData {
  if (!ai) return heur;
  const withId = <T extends { id?: string }>(arr: T[] | undefined, prefix: string): any[] =>
    Array.isArray(arr) ? arr.map((it, i) => ({ ...it, id: it.id || `${prefix}${i + 1}` })) : [];
  return {
    ...DEFAULT_RESUME,
    ...heur,
    ...ai,
    personal: { ...DEFAULT_RESUME.personal, ...heur.personal, ...(ai.personal || {}) },
    summary: ai.summary || heur.summary || "",
    experience: withId(ai.experience, "e"),
    education: withId(ai.education, "ed"),
    projects: withId(ai.projects, "p"),
    certifications: withId(ai.certifications, "c"),
    skills: {
      technical: ai.skills?.technical?.length ? ai.skills.technical : heur.skills.technical,
      soft: ai.skills?.soft || [],
    },
  };
}

export async function parseResumeFile(file: File): Promise<{ data: ResumeData; usedAI: boolean }> {
  if (file.size > 5 * 1024 * 1024) throw new Error("File too large. Max 5 MB.");
  const raw = await extractTextFromFile(file);
  if (!raw || raw.trim().length < 30) {
    throw new Error("Couldn't find text in this file. If it's a scanned PDF, try a text-based export.");
  }
  const heur = heuristicParse(raw);
  const ai = await aiStructure(raw, heur);
  return { data: mergeResume(heur, ai), usedAI: !!ai };
}
