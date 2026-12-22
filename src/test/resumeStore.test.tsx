import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useResumeStore } from "@/store/resumeStore";

const type = (r: { current: ReturnType<typeof useResumeStore> }, name: string) =>
  act(() => r.current.setData((d) => ({ ...d, personal: { ...d.personal, fullName: name } })));

describe("undo history", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("does not turn a long stretch of steady typing into a single undo step", () => {
    const { result } = renderHook(() => useResumeStore());
    // 20 keystrokes, one every 300 ms: never a pause long enough to end the step on its own.
    for (let i = 1; i <= 20; i++) {
      type(result, "x".repeat(i));
      act(() => { vi.advanceTimersByTime(300); });
    }
    act(() => result.current.undo());
    // One Undo takes back the last few seconds of typing, not all of it.
    expect(result.current.data.personal.fullName).toMatch(/^x{8,19}$/);
  });

  it("gives deleting an entry its own undo step, even straight after typing", () => {
    const { result } = renderHook(() => useResumeStore());
    const before = result.current.data.experience.length;
    type(result, "Typed Name");
    act(() => result.current.setData((d) => ({ ...d, experience: d.experience.slice(1) })));
    expect(result.current.data.experience.length).toBe(before - 1);
    act(() => result.current.undo());
    expect(result.current.data.experience.length).toBe(before);
    expect(result.current.data.personal.fullName).toBe("Typed Name");
  });

  it("gives a style choice its own undo step", () => {
    const { result } = renderHook(() => useResumeStore());
    type(result, "Typed Name");
    act(() => result.current.setSettings((s) => ({ ...s, template: "sidebar" })));
    act(() => result.current.undo());
    expect(result.current.settings.template).toBe("modern");
    expect(result.current.data.personal.fullName).toBe("Typed Name");
  });
});
