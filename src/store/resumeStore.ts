import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_RESUME, DEFAULT_SETTINGS, EMPTY_RESUME, ResumeData, ResumeSettings } from "@/types/resume";
import { normalizeResume, normalizeSettings } from "@/lib/resumeData";

// Keys are unchanged from earlier releases so resumes saved before this update still load.
export const KEY_DATA = "resume.data.v1";
export const KEY_SETTINGS = "resume.settings.v1";
const KEY_BACKUP = "resume.data.unreadable-backup";

export type SaveStatus = "saved" | "saving" | "error";
type Updater<T> = T | ((prev: T) => T);

/** Read the saved resume. Unreadable data is kept aside (never deleted) and the sample is shown instead. */
export function loadResume(): { data: ResumeData; recovered: boolean } {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY_DATA);
    if (!raw) return { data: normalizeResume(DEFAULT_RESUME), recovered: false };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    return { data: normalizeResume(parsed), recovered: false };
  } catch {
    try {
      if (raw) localStorage.setItem(KEY_BACKUP, raw);
    } catch { /* storage unavailable */ }
    return { data: normalizeResume(DEFAULT_RESUME), recovered: !!raw };
  }
}

export function loadSettings(): ResumeSettings {
  try {
    const raw = localStorage.getItem(KEY_SETTINGS);
    return normalizeSettings(raw ? JSON.parse(raw) : {});
  } catch {
    return normalizeSettings({});
  }
}

/** Save immediately. Returns false when the browser refuses (storage full or blocked). */
export function persist(data: ResumeData, settings: ResumeSettings): boolean {
  try {
    localStorage.setItem(KEY_DATA, JSON.stringify(data));
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

const HISTORY_LIMIT = 100;
const COALESCE_MS = 700;

export function useResumeStore() {
  const [initial] = useState(loadResume);
  const [data, setDataState] = useState<ResumeData>(initial.data);
  const [settings, setSettingsState] = useState<ResumeSettings>(loadSettings);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [history, setHistory] = useState({ past: 0, future: 0 });

  const latest = useRef({ data, settings });
  latest.current = { data, settings };
  const past = useRef<{ data: ResumeData; settings: ResumeSettings }[]>([]);
  const future = useRef<{ data: ResumeData; settings: ResumeSettings }[]>([]);
  const lastPush = useRef(0);
  const dirty = useRef(false);

  /** Record the current state for undo. Rapid edits (typing) collapse into one step. */
  const snapshot = useCallback(() => {
    const now = Date.now();
    if (now - lastPush.current > COALESCE_MS || past.current.length === 0) {
      past.current.push(latest.current);
      if (past.current.length > HISTORY_LIMIT) past.current.shift();
    }
    lastPush.current = now;
    future.current = [];
    setHistory({ past: past.current.length, future: 0 });
  }, []);

  const setData = useCallback((u: Updater<ResumeData>) => {
    snapshot();
    setDataState((prev) => (typeof u === "function" ? (u as (p: ResumeData) => ResumeData)(prev) : u));
  }, [snapshot]);

  const setSettings = useCallback((u: Updater<ResumeSettings>) => {
    snapshot();
    setSettingsState((prev) => (typeof u === "function" ? (u as (p: ResumeSettings) => ResumeSettings)(prev) : u));
  }, [snapshot]);

  const travel = useCallback((from: typeof past, to: typeof past) => {
    const target = from.current.pop();
    if (!target) return;
    to.current.push(latest.current);
    lastPush.current = 0;
    setDataState(target.data);
    setSettingsState(target.settings);
    setHistory({ past: past.current.length, future: future.current.length });
  }, []);
  const undo = useCallback(() => travel(past, future), [travel]);
  const redo = useCallback(() => travel(future, past), [travel]);

  // Autosave (debounced) + flush when the tab is hidden or the page is left.
  const flush = useCallback(() => {
    if (!dirty.current) return;
    dirty.current = false;
    setStatus(persist(latest.current.data, latest.current.settings) ? "saved" : "error");
  }, []);

  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    dirty.current = true;
    setStatus("saving");
    const t = setTimeout(flush, 400);
    return () => clearTimeout(t);
  }, [data, settings, flush]);

  useEffect(() => {
    const onHide = () => flush();
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onHide);
      flush(); // leaving the builder inside the app must not drop the last edit
    };
  }, [flush]);

  /** Replace the resume content. Undo brings the previous resume back. */
  const replaceResume = useCallback((next: ResumeData) => {
    lastPush.current = 0;
    setData(normalizeResume(next));
  }, [setData]);

  const resetFormatting = useCallback(() => {
    lastPush.current = 0;
    setSettings((s) => ({ ...DEFAULT_SETTINGS, template: s.template }));
  }, [setSettings]);

  /** Erase everything this app stored in the browser and start blank. */
  const clearStoredData = useCallback(() => {
    try {
      [KEY_DATA, KEY_SETTINGS, KEY_BACKUP, "ats-score-weights-v1"].forEach((k) => localStorage.removeItem(k));
    } catch { /* storage unavailable */ }
    past.current = [];
    future.current = [];
    setHistory({ past: 0, future: 0 });
    setDataState(normalizeResume(EMPTY_RESUME));
    setSettingsState(normalizeSettings({}));
  }, []);

  return {
    data, setData, settings, setSettings,
    undo, redo, canUndo: history.past > 0, canRedo: history.future > 0,
    status, recovered: initial.recovered,
    replaceResume, resetFormatting, clearStoredData,
  };
}
