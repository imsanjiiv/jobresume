import { useEffect, useState, useCallback } from "react";
import { DEFAULT_RESUME, DEFAULT_SETTINGS, ResumeData, ResumeSettings } from "@/types/resume";

const KEY_DATA = "resume.data.v1";
const KEY_SETTINGS = "resume.settings.v1";

function migrateData(d: any): ResumeData {
  const merged = { ...DEFAULT_RESUME, ...d } as ResumeData;
  // Legacy: skills was string[]
  if (Array.isArray((d as any)?.skills)) {
    merged.skills = { technical: (d as any).skills as string[], soft: [] };
  } else if (!d?.skills || typeof d.skills !== "object") {
    merged.skills = { technical: [], soft: [] };
  } else {
    merged.skills = {
      technical: Array.isArray(d.skills.technical) ? d.skills.technical : [],
      soft: Array.isArray(d.skills.soft) ? d.skills.soft : [],
    };
  }
  if (!Array.isArray(merged.projects)) merged.projects = [];
  return merged;
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (key === KEY_DATA) return migrateData(parsed) as unknown as T;
    return { ...fallback, ...parsed } as T;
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
    if (payload.data) setData(migrateData(payload.data));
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
