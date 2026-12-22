import { useState } from "react";
import { ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Sparkles, X } from "lucide-react";
import { callAI, suggest as bankFirst } from "@/lib/ai";
import { useAIReview } from "../AIReview";
import { SetData } from "./Field";

interface Props {
  data: ResumeData;
  setData: SetData;
}

type Group = "technical" | "soft";

export function SkillsStep({ data, setData }: Props) {
  const [draft, setDraft] = useState<Record<Group, string>>({ technical: "", soft: "" });
  const ai = useAIReview();

  /** Add one or several comma-separated skills, skipping ones already listed (case-insensitive). */
  const addMany = (group: Group, raw: string) => {
    const incoming = raw.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
    if (!incoming.length) return;
    setData((d) => {
      const have = new Set(d.skills[group].map((s) => s.toLowerCase()));
      const fresh = incoming.filter((s) => !have.has(s.toLowerCase()) && have.add(s.toLowerCase()));
      return fresh.length ? { ...d, skills: { ...d.skills, [group]: [...d.skills[group], ...fresh] } } : d;
    });
  };
  const commit = (group: Group) => {
    addMany(group, draft[group]);
    setDraft((d) => ({ ...d, [group]: "" }));
  };
  const remove = (group: Group, s: string) =>
    setData((d) => ({ ...d, skills: { ...d.skills, [group]: d.skills[group].filter((x) => x !== s) } }));

  const suggest = (group: Group) =>
    ai.start({
      title: `Suggested ${group === "technical" ? "technical" : "soft"} skills`,
      hint: "Delete any skill you don't actually have before adding the list.",
      acceptLabel: "Add these skills",
      run: () => bankFirst(group === "technical" ? "skills-technical" : "skills-soft", data.personal.jobTitle, data, () => callAI({
        mode: "skills",
        jobTitle: `${data.personal.jobTitle} — ${group === "technical" ? "technical/hard skills only" : "soft/interpersonal skills only"}`,
      })),
      apply: (text) => addMany(group, text),
    });

  const renderGroup = (group: Group, label: string, placeholder: string) => (
    <div className="space-y-2">
      <Label htmlFor={`skill-${group}`} className="field-label">{label}</Label>
      <div className="flex flex-wrap gap-2">
        <Input
          id={`skill-${group}`}
          className="flex-1 min-w-[160px]"
          value={draft[group]}
          onChange={(e) => setDraft((d) => ({ ...d, [group]: e.target.value }))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit(group);
            }
          }}
          placeholder={placeholder}
        />
        <Button onClick={() => commit(group)} variant="outline">Add</Button>
        <Button
          onClick={() => suggest(group)}
          disabled={ai.busy || !data.personal.jobTitle.trim()}
          title={data.personal.jobTitle.trim() ? undefined : "Add your job title in the Personal step first"}
        >
          <Sparkles className="w-4 h-4" /> AI Suggest
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.skills[group].map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-sm">
            {s}
            <button type="button" onClick={() => remove(group, s)} className="-mr-1 rounded-full p-0.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label={`Remove ${s}`}>
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
        {data.skills[group].length === 0 && <p className="field-hint">None yet. Type a skill and press Enter, or paste several separated by commas. Only list skills you really have.</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {renderGroup("technical", "Technical / Hard Skills", "e.g. React, SQL, Figma")}
      {renderGroup("soft", "Soft Skills", "e.g. Leadership, Communication")}
      {ai.dialog}
    </div>
  );
}
