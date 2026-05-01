import { useState } from "react";
import { ExperienceItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Sparkles, Loader2, ChevronUp, ChevronDown } from "lucide-react";
import { callAI } from "@/lib/ai";
import { toast } from "sonner";

interface Props {
  data: ResumeData;
  setData: (updater: (d: ResumeData) => ResumeData) => void;
}

const blank = (): ExperienceItem => ({
  id: crypto.randomUUID(),
  title: "",
  company: "",
  location: "",
  startDate: "",
  endDate: "",
  current: false,
  description: "",
});

export function ExperienceStep({ data, setData }: Props) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const update = (id: string, patch: Partial<ExperienceItem>) =>
    setData((d) => ({ ...d, experience: d.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const remove = (id: string) => setData((d) => ({ ...d, experience: d.experience.filter((e) => e.id !== id) }));
  const add = () => setData((d) => ({ ...d, experience: [...d.experience, blank()] }));
  const move = (id: string, dir: -1 | 1) =>
    setData((d) => {
      const i = d.experience.findIndex((e) => e.id === id);
      if (i < 0) return d;
      const j = i + dir;
      if (j < 0 || j >= d.experience.length) return d;
      const arr = [...d.experience];
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...d, experience: arr };
    });

  const aiBullets = async (item: ExperienceItem) => {
    setLoadingId(item.id);
    try {
      const content = await callAI({ mode: "bullets", jobTitle: item.title, context: `${item.company}. ${item.description}` });
      update(item.id, { description: content.trim() });
      toast.success("Bullets generated");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {data.experience.map((e, idx) => (
        <div key={e.id} className="rounded-xl border bg-card p-4 space-y-3 transition-smooth hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Experience {idx + 1}</p>
            <div className="flex gap-1">
              <Button size="icon" variant="ghost" onClick={() => move(e.id, -1)}><ChevronUp className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => move(e.id, 1)}><ChevronDown className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => remove(e.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <F label="Job Title"><Input value={e.title} onChange={(ev) => update(e.id, { title: ev.target.value })} /></F>
            <F label="Company"><Input value={e.company} onChange={(ev) => update(e.id, { company: ev.target.value })} /></F>
            <F label="Location"><Input value={e.location} onChange={(ev) => update(e.id, { location: ev.target.value })} /></F>
            <div className="grid grid-cols-2 gap-2">
              <F label="Start (YYYY-MM)"><Input value={e.startDate} onChange={(ev) => update(e.id, { startDate: ev.target.value })} placeholder="2022-03" /></F>
              <F label="End">
                <Input value={e.endDate} disabled={e.current} onChange={(ev) => update(e.id, { endDate: ev.target.value })} placeholder="2024-01" />
              </F>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={e.current} onCheckedChange={(v) => update(e.id, { current: !!v, endDate: v ? "" : e.endDate })} />
            I currently work here
          </label>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-muted-foreground">Bullets (one per line)</Label>
              <Button size="sm" variant="outline" onClick={() => aiBullets(e)} disabled={loadingId === e.id || !e.title}>
                {loadingId === e.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                AI Bullets
              </Button>
            </div>
            <Textarea rows={5} value={e.description} onChange={(ev) => update(e.id, { description: ev.target.value })} placeholder="Led redesign of dashboard, lifting WAU by 38%." />
          </div>
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Experience</Button>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
