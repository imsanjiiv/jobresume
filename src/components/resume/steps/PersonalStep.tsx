import { ResumeData } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  data: ResumeData;
  setData: (updater: (d: ResumeData) => ResumeData) => void;
}

export function PersonalStep({ data, setData }: Props) {
  const update = (k: keyof ResumeData["personal"], v: string) =>
    setData((d) => ({ ...d, personal: { ...d.personal, [k]: v } }));
  const p = data.personal;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
      <Field label="Full Name"><Input value={p.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="Jane Doe" /></Field>
      <Field label="Job Title"><Input value={p.jobTitle} onChange={(e) => update("jobTitle", e.target.value)} placeholder="Senior Product Designer" /></Field>
      <Field label="Email"><Input type="email" value={p.email} onChange={(e) => update("email", e.target.value)} placeholder="jane@email.com" /></Field>
      <Field label="Phone"><Input value={p.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+1 555 000 0000" /></Field>
      <Field label="Location"><Input value={p.location} onChange={(e) => update("location", e.target.value)} placeholder="San Francisco, CA" /></Field>
      <Field label="Website / Portfolio"><Input value={p.website} onChange={(e) => update("website", e.target.value)} placeholder="janedoe.com" /></Field>
      <Field label="LinkedIn" className="md:col-span-2"><Input value={p.linkedin} onChange={(e) => update("linkedin", e.target.value)} placeholder="linkedin.com/in/janedoe" /></Field>

      <div className="md:col-span-2 pt-2 mt-2 border-t">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Personal Details (optional)</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Date of Birth"><Input value={p.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} placeholder="04-Aug-2001" /></Field>
          <Field label="Gender"><Input value={p.gender} onChange={(e) => update("gender", e.target.value)} placeholder="Male / Female / Other" /></Field>
          <Field label="Marital Status"><Input value={p.maritalStatus} onChange={(e) => update("maritalStatus", e.target.value)} placeholder="Unmarried / Married" /></Field>
          <Field label="Languages Known"><Input value={p.languages} onChange={(e) => update("languages", e.target.value)} placeholder="Hindi, English, Maithili" /></Field>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
