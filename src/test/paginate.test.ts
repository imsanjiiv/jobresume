import { describe, it, expect } from "vitest";
import { paginate } from "@/lib/paginate";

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
