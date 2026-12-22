import { useId } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";

interface FieldProps {
  label: string;
  /** Validation message; shown under the field. Never blocks saving. */
  error?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => React.ReactNode;
}

/** Label + control + inline validation message, wired together for screen readers. */
export function Field({ label, error, className = "", children }: FieldProps) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? errId : undefined })}
      {error && <p id={errId} className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

interface CardProps {
  title: string;
  onUp?: () => void;
  onDown?: () => void;
  onRemove: () => void;
  children: React.ReactNode;
}

/** Card for one repeatable entry (a job, a degree…) with move and delete controls. */
export function ItemCard({ title, onUp, onDown, onRemove, children }: CardProps) {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium truncate">{title}</p>
        <div className="flex gap-1 shrink-0">
          <Button size="icon" variant="ghost" onClick={onUp} disabled={!onUp} aria-label={`Move ${title} up`}><ChevronUp className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" onClick={onDown} disabled={!onDown} aria-label={`Move ${title} down`}><ChevronDown className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" onClick={onRemove} aria-label={`Delete ${title}`}><Trash2 className="w-4 h-4" /></Button>
        </div>
      </div>
      {children}
    </div>
  );
}

export type SetData = (updater: (d: import("@/types/resume").ResumeData) => import("@/types/resume").ResumeData) => void;
