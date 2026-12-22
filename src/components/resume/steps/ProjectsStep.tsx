import { ProjectItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { fieldError, moveById } from "@/lib/resumeFormat";
import { newId } from "@/lib/resumeData";
import { Field, ItemCard, SetData } from "./Field";

interface Props {
  data: ResumeData;
  setData: SetData;
}

const blank = (): ProjectItem => ({ id: newId(), name: "", techStack: "", link: "", description: "" });

export function ProjectsStep({ data, setData }: Props) {
  const update = (id: string, patch: Partial<ProjectItem>) =>
    setData((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const move = (id: string, dir: -1 | 1) => setData((d) => ({ ...d, projects: moveById(d.projects, id, dir) }));
  return (
    <div className="space-y-4 animate-fade-in">
      {data.projects.map((p, idx) => (
        <ItemCard
          key={p.id}
          title={`Project ${idx + 1}`}
          onUp={idx > 0 ? () => move(p.id, -1) : undefined}
          onDown={idx < data.projects.length - 1 ? () => move(p.id, 1) : undefined}
          onRemove={() => setData((d) => ({ ...d, projects: d.projects.filter((x) => x.id !== p.id) }))}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Project Name">{(a) => <Input {...a} value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} placeholder="Design System Toolkit" />}</Field>
            <Field label="Tech Stack">{(a) => <Input {...a} value={p.techStack} onChange={(e) => update(p.id, { techStack: e.target.value })} placeholder="React, TypeScript, Figma" />}</Field>
            <Field label="Project Link (optional)" className="md:col-span-2" error={fieldError.url(p.link)}>
              {(a) => <Input {...a} value={p.link} onChange={(e) => update(p.id, { link: e.target.value })} placeholder="github.com/you/project" />}
            </Field>
          </div>
          <Field label="Description (one bullet per line)">{(a) => <Textarea {...a} rows={4} value={p.description} onChange={(e) => update(p.id, { description: e.target.value })} placeholder="Built a reusable design system used by 60+ engineers." />}</Field>
        </ItemCard>
      ))}
      <Button onClick={() => setData((d) => ({ ...d, projects: [...d.projects, blank()] }))} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Project</Button>
      {data.projects.length === 0 && <p className="text-sm text-muted-foreground text-center">Optional — showcase notable projects with impact.</p>}
    </div>
  );
}
