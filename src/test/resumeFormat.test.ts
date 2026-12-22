import { describe, it, expect } from "vitest";
import { bullets, dateRange, exportFileName, fieldError, formatDate, moveById, resolveSectionOrder, toHref } from "@/lib/resumeFormat";
import { EMPTY_RESUME } from "@/types/resume";

describe("dates", () => {
  it("formats YYYY-MM and leaves anything else as typed", () => {
    expect(formatDate("2022-03")).toBe("Mar 2022");
    expect(formatDate("2022")).toBe("2022");
    expect(formatDate("04-Aug-2001")).toBe("04-Aug-2001");
    expect(formatDate("2022-13")).toBe("2022");
    expect(formatDate("")).toBe("");
  });
  it("shows Present for a current job", () => {
    expect(dateRange("2022-03", "", true)).toBe("Mar 2022 – Present");
    expect(dateRange("", "", false)).toBe("");
  });
});

describe("bullets", () => {
  it("drops blank lines and typed bullet markers", () => {
    expect(bullets("- Led a team\n\n• Shipped v2\n3. Cut costs 20%")).toEqual(["Led a team", "Shipped v2", "Cut costs 20%"]);
  });
});

describe("links and validation", () => {
  it("builds hrefs only for link-shaped values", () => {
    expect(toHref("email", "a@b.co")).toBe("mailto:a@b.co");
    expect(toHref("url", "linkedin.com/in/me")).toBe("https://linkedin.com/in/me");
    expect(toHref("url", "javascript:alert(1)")).toBeUndefined();
    expect(toHref("email", "not an email")).toBeUndefined();
  });
  it("allows blank fields and flags bad ones", () => {
    expect(fieldError.email("")).toBe("");
    expect(fieldError.email("nope")).not.toBe("");
    expect(fieldError.phone("+91 98765 43210")).toBe("");
    expect(fieldError.date("2022-13")).not.toBe("");
    expect(fieldError.range("2022-05", "2021-01")).not.toBe("");
    expect(fieldError.range("2021-01", "2022-05")).toBe("");
  });
});

describe("file name", () => {
  it("is Candidate_Name_Resume", () => {
    expect(exportFileName("Jane  Doe")).toBe("Jane_Doe_Resume");
    expect(exportFileName("")).toBe("Resume");
    expect(exportFileName("../A/B")).toBe("AB_Resume");
  });
});

describe("sections", () => {
  it("uses the user's order and appends sections it does not mention", () => {
    const data = { ...EMPTY_RESUME, customSections: [{ id: "x", title: "Awards", items: [] }] };
    const order = resolveSectionOrder(data, { sectionOrder: ["skills", "summary"] });
    expect(order.slice(0, 2)).toEqual(["skills", "summary"]);
    expect(order).toContain("custom:x");
    expect(new Set(order).size).toBe(order.length);
  });
  it("moves only the chosen entry", () => {
    const list = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(moveById(list, "c", -1).map((x) => x.id)).toEqual(["a", "c", "b"]);
    expect(moveById(list, "a", -1)).toBe(list);
  });
});
