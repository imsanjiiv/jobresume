import { useState } from "react";
import { ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, X } from "lucide-react";
import { callAI } from "@/lib/ai";
import { toast } from "sonner";

interface Props {
  data: ResumeData;
  setData: (updater: (d: ResumeData) => ResumeData) => void;
}

export function SkillsStep({ data, setData }: Props) {
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);

  const add = (s: string) => {
    const v = s.trim();
    if (!v) return;
    if (data.skills.includes(v)) return;
    setData((d) => ({ ...d, skills: [...d.skills, v] }));
  };
  const remove = (s: string) => setData((d) => ({ ...d, skills: d.skills.filter((x) => x !== s) }));

  const suggest = async () => {
    setLoading(true);
    try {
      const content = await callAI({ mode: "skills", jobTitle: data.personal.jobTitle });
      const list = content.split(",").map((s) => s.trim()).filter(Boolean);
      setData((d) => ({ ...d, skills: Array.from(new Set([...d.skills, ...list])) }));
      toast.success("Skills suggested");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
              setDraft("");
            }
          }}
          placeholder="Type a skill and press Enter"
        />
        <Button onClick={() => { add(draft); setDraft(""); }} variant="outline">Add</Button>
        <Button onClick={suggest} disabled={loading || !data.personal.jobTitle} className="gradient-hero text-primary-foreground">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          AI Suggest
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.skills.map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-sm animate-scale-in">
            {s}
            <button onClick={() => remove(s)} className="text-muted-foreground hover:text-destructive">
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
        {data.skills.length === 0 && <p className="text-sm text-muted-foreground">No skills yet. Add a few or use AI Suggest.</p>}
      </div>
    </div>
  );
}
