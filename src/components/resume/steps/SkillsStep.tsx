import { useState } from "react";
import { ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, X } from "lucide-react";
import { callAI } from "@/lib/ai";
import { toast } from "sonner";

interface Props {
  data: ResumeData;
  setData: (updater: (d: ResumeData) => ResumeData) => void;
}

type Group = "technical" | "soft";

export function SkillsStep({ data, setData }: Props) {
  const [draft, setDraft] = useState<Record<Group, string>>({ technical: "", soft: "" });
  const [loading, setLoading] = useState<Group | null>(null);

  const add = (group: Group, s: string) => {
    const v = s.trim();
    if (!v) return;
    setData((d) => {
      if (d.skills[group].includes(v)) return d;
      return { ...d, skills: { ...d.skills, [group]: [...d.skills[group], v] } };
    });
  };
  const remove = (group: Group, s: string) =>
    setData((d) => ({ ...d, skills: { ...d.skills, [group]: d.skills[group].filter((x) => x !== s) } }));

  const suggest = async (group: Group) => {
    setLoading(group);
    try {
      const content = await callAI({
        mode: "skills",
        jobTitle: `${data.personal.jobTitle} — ${group === "technical" ? "technical/hard skills" : "soft/interpersonal skills"}`,
      });
      const list = content.split(",").map((s) => s.trim()).filter(Boolean);
      setData((d) => ({
        ...d,
        skills: { ...d.skills, [group]: Array.from(new Set([...d.skills[group], ...list])) },
      }));
      toast.success(`${group === "technical" ? "Technical" : "Soft"} skills suggested`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(null);
    }
  };

  const renderGroup = (group: Group, label: string, placeholder: string) => (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <div className="flex gap-2">
        <Input
          value={draft[group]}
          onChange={(e) => setDraft((d) => ({ ...d, [group]: e.target.value }))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(group, draft[group]);
              setDraft((d) => ({ ...d, [group]: "" }));
            }
          }}
          placeholder={placeholder}
        />
        <Button
          onClick={() => { add(group, draft[group]); setDraft((d) => ({ ...d, [group]: "" })); }}
          variant="outline"
        >
          Add
        </Button>
        <Button
          onClick={() => suggest(group)}
          disabled={loading === group || !data.personal.jobTitle}
          className="gradient-hero text-primary-foreground"
        >
          {loading === group ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          AI Suggest
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.skills[group].map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-sm animate-scale-in">
            {s}
            <button onClick={() => remove(group, s)} className="text-muted-foreground hover:text-destructive">
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
        {data.skills[group].length === 0 && (
          <p className="text-sm text-muted-foreground">None yet. Add a few or use AI Suggest.</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {renderGroup("technical", "Technical / Hard Skills", "e.g. React, SQL, Figma")}
      {renderGroup("soft", "Soft Skills", "e.g. Leadership, Communication")}
    </div>
  );
}
