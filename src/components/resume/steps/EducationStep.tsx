import { EducationItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  data: ResumeData;
  setData: (updater: (d: ResumeData) => ResumeData) => void;
}

const blank = (): EducationItem => ({
  id: crypto.randomUUID(),
  degree: "",
  school: "",
  location: "",
  startDate: "",
  endDate: "",
  description: "",
});

export function EducationStep({ data, setData }: Props) {
  const update = (id: string, patch: Partial<EducationItem>) =>
    setData((d) => ({ ...d, education: d.education.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const remove = (id: string) => setData((d) => ({ ...d, education: d.education.filter((e) => e.id !== id) }));
  const add = () => setData((d) => ({ ...d, education: [...d.education, blank()] }));
  return (
    <div className="space-y-4 animate-fade-in">
      {data.education.map((e, i) => (
        <div key={e.id} className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Education {i + 1}</p>
            <Button size="icon" variant="ghost" onClick={() => remove(e.id)}><Trash2 className="w-4 h-4" /></Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <F label="Degree"><Input value={e.degree} onChange={(ev) => update(e.id, { degree: ev.target.value })} /></F>
            <F label="School"><Input value={e.school} onChange={(ev) => update(e.id, { school: ev.target.value })} /></F>
            <F label="Location"><Input value={e.location} onChange={(ev) => update(e.id, { location: ev.target.value })} /></F>
            <div className="grid grid-cols-2 gap-2">
              <F label="Start"><Input value={e.startDate} onChange={(ev) => update(e.id, { startDate: ev.target.value })} placeholder="2014-09" /></F>
              <F label="End"><Input value={e.endDate} onChange={(ev) => update(e.id, { endDate: ev.target.value })} placeholder="2018-05" /></F>
            </div>
          </div>
          <F label="Notes (optional)"><Textarea rows={2} value={e.description} onChange={(ev) => update(e.id, { description: ev.target.value })} /></F>
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Education</Button>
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
