import { ExperienceItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Briefcase, Plus, Sparkles } from "lucide-react";
import { callAI, suggest } from "@/lib/ai";
import { dateRange, fieldError, moveById } from "@/lib/resumeFormat";
import { newId } from "@/lib/resumeData";
import { useAIReview } from "../AIReview";
import { EmptyState, Field, ItemCard, SetData } from "./Field";

interface Props {
  data: ResumeData;
  setData: SetData;
}

const blank = (): ExperienceItem => ({
  id: newId(), title: "", company: "", location: "", startDate: "", endDate: "", current: false, description: "",
});

export function ExperienceStep({ data, setData }: Props) {
  const ai = useAIReview();
  const update = (id: string, patch: Partial<ExperienceItem>) =>
    setData((d) => ({ ...d, experience: d.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const remove = (id: string) => setData((d) => ({ ...d, experience: d.experience.filter((e) => e.id !== id) }));
  const move = (id: string, dir: -1 | 1) => setData((d) => ({ ...d, experience: moveById(d.experience, id, dir) }));

  const aiBullets = (item: ExperienceItem) =>
    ai.start({
      title: item.description.trim() ? "Stronger bullet points" : "Suggested bullet points",
      hint: item.description.trim()
        ? "Rewritten from your own notes. Check every line is still true before using it."
        : "These are common duties for this job title, as a starting point. Keep only what you really did and add your own results.",
      acceptLabel: item.description.trim() ? "Replace my bullets" : "Use these",
      run: () => item.description.trim()
        ? callAI({ mode: "bullets", jobTitle: item.title, context: item.description })
        : suggest("bullets", item.title, data, () => callAI({ mode: "bullets", jobTitle: item.title, context: "" })),
      apply: (text) => update(item.id, { description: text }),
    });

  return (
    <div className="space-y-4 animate-fade-in">
      {data.experience.map((e, idx) => (
        <ItemCard
          key={e.id}
          label={`Experience ${idx + 1}`}
          heading={[e.title, e.company].filter((v) => v.trim()).join(" · ")}
          summary={[dateRange(e.startDate, e.endDate, e.current), e.location].filter(Boolean).join(" · ")}
          defaultOpen={!(e.title.trim() && e.company.trim())}
          onUp={idx > 0 ? () => move(e.id, -1) : undefined}
          onDown={idx < data.experience.length - 1 ? () => move(e.id, 1) : undefined}
          onRemove={() => remove(e.id)}
        >
          <div className="form-grid">
            <Field label="Job title">{(a) => <Input {...a} value={e.title} onChange={(ev) => update(e.id, { title: ev.target.value })} />}</Field>
            <Field label="Company">{(a) => <Input {...a} value={e.company} onChange={(ev) => update(e.id, { company: ev.target.value })} />}</Field>
            <Field label="Location">{(a) => <Input {...a} value={e.location} onChange={(ev) => update(e.id, { location: ev.target.value })} />}</Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start (YYYY-MM)" error={fieldError.date(e.startDate)}>{(a) => <Input {...a} value={e.startDate} onChange={(ev) => update(e.id, { startDate: ev.target.value })} placeholder="2022-03" />}</Field>
              <Field label="End (YYYY-MM)" error={e.current ? "" : fieldError.date(e.endDate) || fieldError.range(e.startDate, e.endDate)}>
                {(a) => <Input {...a} value={e.endDate} disabled={e.current} onChange={(ev) => update(e.id, { endDate: ev.target.value })} placeholder="2024-01" />}
              </Field>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={e.current} onCheckedChange={(v) => update(e.id, { current: !!v, endDate: v ? "" : e.endDate })} />
            I currently work here
          </label>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`bul-${e.id}`} className="field-label">What you did (one point per line)</Label>
              <Button size="sm" variant="outline" onClick={() => aiBullets(e)} disabled={ai.busy || !e.title.trim()}
                title={e.title.trim() ? undefined : "Add a job title first"}>
                <Sparkles className="w-3.5 h-3.5" /> {e.description.trim() ? "Improve with AI" : "AI Bullets"}
              </Button>
            </div>
            <Textarea id={`bul-${e.id}`} rows={5} value={e.description} onChange={(ev) => update(e.id, { description: ev.target.value })} placeholder="Led redesign of dashboard, lifting WAU by 38%." />
          </div>
        </ItemCard>
      ))}
      {data.experience.length === 0 && (
        <EmptyState icon={Briefcase} title="No work experience added">
          <p>That's fine if you are just starting out. This section is simply left off your resume — use Projects, Education, or an Internships section under More Sections instead. Only add jobs you really held.</p>
        </EmptyState>
      )}
      <Button onClick={() => setData((d) => ({ ...d, experience: [...d.experience, blank()] }))} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Experience</Button>
      {ai.dialog}
    </div>
  );
}
