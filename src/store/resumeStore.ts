import { useEffect, useState, useCallback } from "react";
import { DEFAULT_RESUME, DEFAULT_SETTINGS, ResumeData, ResumeSettings } from "@/types/resume";

const KEY_DATA = "resume.data.v1";
const KEY_SETTINGS = "resume.settings.v1";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) } as T;
  } catch {
    return fallback;
  }
}

export function useResumeStore() {
  const [data, setData] = useState<ResumeData>(() => load(KEY_DATA, DEFAULT_RESUME));
  const [settings, setSettings] = useState<ResumeSettings>(() => load(KEY_SETTINGS, DEFAULT_SETTINGS));

  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(KEY_DATA, JSON.stringify(data)), 200);
    return () => clearTimeout(t);
  }, [data]);

  useEffect(() => {
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  const reset = useCallback(() => {
    setData(DEFAULT_RESUME);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const importJSON = useCallback((payload: { data?: ResumeData; settings?: ResumeSettings }) => {
    if (payload.data) setData({ ...DEFAULT_RESUME, ...payload.data });
    if (payload.settings) setSettings({ ...DEFAULT_SETTINGS, ...payload.settings });
  }, []);

  return { data, setData, settings, setSettings, reset, importJSON };
}

export function downloadJSON(data: ResumeData, settings: ResumeSettings) {
  const blob = new Blob([JSON.stringify({ data, settings }, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(data.personal.fullName || "resume").replace(/\s+/g, "_")}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
