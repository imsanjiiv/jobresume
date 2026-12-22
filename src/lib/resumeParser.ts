import { DEFAULT_RESUME, ResumeData } from "@/types/resume";
import { supabase } from "@/integrations/supabase/client";
import { normalizeResume } from "@/lib/resumeData";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// ---------- Text extraction ----------

let pdfjsPromise: Promise<any> | null = null;
async function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs: any = await import("pdfjs-dist");
      // The worker file is bundled with the app ("?url"), so PDF reading never depends on another website.
      pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
      return pdfjs;
    })();
    // A failed load must not be remembered, or every later upload would fail too.
    pdfjsPromise.catch(() => { pdfjsPromise = null; });
  }
  return pdfjsPromise;
}

async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await loadPdfjs();
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let text = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    // Keep line breaks: section detection depends on headings sitting on their own line.
    const line = content.items.map((it: any) => (it.str || "") + (it.hasEOL ? "\n" : " ")).join("");
    text += line + "\n";
  }
  return text;
}

async function extractDocxText(file: File): Promise<string> {
  const mammoth: any = await import("mammoth/mammoth.browser.js");
  const buf = await file.arrayBuffer();
  const lib = mammoth.default || mammoth;
  const res = await lib.extractRawText({ arrayBuffer: buf });
  return res.value || "";
}

const READ_TIMEOUT_MS = 45_000;

/** Fail instead of waiting forever when a damaged file makes the reader hang. */
function withTimeout<T>(work: Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timed out")), READ_TIMEOUT_MS);
    work.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

/** True when the first bytes match the type the file name claims (PDF: "%PDF-", Word: a zip archive). */
export function looksLikeType(head: Uint8Array, kind: "pdf" | "docx"): boolean {
  if (kind === "docx") return head[0] === 0x50 && head[1] === 0x4b;
  const marker = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
  for (let i = 0; i + marker.length <= head.length; i++) {
    if (marker.every((b, j) => head[i + j] === b)) return true;
  }
  return false;
}
const firstBytes = async (file: File) => new Uint8Array(await file.slice(0, 1024).arrayBuffer());

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  try {
    if (name.endsWith(".pdf")) {
      if (!looksLikeType(await firstBytes(file), "pdf")) throw new Error("not a PDF");
      return await withTimeout(extractPdfText(file));
    }
    if (name.endsWith(".docx")) {
      if (!looksLikeType(await firstBytes(file), "docx")) throw new Error("not a Word file");
      return await withTimeout(extractDocxText(file));
    }
  } catch (e: any) {
    console.warn("Text extraction failed:", e?.message || e);
    throw new Error(
      name.endsWith(".pdf")
        ? "Couldn't read this PDF. Try re-exporting as a text-based PDF (not a scan)."
        : "Couldn't read this DOCX file.",
    );
  }
  throw new Error("Unsupported file type. Upload a .pdf or .docx.");
}

// ---------- Heuristic parse ----------

const SECTION_HEADS = [
  "summary", "profile", "objective", "about",
  "experience", "work experience", "employment", "professional experience", "work history",
  "education", "academic", "academics",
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

  const fullName = lines.find(
    (l) => l.length < 60 && !/@|\d{3}/.test(l) && /^[A-Za-z][A-Za-z .'-]+$/.test(l),
  ) || "";

  const sections: Record<string, string[]> = {};
  let current = "_head";
  sections[current] = [];
  for (const line of lines) {
    const lower = line.toLowerCase().replace(/[:•·-]/g, "").trim();
    const match = SECTION_HEADS.find((h) => lower === h || lower.startsWith(h + " "));
    if (match && line.length < 40) {
      current = match;
      sections[current] = sections[current] || [];
    } else {
      sections[current].push(line);
    }
  }

  const summary = (sections["summary"] || sections["profile"] || sections["objective"] || sections["about"] || []).join(" ").slice(0, 800);
  const experienceText = (sections["experience"] || sections["work experience"] || sections["employment"] || sections["professional experience"] || sections["work history"] || []).join("\n");
  const educationText = (sections["education"] || sections["academic"] || sections["academics"] || []).join("\n");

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
    experience: experienceText
      ? [{ id: "e1", title: "", company: "", location: "", startDate: "", endDate: "", current: false, description: experienceText }]
      : [],
    education: educationText
      ? [{ id: "ed1", degree: "", school: "", location: "", startDate: "", endDate: "", description: educationText }]
      : [],
    projects: [],
    certifications: [],
    skills: { technical, soft: [] },
    customSections: [],
  };
}

// ---------- AI structuring pass ----------

function extractJsonBlock(content: string): any | null {
  if (!content) return null;
  // Strip markdown fences
  const s = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
  try {
    return JSON.parse(s);
  } catch { /* not pure JSON — try to find the object inside */ }
  // Find largest {...} substring by scanning braces
  const first = s.indexOf("{");
  const last = s.lastIndexOf("}");
  if (first >= 0 && last > first) {
    const candidate = s.slice(first, last + 1);
    try {
      return JSON.parse(candidate);
    } catch (e) {
      console.warn("AI JSON parse failed", e, candidate.slice(0, 200));
    }
  }
  return null;
}

async function aiStructure(rawText: string): Promise<ResumeData | null> {
  try {
    const { data, error } = await supabase.functions.invoke("ai-resume", {
      body: { mode: "parse", rawText: rawText.slice(0, 12000) },
    });
    if (error) {
      console.error("ai-resume invoke error", error);
      return null;
    }
    if ((data as any)?.error) {
      console.error("ai-resume returned error", (data as any).error);
      return null;
    }
    const content: string = (data as any)?.content || "";
    const parsed = extractJsonBlock(content);
    if (!parsed) {
      console.warn("ai-resume: no JSON parsed from content", content.slice(0, 300));
      return null;
    }
    return parsed as ResumeData;
  } catch (e) {
    console.warn("AI structuring failed", e);
    return null;
  }
}

function mergeResume(heur: ResumeData, ai: ResumeData | null): ResumeData {
  if (!ai) return normalizeResume(heur);
  const withId = <T extends { id?: string }>(arr: T[] | undefined, prefix: string): any[] =>
    Array.isArray(arr) ? arr.map((it, i) => ({ ...it, id: it.id || `${prefix}${i + 1}` })) : [];
  return normalizeResume({
    ...heur,
    ...ai,
    personal: { ...DEFAULT_RESUME.personal, ...heur.personal, ...(ai.personal || {}) },
    summary: ai.summary || heur.summary || "",
    experience: withId(ai.experience?.length ? ai.experience : heur.experience, "e"),
    education: withId(ai.education?.length ? ai.education : heur.education, "ed"),
    projects: withId(ai.projects, "p"),
    certifications: withId(ai.certifications, "c"),
    skills: {
      technical: ai.skills?.technical?.length ? ai.skills.technical : heur.skills.technical,
      soft: ai.skills?.soft?.length ? ai.skills.soft : [],
    },
    customSections: Array.isArray((ai as any).customSections) ? (ai as any).customSections : [],
  });
}

export async function parseResumeFile(file: File): Promise<{ data: ResumeData; usedAI: boolean }> {
  if (file.size > 5 * 1024 * 1024) throw new Error("File too large. Max 5 MB.");
  const raw = await extractTextFromFile(file);
  if (!raw || raw.trim().length < 30) {
    throw new Error("Couldn't find text in this file. If it's a scanned PDF, try a text-based export.");
  }
  const heur = heuristicParse(raw);
  const ai = await aiStructure(raw);
  return { data: mergeResume(heur, ai), usedAI: !!ai };
}
