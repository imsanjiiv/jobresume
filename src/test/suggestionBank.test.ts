import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: vi.fn() } } }));

import { ROLES, bankSuggestion, findRole } from "@/lib/suggestionBank";
import { suggest } from "@/lib/ai";
import { EMPTY_RESUME } from "@/types/resume";

describe("ready-made suggestions by job title", () => {
  it("picks the most specific role for a title", () => {
    expect(findRole("Senior Frontend Developer")?.id).toBe("frontend");
    expect(findRole("Python Developer")?.id).toBe("backend");
    expect(findRole("Developer")?.id).toBe("software");
    expect(findRole("IT Engineer")?.id).toBe("sysadmin");
    expect(findRole("HR Executive")?.id).toBe("hr");
    expect(findRole("Sales Engineer")?.id).toBe("sales");
    expect(findRole("Astronaut")).toBeNull();
    expect(findRole("")).toBeNull();
  });

  it("writes text for the title without numbers or invented experience", () => {
    for (const mode of ["summary", "objective"] as const) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const text = bankSuggestion(mode, "System Administrator", EMPTY_RESUME, attempt)!;
        expect(text).toContain("System Administrator");
        expect(text).not.toMatch(/\byears?\b|%|\d\+/i);
        expect(text).not.toMatch(/with experience in/);
      }
    }
  });

  it("uses the person's own skills in a summary and skips skills already listed", () => {
    const data = { ...EMPTY_RESUME, skills: { technical: ["Zabbix", "Cisco IOS", "PowerShell", "Linux"], soft: [] } };
    expect(bankSuggestion("summary", "IT Engineer", data)).toContain("Zabbix, Cisco IOS and PowerShell");
    expect(bankSuggestion("skills-technical", "IT Engineer", data)!.split(", ")).not.toContain("Linux");
  });

  it("gives a different set on the next request", () => {
    expect(bankSuggestion("bullets", "Accountant", EMPTY_RESUME, 0)).not.toBe(bankSuggestion("bullets", "Accountant", EMPTY_RESUME, 1));
    expect(bankSuggestion("bullets", "Accountant", EMPTY_RESUME, 0)!.split("\n")).toHaveLength(5);
  });

  it("every role has enough content", () => {
    for (const r of ROLES) {
      expect(r.technical.length, r.id).toBeGreaterThanOrEqual(12);
      expect(r.bullets.length, r.id).toBeGreaterThanOrEqual(7);
      expect(r.bullets.join(" "), r.id).not.toMatch(/\byears?\b|%|\d{2,}/i);
    }
  });

  it("asks the AI service only when the title is not in the bank", async () => {
    const ai = vi.fn().mockResolvedValue("from ai");
    expect(await suggest("summary", "Accountant", EMPTY_RESUME, ai, 0)).toContain("Accountant");
    expect(ai).not.toHaveBeenCalled();
    expect(await suggest("summary", "Astronaut", EMPTY_RESUME, ai, 0)).toBe("from ai");
    expect(ai).toHaveBeenCalledTimes(1);
  });
});
