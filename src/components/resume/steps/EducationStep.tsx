import { EducationItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { GraduationCap, Plus } from "lucide-react";
import { dateRange, fieldError, moveById } from "@/lib/resumeFormat";
import { newId } from "@/lib/resumeData";
import { EmptyState, Field, ItemCard, SetData } from "./Field";

interface Props {
  data: ResumeData;
  setData: SetData;
}

const blank = (): EducationItem => ({ id: newId(), degree: "", school: "", location: "", startDate: "", endDate: "", description: "" });

export function EducationStep({ data, setData }: Props) {
  const update = (id: string, patch: Partial<EducationItem>) =>
    setData((d) => ({ ...d, education: d.education.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const move = (id: string, dir: -1 | 1) => setData((d) => ({ ...d, education: moveById(d.education, id, dir) }));
  return (
    <div className="space-y-4 animate-fade-in">
      {data.education.map((e, i) => (
        <ItemCard
          key={e.id}
          label={`Education ${i + 1}`}
          heading={[e.degree, e.school].filter((v) => v.trim()).join(" · ")}
          summary={[dateRange(e.startDate, e.endDate), e.location].filter(Boolean).join(" · ")}
          defaultOpen={!(e.degree.trim() && e.school.trim())}
          onUp={i > 0 ? () => move(e.id, -1) : undefined}
          onDown={i < data.education.length - 1 ? () => move(e.id, 1) : undefined}
          onRemove={() => setData((d) => ({ ...d, education: d.education.filter((x) => x.id !== e.id) }))}
        >
          <div className="form-grid">
            <Field label="Degree">{(a) => <Input {...a} value={e.degree} onChange={(ev) => update(e.id, { degree: ev.target.value })} />}</Field>
            <Field label="School or university">{(a) => <Input {...a} value={e.school} onChange={(ev) => update(e.id, { school: ev.target.value })} />}</Field>
            <Field label="Location">{(a) => <Input {...a} value={e.location} onChange={(ev) => update(e.id, { location: ev.target.value })} />}</Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start (YYYY-MM)" error={fieldError.date(e.startDate)}>{(a) => <Input {...a} value={e.startDate} onChange={(ev) => update(e.id, { startDate: ev.target.value })} placeholder="2014-09" />}</Field>
              <Field label="End (YYYY-MM)" error={fieldError.date(e.endDate) || fieldError.range(e.startDate, e.endDate)}>{(a) => <Input {...a} value={e.endDate} onChange={(ev) => update(e.id, { endDate: ev.target.value })} placeholder="2018-05" />}</Field>
            </div>
          </div>
          <Field label="Notes (optional) — grade, honours, coursework">{(a) => <Textarea {...a} rows={2} value={e.description} onChange={(ev) => update(e.id, { description: ev.target.value })} />}</Field>
        </ItemCard>
      ))}
      {data.education.length === 0 && (
        <EmptyState icon={GraduationCap} title="No education added yet">
          <p>Add your most recent degree, diploma or school first. Grades and coursework can go in the notes.</p>
        </EmptyState>
      )}
      <Button onClick={() => setData((d) => ({ ...d, education: [...d.education, blank()] }))} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Education</Button>
    </div>
  );
}
