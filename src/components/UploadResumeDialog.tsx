import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileUp, Loader2, CheckCircle2, ArrowRight, ArrowLeft, CircleAlert, Save, Sparkles, FileText } from "lucide-react";
import { toast } from "sonner";
import { parseResumeFile } from "@/lib/resumeParser";
import { DEFAULT_SETTINGS, ResumeData, TemplateId } from "@/types/resume";
import { TemplateGallery } from "@/components/resume/TemplateGallery";
import { loadResume, loadSettings, persist } from "@/store/resumeStore";
import { loadOwnDraft } from "@/lib/draft";
import { normalizeResume, normalizeSettings } from "@/lib/resumeData";
import { serializeBackup } from "@/lib/backup";
import { downloadBlob } from "@/lib/exportPdf";
import { exportFileName } from "@/lib/resumeFormat";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface Props {
  trigger?: React.ReactNode;
  /** Controlled mode (no trigger button), used by the builder's menu. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Called with the imported resume instead of saving it and opening the builder.
   * The builder passes this so the import lands in the resume being edited (and can be undone).
   */
  onImport?: (data: ResumeData, template: TemplateId) => void;
}

type Stage = "upload" | "parsing" | "review" | "template";
const STEPS = ["Upload file", "Extract details", "Review", "Choose template", "Open builder"];
const STAGE_INDEX: Record<Stage, number> = { upload: 0, parsing: 1, review: 2, template: 3 };
const ACCEPT = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function UploadResumeDialog({ trigger, open: openProp, onOpenChange, onImport }: Props) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const [stage, setStage] = useState<Stage>("upload");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ data: ResumeData; usedAI: boolean } | null>(null);
  const [template, setTemplate] = useState<TemplateId>("modern");
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  // Each read gets a number. Starting another, resetting or closing moves the number on,
  // so a read that finishes late can never change a dialog that has moved on or closed.
  const ticket = useRef(0);
  useEffect(() => () => { ticket.current++; }, []);

  const reset = () => {
    ticket.current++;
    setStage("upload");
    setFileName("");
    setError("");
    setResult(null);
    setTemplate("modern");
  };
  const setOpen = (o: boolean) => {
    if (!o) reset();
    setOpenState(o);
    onOpenChange?.(o);
  };

  const handleFile = async (f: File) => {
    if (stage === "parsing") return; // one read at a time
    const id = ++ticket.current;
    setFileName(f.name);
    setError("");
    setStage("parsing");
    try {
      const parsed = await parseResumeFile(f);
      if (ticket.current !== id) return;
      setResult(parsed);
      setStage("review");
    } catch (e) {
      if (ticket.current !== id) return;
      setError((e as Error)?.message || "That file couldn't be read.");
      setStage("upload");
    }
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) handleFile(f);
  };

  // Importing replaces the resume being built — say so when there is real work to lose.
  // Checked when it matters, not when the page loaded. The sample and a blank resume are nothing to lose.
  const existing = stage === "review" || stage === "template" ? loadOwnDraft() : null;

  const backupCurrent = () => {
    const { data } = loadResume();
    downloadBlob(new Blob([serializeBackup(data, loadSettings())], { type: "application/json" }), `${exportFileName(data.personal.fullName)}_backup.json`);
    toast.success("Backup file saved");
  };

  const finish = () => {
    if (!result) return;
    const data = normalizeResume(result.data);
    if (onImport) {
      onImport(data, template);
    } else {
      if (!persist(data, normalizeSettings({ ...DEFAULT_SETTINGS, template }))) {
        toast.error("This browser wouldn't save the imported resume (storage is full or blocked).");
        return;
      }
      navigate(`/builder?template=${template}`);
    }
    setOpen(false);
  };

  const d = result?.data;
  const found = d
    ? [
        { label: "Name", value: d.personal.fullName },
        { label: "Job title", value: d.personal.jobTitle },
        { label: "Email", value: d.personal.email },
        { label: "Phone", value: d.personal.phone },
        { label: "Location", value: d.personal.location },
        { label: "Summary", value: d.summary ? `${d.summary.trim().split(/\s+/).length} words` : "" },
        { label: "Work experience", value: d.experience.length ? `${d.experience.length} — ${d.experience.map((e) => e.title || e.company).filter(Boolean).slice(0, 3).join(", ")}` : "" },
        { label: "Education", value: d.education.length ? `${d.education.length} — ${d.education.map((e) => e.degree || e.school).filter(Boolean).slice(0, 2).join(", ")}` : "" },
        { label: "Skills", value: d.skills.technical.length + d.skills.soft.length ? `${d.skills.technical.length + d.skills.soft.length} found` : "" },
        { label: "Projects", value: d.projects.length ? `${d.projects.length} found` : "" },
        { label: "Certifications", value: d.certifications.length ? `${d.certifications.length} found` : "" },
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {openProp === undefined && (
        <DialogTrigger asChild>
          {trigger || (
            <Button size="lg" variant="outline">
              <Upload className="w-4 h-4" /> Upload Existing Resume
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent className="max-w-4xl w-[calc(100vw-1rem)] max-h-[92dvh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle>Upload your resume</DialogTitle>
          <DialogDescription>
            We read your details from a PDF or Word file, you check them, then pick a template.
          </DialogDescription>
        </DialogHeader>

        <ol className="flex flex-wrap gap-x-3 gap-y-1 text-xs" aria-label="Steps">
          {STEPS.map((s, i) => {
            const at = STAGE_INDEX[stage];
            return (
              <li key={s} aria-current={i === at ? "step" : undefined}
                className={cn("flex items-center gap-1.5 font-medium", i === at ? "text-primary-strong" : i < at ? "text-success" : "text-muted-foreground")}>
                <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border text-[11px]", i === at && "border-primary-strong bg-primary-strong text-primary-foreground", i < at && "border-success bg-success text-success-foreground")}>
                  {i < at ? <CheckCircle2 className="h-3 w-3" /> : i + 1}
                </span>
                {s}
              </li>
            );
          })}
        </ol>

        {stage === "upload" && (
          <div className="space-y-3">
            {error && (
              <div role="alert" className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span><span className="font-semibold">{fileName ? `"${fileName}" couldn't be used. ` : ""}</span>{error}</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
              onDragOver={(e) => e.preventDefault()}
              className="block w-full rounded-xl border-2 border-dashed p-8 text-center transition-colors hover:border-primary-strong hover:bg-accent sm:p-10"
            >
              <FileUp className="mx-auto mb-3 h-10 w-10 text-primary-strong" />
              <span className="block font-medium">Choose a file, or drop it here</span>
              <span className="field-hint mt-1 block">Accepted: PDF (.pdf) and Word (.docx) · Up to 5 MB · Text-based files only (scanned pictures can't be read)</span>
            </button>
            <input ref={fileRef} type="file" accept={ACCEPT} className="hidden" onChange={onPick} aria-label="Resume file" />
            <p className="field-hint">
              Privacy: your file is read inside your browser. Its text is then sent to our AI service so your details can be sorted into the right sections. If that service can't be reached, a simpler reader that stays in your browser is used instead.
            </p>
          </div>
        )}

        {stage === "parsing" && (
          <div className="space-y-3 py-10 text-center" role="status" aria-live="polite">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary-strong" />
            <p className="font-medium">Reading {fileName}…</p>
            <p className="field-hint">Extracting the text, then sorting your details into sections. This can take up to a minute.</p>
            <Button variant="outline" size="sm" onClick={reset}>Cancel</Button>
          </div>
        )}

        {stage === "review" && d && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium"><FileText className="h-4 w-4" /> {fileName}</span>
              {result!.usedAI ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success"><Sparkles className="h-3 w-3" /> Sorted with AI</span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning"><CircleAlert className="h-3 w-3" /> Basic reader used</span>
              )}
            </div>
            {!result!.usedAI && (
              <p className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">The AI service wasn't available, so only the basics could be read. Expect to fix job titles, dates and sections by hand in the builder.</p>
            )}
            <div>
              <h3 className="text-sm font-semibold">What we found</h3>
              <dl className="mt-2 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                {found.map((f) => (
                  <div key={f.label} className="flex gap-2 border-b py-1.5">
                    <dt className="w-32 shrink-0 text-muted-foreground">{f.label}</dt>
                    <dd className={cn("min-w-0 break-words", f.value ? "font-medium" : "text-warning")}>{f.value || "Not found"}</dd>
                  </div>
                ))}
              </dl>
              <p className="field-hint mt-2">Automatic reading can miss or misplace details. You can correct everything in the builder.</p>
            </div>
            {existing && (
              <div className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">
                <p>You already have a resume in the builder{existing.personal.fullName.trim() ? ` (${existing.personal.fullName.trim()})` : ""}. Continuing will replace it with this uploaded one.</p>
                <Button size="sm" variant="outline" onClick={backupCurrent}><Save className="h-4 w-4" /> Save a backup of my current resume first</Button>
              </div>
            )}
            <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
              <Button variant="outline" onClick={reset}>Upload a different file</Button>
              <Button onClick={() => setStage("template")}>Next: choose a template <ArrowRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}

        {stage === "template" && d && (
          <div className="space-y-4">
            <TemplateGallery
              data={d}
              selected={template}
              onUse={setTemplate}
              useLabel="Select"
              gridClassName="grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
            />
            {existing && (
              <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">
                Continuing will replace the resume already in your builder.
              </p>
            )}
            <div className="sticky bottom-0 -mx-4 -mb-4 flex flex-wrap justify-between gap-2 border-t bg-background px-4 py-3 sm:-mx-6 sm:-mb-6 sm:px-6">
              <Button variant="outline" onClick={() => setStage("review")}><ArrowLeft className="h-4 w-4" /> Back</Button>
              <Button onClick={finish} variant={existing ? "destructive" : "default"}>
                {existing ? "Replace my resume and continue" : "Continue to Builder"} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
