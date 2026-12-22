import { EducationItem, ResumeData } from "@/types/resume";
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
          title={`Education ${i + 1}`}
          onUp={i > 0 ? () => move(e.id, -1) : undefined}
          onDown={i < data.education.length - 1 ? () => move(e.id, 1) : undefined}
          onRemove={() => setData((d) => ({ ...d, education: d.education.filter((x) => x.id !== e.id) }))}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Degree">{(a) => <Input {...a} value={e.degree} onChange={(ev) => update(e.id, { degree: ev.target.value })} />}</Field>
            <Field label="School">{(a) => <Input {...a} value={e.school} onChange={(ev) => update(e.id, { school: ev.target.value })} />}</Field>
            <Field label="Location">{(a) => <Input {...a} value={e.location} onChange={(ev) => update(e.id, { location: ev.target.value })} />}</Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Start" error={fieldError.date(e.startDate)}>{(a) => <Input {...a} value={e.startDate} onChange={(ev) => update(e.id, { startDate: ev.target.value })} placeholder="2014-09" />}</Field>
              <Field label="End" error={fieldError.date(e.endDate) || fieldError.range(e.startDate, e.endDate)}>{(a) => <Input {...a} value={e.endDate} onChange={(ev) => update(e.id, { endDate: ev.target.value })} placeholder="2018-05" />}</Field>
            </div>
          </div>
          <Field label="Notes (optional) — grade, honours, coursework">{(a) => <Textarea {...a} rows={2} value={e.description} onChange={(ev) => update(e.id, { description: ev.target.value })} />}</Field>
        </ItemCard>
      ))}
      <Button onClick={() => setData((d) => ({ ...d, education: [...d.education, blank()] }))} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Education</Button>
    </div>
  );
}
