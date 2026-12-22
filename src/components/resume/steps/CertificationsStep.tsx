import { CertificationItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { fieldError, moveById } from "@/lib/resumeFormat";
import { newId } from "@/lib/resumeData";
import { Field, ItemCard, SetData } from "./Field";

interface Props {
  data: ResumeData;
  setData: SetData;
}

const blank = (): CertificationItem => ({ id: newId(), name: "", issuer: "", date: "" });

export function CertificationsStep({ data, setData }: Props) {
  const update = (id: string, patch: Partial<CertificationItem>) =>
    setData((d) => ({ ...d, certifications: d.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const move = (id: string, dir: -1 | 1) => setData((d) => ({ ...d, certifications: moveById(d.certifications, id, dir) }));
  return (
    <div className="space-y-4 animate-fade-in">
      {data.certifications.map((c, i) => (
        <ItemCard
          key={c.id}
          title={`Certification ${i + 1}`}
          onUp={i > 0 ? () => move(c.id, -1) : undefined}
          onDown={i < data.certifications.length - 1 ? () => move(c.id, 1) : undefined}
          onRemove={() => setData((d) => ({ ...d, certifications: d.certifications.filter((x) => x.id !== c.id) }))}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Field label="Name">{(a) => <Input {...a} value={c.name} onChange={(e) => update(c.id, { name: e.target.value })} />}</Field>
            <Field label="Issuer">{(a) => <Input {...a} value={c.issuer} onChange={(e) => update(c.id, { issuer: e.target.value })} />}</Field>
            <Field label="Date" error={fieldError.date(c.date)}>{(a) => <Input {...a} value={c.date} onChange={(e) => update(c.id, { date: e.target.value })} placeholder="2023-08" />}</Field>
          </div>
        </ItemCard>
      ))}
      <Button onClick={() => setData((d) => ({ ...d, certifications: [...d.certifications, blank()] }))} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Certification</Button>
      {data.certifications.length === 0 && <p className="text-sm text-muted-foreground text-center">Optional — add only if relevant.</p>}
    </div>
  );
}
