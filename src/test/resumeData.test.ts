import { describe, it, expect } from "vitest";
import { normalizeResume, normalizeSettings } from "@/lib/resumeData";
import { parseBackup, serializeBackup } from "@/lib/backup";
import { computeScore, keywordMatch } from "@/lib/resumeScore";
import { DEFAULT_RESUME, DEFAULT_SETTINGS, EMPTY_RESUME } from "@/types/resume";

describe("saved resumes from older versions", () => {
  it("loads a resume saved when skills were a plain list and projects did not exist", () => {
    const old = { personal: { fullName: "Old User", email: "o@x.com" }, summary: "Hi", experience: [], education: [], skills: ["A", "B"], certifications: [] };
    const d = normalizeResume(old);
    expect(d.personal.fullName).toBe("Old User");
    expect(d.skills).toEqual({ technical: ["A", "B"], soft: [] });
    expect(d.projects).toEqual([]);
    expect(d.customSections).toEqual([]);
  });

  it("survives corrupted shapes without throwing", () => {
    for (const bad of [null, 42, "text", [], { experience: "nope", skills: 7, personal: [] }]) {
      const d = normalizeResume(bad);
      expect(Array.isArray(d.experience)).toBe(true);
      expect(typeof d.personal.fullName).toBe("string");
    }
  });

  it("gives duplicate ids unique ids so deleting one entry cannot delete another", () => {
    const d = normalizeResume({ experience: [{ id: "e1", title: "A" }, { id: "e1", title: "B" }, { title: "C" }] });
    const ids = d.experience.map((e) => e.id);
    expect(new Set(ids).size).toBe(3);
    expect(d.experience.filter((e) => e.id !== ids[1]).map((e) => e.title)).toEqual(["A", "C"]);
  });

  it("falls back to safe settings for unknown values", () => {
    const s = normalizeSettings({ template: "does-not-exist", fontScale: 99, accentColor: "red" });
    expect(s.template).toBe(DEFAULT_SETTINGS.template);
    expect(s.fontScale).toBe(1.2);
    expect(s.accentColor).toBe(DEFAULT_SETTINGS.accentColor);
  });
});

describe("backup file", () => {
  it("restores exactly what was saved", () => {
    const data = normalizeResume(DEFAULT_RESUME);
    const back = parseBackup(serializeBackup(data, DEFAULT_SETTINGS));
    expect(back.data).toEqual(data);
    expect(back.settings).toEqual(DEFAULT_SETTINGS);
  });
  it("rejects files that are not a resume backup", () => {
    expect(() => parseBackup("not json")).toThrow();
    expect(() => parseBackup(JSON.stringify({ hello: "world" }))).toThrow();
    expect(() => parseBackup(JSON.stringify([1, 2]))).toThrow();
  });
});

describe("ATS score", () => {
  it("is 0 for an empty resume and higher for the sample — never random", () => {
    const empty = computeScore(normalizeResume(EMPTY_RESUME)).score;
    const sample = computeScore(normalizeResume(DEFAULT_RESUME)).score;
    expect(empty).toBeLessThan(15);
    expect(sample).toBeGreaterThan(80);
    expect(computeScore(normalizeResume(DEFAULT_RESUME)).score).toBe(sample);
  });
  it("reports 0% coverage instead of NaN when the job description has no usable words", () => {
    expect(keywordMatch(normalizeResume(DEFAULT_RESUME), "the and of").coverage).toBe(0);
  });
});

describe("is there a resume to lose?", () => {
  it("treats a blank resume and the sample as nothing to lose, and a typed name as something", async () => {
    const { isBlankResume, isSampleResume } = await import("@/lib/resumeData");
    expect(isBlankResume(EMPTY_RESUME)).toBe(true);
    expect(isSampleResume(DEFAULT_RESUME)).toBe(true);
    const mine = { ...EMPTY_RESUME, personal: { ...EMPTY_RESUME.personal, fullName: "Meera" } };
    expect(isBlankResume(mine)).toBe(false);
    expect(isSampleResume(mine)).toBe(false);
  });
});
