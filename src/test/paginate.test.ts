import { describe, it, expect } from "vitest";
import { paginate, splitPoints } from "@/lib/paginate";

const page = () => 100;

describe("paginate", () => {
  it("keeps everything on one page when it fits", () => {
    expect(paginate([30, 30, 30], [false, false, false], page)).toEqual([[0, 1, 2]]);
  });

  it("starts a new page instead of cutting a block", () => {
    expect(paginate([60, 60, 60], [false, false, false], page)).toEqual([[0], [1], [2]]);
  });

  it("moves a heading to the next page with the block that follows it", () => {
    // 0: body 80, 1: heading 15 (keep), 2: body 30 → heading must not be left alone at the bottom
    expect(paginate([80, 15, 30], [false, true, false], page)).toEqual([[0], [1, 2]]);
  });

  it("continues a long section over as many pages as it needs", () => {
    const heights = Array(10).fill(40);
    const pages = paginate(heights, heights.map(() => false), page);
    expect(pages).toEqual([[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]]);
  });

  it("gives the first page less room when a banner takes space", () => {
    expect(paginate([50, 50], [false, false], (p) => (p === 0 ? 60 : 100))).toEqual([[0], [1]]);
  });

  it("never returns an empty page, even for a block taller than a page", () => {
    const pages = paginate([150, 20], [false, false], page);
    expect(pages).toEqual([[0], [1]]);
    expect(pages.every((p) => p.length > 0)).toBe(true);
  });

  it("places every block exactly once", () => {
    const heights = [12, 40, 33, 90, 5, 61, 18, 77];
    const keep = [true, false, true, false, true, true, false, false];
    expect(paginate(heights, keep, page).flat()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
});

describe("splitPoints (a block taller than one page)", () => {
  it("cuts between lines, never through one", () => {
    // Three lines of 20px with 4px gaps in a 68px block.
    const rows = [{ top: 0, bottom: 20 }, { top: 24, bottom: 44 }, { top: 48, bottom: 68 }];
    expect(splitPoints(rows, 68)).toEqual([0, 22, 46, 68]);
  });

  it("treats rectangles on the same line as one line", () => {
    const rows = [{ top: 0, bottom: 20 }, { top: 2, bottom: 18 }, { top: 30, bottom: 50 }];
    expect(splitPoints(rows, 50)).toEqual([0, 25, 50]);
  });

  it("returns the whole block when there is nothing to cut between", () => {
    expect(splitPoints([{ top: 0, bottom: 2000 }], 2000)).toEqual([0, 2000]);
    expect(splitPoints([], 500)).toEqual([0, 500]);
  });

  it("lets a 3000px paragraph flow over several pages with nothing lost", () => {
    const line = 20;
    const rows = Array.from({ length: 150 }, (_, i) => ({ top: i * line, bottom: i * line + 18 }));
    const cuts = splitPoints(rows, 3000);
    const heights = cuts.slice(1).map((c, i) => c - cuts[i]);
    const pages = paginate(heights, heights.map(() => false), () => 1000);
    expect(pages.length).toBeGreaterThanOrEqual(3);
    expect(pages.length).toBeLessThanOrEqual(4);
    expect(pages.flat()).toHaveLength(heights.length); // every line placed exactly once
    pages.forEach((p) => expect(p.reduce((a, k) => a + heights[k], 0)).toBeLessThanOrEqual(1000));
  });
});
