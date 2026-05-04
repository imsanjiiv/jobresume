import { ProjectItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";

interface Props {
  data: ResumeData;
  setData: (updater: (d: ResumeData) => ResumeData) => void;
}

const blank = (): ProjectItem => ({
  id: crypto.randomUUID(),
  name: "",
  techStack: "",
  link: "",
  description: "",
});

export function ProjectsStep({ data, setData }: Props) {
  const update = (id: string, patch: Partial<ProjectItem>) =>
    setData((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const remove = (id: string) =>
    setData((d) => ({ ...d, projects: d.projects.filter((p) => p.id !== id) }));
  const add = () => setData((d) => ({ ...d, projects: [...d.projects, blank()] }));
  const move = (id: string, dir: -1 | 1) =>
    setData((d) => {
      const i = d.projects.findIndex((p) => p.id === id);
      if (i < 0) return d;
      const j = i + dir;
      if (j < 0 || j >= d.projects.length) return d;
      const arr = [...d.projects];
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...d, projects: arr };
    });

  return (
    <div className="space-y-4 animate-fade-in">
      {data.projects.map((p, idx) => (
        <div key={p.id} className="rounded-xl border bg-card p-4 space-y-3 transition-smooth hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Project {idx + 1}</p>
            <div className="flex gap-1">
              <Button size="icon" variant="ghost" onClick={() => move(p.id, -1)}><ChevronUp className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => move(p.id, 1)}><ChevronDown className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => remove(p.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <F label="Project Name"><Input value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} placeholder="Design System Toolkit" /></F>
            <F label="Tech Stack"><Input value={p.techStack} onChange={(e) => update(p.id, { techStack: e.target.value })} placeholder="React, TypeScript, Figma" /></F>
            <F label="Project Link (optional)" className="md:col-span-2">
              <Input value={p.link} onChange={(e) => update(p.id, { link: e.target.value })} placeholder="github.com/you/project" />
            </F>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Description (one bullet per line)</Label>
            <Textarea rows={4} value={p.description} onChange={(e) => update(p.id, { description: e.target.value })} placeholder="Built a reusable design system used by 60+ engineers." />
          </div>
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Project</Button>
      {data.projects.length === 0 && <p className="text-sm text-muted-foreground text-center">Optional — showcase notable projects with impact.</p>}
    </div>
  );
}

function F({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
