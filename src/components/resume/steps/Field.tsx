import { useId, useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, ChevronUp, LucideIcon, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  /** Validation message; shown directly under the field. Never blocks saving. */
  error?: string;
  /** Short help text under the field. */
  hint?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => React.ReactNode;
}

/** Label + control + help and validation messages, wired together for screen readers. */
export function Field({ label, error, hint, className = "", children }: FieldProps) {
  const id = useId();
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const described = [error ? errId : "", hint ? hintId : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={id} className="field-label">{label}</Label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": described })}
      {error && <p id={errId} className="text-xs font-medium text-destructive">{error}</p>}
      {hint && !error && <p id={hintId} className="field-hint">{hint}</p>}
    </div>
  );
}

/** A titled group of related fields. */
export function FieldGroup({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">{title}</legend>
      {hint && <p className="field-hint !mt-1">{hint}</p>}
      {children}
    </fieldset>
  );
}

interface CardProps {
  /** Stable name used by the controls, e.g. "Experience 1". */
  label: string;
  /** What the entry is, once known, e.g. "Product Designer · Northpeak Studio". */
  heading?: string;
  /** One line shown while the entry is collapsed (dates, place…). */
  summary?: string;
  /** Finished entries start collapsed; new or unfinished ones start open. */
  defaultOpen?: boolean;
  onUp?: () => void;
  onDown?: () => void;
  onRemove: () => void;
  children: React.ReactNode;
}

/** One repeatable entry (a job, a degree…): a collapsible card with Edit, Reorder and Delete controls. */
export function ItemCard({ label, heading, summary, defaultOpen = true, onUp, onDown, onRemove, children }: CardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  return (
    <div className="panel" data-entry={label}>
      <div className="flex items-center gap-0.5 p-1.5 pl-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={`${open ? "Collapse" : "Expand"} ${label}`}
          className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 rounded-md px-1 text-left hover:bg-accent"
        >
          <ChevronRight className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{heading?.trim() || label}</span>
            {!open && summary?.trim() && <span className="field-hint block truncate">{summary}</span>}
          </span>
        </button>
        {!open && (
          <Button size="sm" variant="outline" className="hidden sm:inline-flex" onClick={() => setOpen(true)} aria-label={`Edit ${label}`}>
            <Pencil className="h-3.5 w-3.5" /> Edit
          </Button>
        )}
        <Button size="icon" variant="ghost" onClick={onUp} disabled={!onUp} aria-label={`Move ${label} up`} title="Move up"><ChevronUp className="h-4 w-4" /></Button>
        <Button size="icon" variant="ghost" onClick={onDown} disabled={!onDown} aria-label={`Move ${label} down`} title="Move down"><ChevronDown className="h-4 w-4" /></Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={onRemove}
          aria-label={`Delete ${label}`}
          title="Delete (you can undo this)"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      {open && <div id={bodyId} className="space-y-3 border-t p-3 sm:p-4">{children}</div>}
    </div>
  );
}

/** Shown in place of a list that has no entries yet. */
export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div className="empty-state">
      <Icon className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden />
      <p className="mt-2 font-medium">{title}</p>
      <div className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

export type SetData = (updater: (d: import("@/types/resume").ResumeData) => import("@/types/resume").ResumeData) => void;
