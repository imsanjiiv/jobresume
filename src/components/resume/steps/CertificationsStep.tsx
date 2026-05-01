import { CertificationItem, ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  data: ResumeData;
  setData: (updater: (d: ResumeData) => ResumeData) => void;
}

const blank = (): CertificationItem => ({ id: crypto.randomUUID(), name: "", issuer: "", date: "" });

export function CertificationsStep({ data, setData }: Props) {
  const update = (id: string, patch: Partial<CertificationItem>) =>
    setData((d) => ({ ...d, certifications: d.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const remove = (id: string) => setData((d) => ({ ...d, certifications: d.certifications.filter((c) => c.id !== id) }));
  const add = () => setData((d) => ({ ...d, certifications: [...d.certifications, blank()] }));
  return (
    <div className="space-y-4 animate-fade-in">
      {data.certifications.map((c, i) => (
        <div key={c.id} className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Certification {i + 1}</p>
            <Button size="icon" variant="ghost" onClick={() => remove(c.id)}><Trash2 className="w-4 h-4" /></Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <F label="Name"><Input value={c.name} onChange={(e) => update(c.id, { name: e.target.value })} /></F>
            <F label="Issuer"><Input value={c.issuer} onChange={(e) => update(c.id, { issuer: e.target.value })} /></F>
            <F label="Date"><Input value={c.date} onChange={(e) => update(c.id, { date: e.target.value })} placeholder="2023-08" /></F>
          </div>
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full"><Plus className="w-4 h-4" /> Add Certification</Button>
      {data.certifications.length === 0 && <p className="text-sm text-muted-foreground text-center">Optional — add only if relevant.</p>}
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
