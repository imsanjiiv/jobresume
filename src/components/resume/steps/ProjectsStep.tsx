import { ProjectItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FolderGit2, Plus } from "lucide-react";
import { fieldError, moveById } from "@/lib/resumeFormat";
import { newId } from "@/lib/resumeData";
import { EmptyState, Field, ItemCard, SetData } from "./Field";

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
          label={`Project ${idx + 1}`}
          heading={p.name}
          summary={[p.techStack, p.link].filter((v) => v.trim()).join(" · ")}
          defaultOpen={!(p.name.trim() && p.description.trim())}
          onUp={idx > 0 ? () => move(p.id, -1) : undefined}
          onDown={idx < data.projects.length - 1 ? () => move(p.id, 1) : undefined}
          onRemove={() => setData((d) => ({ ...d, projects: d.projects.filter((x) => x.id !== p.id) }))}
        >
          <div className="form-grid">
            <Field label="Project name">{(a) => <Input {...a} value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} placeholder="Design System Toolkit" />}</Field>
            <Field label="Tools or tech used">{(a) => <Input {...a} value={p.techStack} onChange={(e) => update(p.id, { techStack: e.target.value })} placeholder="React, TypeScript, Figma" />}</Field>
            <Field label="Project link (optional)" className="col-span-full" error={fieldError.url(p.link)}>
              {(a) => <Input {...a} value={p.link} onChange={(e) => update(p.id, { link: e.target.value })} placeholder="github.com/you/project" />}
            </Field>
          </div>
          <Field label="Description (one bullet per line)">{(a) => <Textarea {...a} rows={4} value={p.description} onChange={(e) => update(p.id, { description: e.target.value })} placeholder="Built a reusable design system used by 60+ engineers." />}</Field>
        </ItemCard>
      ))}
      {data.projects.length === 0 && (
        <EmptyState icon={FolderGit2} title="No projects added">
          <p>Optional. College, personal or freelance projects are a good way to show what you can do, especially without much work experience.</p>
        </EmptyState>
      )}
      <Button onClick={() => setData((d) => ({ ...d, projects: [...d.projects, blank()] }))} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Project</Button>
    </div>
  );
}
