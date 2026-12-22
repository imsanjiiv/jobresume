import { describe, expect, it } from "vitest";
import { resumeCompletion, stepStates } from "@/lib/resumeCompletion";
import { computeScore } from "@/lib/resumeScore";
import { normalizeResume } from "@/lib/resumeData";
import { DEFAULT_RESUME, EMPTY_RESUME, ResumeData } from "@/types/resume";

const fresher: ResumeData = normalizeResume({
  personal: { fullName: "Meera Iyer", jobTitle: "Graduate Trainee", email: "meera@example.com", phone: "+91 98200 11223" },
  summary:
    "Recent commerce graduate looking for an entry level accounts role where I can apply my knowledge of bookkeeping, taxation and spreadsheets while learning from an experienced finance team and growing into a dependable analyst.",
  experience: [],
  education: [{ id: "ed1", degree: "B.Com", school: "Pune University", startDate: "2021-07", endDate: "2024-05" }],
  projects: [{ id: "p1", name: "College fest accounts", description: "Managed a budget of 200000 rupees for the annual college fest" }],
  skills: { technical: ["Tally", "Excel", "GST filing", "Bookkeeping"], soft: ["Teamwork", "Communication"] },
});

describe("resume completeness", () => {
  it("is 0% for a blank resume and 100% for the full sample", () => {
    expect(resumeCompletion(normalizeResume(EMPTY_RESUME)).percent).toBe(0);
    expect(resumeCompletion(normalizeResume(DEFAULT_RESUME)).percent).toBe(100);
  });

  it("comes from the content only: the same resume gives the same figure whatever step is open", () => {
    const partial = normalizeResume({ ...EMPTY_RESUME, personal: { ...EMPTY_RESUME.personal, fullName: "Jane Doe", email: "jane@example.com" } });
    const r = resumeCompletion(partial);
    expect(r.percent).toBe(20); // name 10 + contact 10 of 100
    expect(r.done).toBe(2);
    expect(r.items.find((i) => i.id === "summary")?.done).toBe(false);
  });

  it("does not require work experience: a fresher with a project reaches 100%", () => {
    expect(fresher.experience).toHaveLength(0);
    expect(resumeCompletion(fresher).percent).toBe(100);
  });

  it("does not count optional sections", () => {
    const withoutOptional = normalizeResume({ ...DEFAULT_RESUME, certifications: [], customSections: [] });
    expect(resumeCompletion(withoutOptional).percent).toBe(100);
  });

  it("reports which editor steps have content", () => {
    const s = stepStates(fresher);
    expect(s.experience).toBe("empty");
    expect(s.projects).toBe("done");
    expect(s.education).toBe("done");
  });
});

describe("ATS estimate for someone without work history", () => {
  it("does not ask a fresher to add jobs they never had", () => {
    const result = computeScore(fresher);
    const labels = result.breakdown.map((c) => `${c.label} ${c.tip ?? ""}`).join(" ");
    expect(labels).not.toMatch(/at least 2 work experiences/i);
    const background = result.breakdown.find((c) => c.label === "A job, internship or project is listed");
    expect(background?.pass).toBe(true);
    expect(result.categories.find((c) => c.category === "experience")?.ratio).toBe(1);
  });

  it("scores a complete fresher resume as strong", () => {
    expect(computeScore(fresher).score).toBeGreaterThanOrEqual(80);
  });

  it("still marks a resume with no job, project or internship as missing background", () => {
    const none = normalizeResume({ ...fresher, projects: [] });
    expect(computeScore(none).breakdown.find((c) => c.label === "A job, internship or project is listed")?.pass).toBe(false);
  });
});
