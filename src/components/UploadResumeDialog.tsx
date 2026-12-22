import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileUp, Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { parseResumeFile } from "@/lib/resumeParser";
import { TEMPLATES, TemplateId, DEFAULT_SETTINGS, ResumeData } from "@/types/resume";
import { ResumeThumb } from "@/components/resume/ResumePaper";
import { loadResume, persist } from "@/store/resumeStore";
import { isBlankResume, isSampleResume, normalizeResume, normalizeSettings } from "@/lib/resumeData";
import { useNavigate } from "react-router-dom";

interface Props {
  trigger?: React.ReactNode;
}


export function UploadResumeDialog({ trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<"upload" | "parsing" | "choose">("upload");
  const [data, setData] = useState<ResumeData | null>(null);
  const [template, setTemplate] = useState<TemplateId>("modern");
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const reset = () => {
    setStage("upload");
    setData(null);
    setTemplate("modern");
  };

  const handleFile = async (f: File) => {
    setStage("parsing");
    try {
      const { data: parsed, usedAI } = await parseResumeFile(f);
      setData(parsed);
      setStage("choose");
      toast.success(usedAI ? "Resume extracted with AI" : "Resume extracted");
    } catch (e: any) {
      toast.error(e?.message || "Failed to parse resume");
      setStage("upload");
    }
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  // Importing replaces the resume being built — say so when there is real work to lose.
  // Checked when the choice is shown, not when the page loaded. The sample and a blank resume are nothing to lose.
  const hasOwnResume = (() => {
    if (stage !== "choose") return false;
    const current = loadResume().data;
    return !isSampleResume(current) && !isBlankResume(current);
  })();

  const startBuilding = () => {
    if (!data) return;
    if (!persist(normalizeResume(data), normalizeSettings({ ...DEFAULT_SETTINGS, template }))) {
      toast.error("This browser wouldn't save the imported resume (storage is full or blocked).");
      return;
    }
    setOpen(false);
    reset();
    navigate(`/builder?template=${template}`);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="lg" variant="outline">
            <Upload className="w-4 h-4" /> Upload Existing Resume
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl w-[calc(100vw-1rem)] max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>Upload your resume</DialogTitle>
          <DialogDescription>
            Upload a PDF or DOCX. We'll extract the content and let you pick a template to make it ATS-friendly.
          </DialogDescription>
        </DialogHeader>

        {stage === "upload" && (
          <div
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border-2 border-dashed rounded-2xl p-10 text-center hover:border-primary transition-smooth cursor-pointer"
            onClick={() => fileRef.current?.click()}
          >
            <FileUp className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium">Drop your resume here, or click to browse</p>
            <p className="text-xs text-muted-foreground mt-1">Supports .pdf and .docx · Max 5 MB · Text-based files only (scanned images can't be read)</p>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={onPick}
            />
          </div>
        )}

        {stage === "parsing" && (
          <div className="py-16 text-center space-y-3">
            <Loader2 className="w-10 h-10 mx-auto animate-spin text-primary" />
            <p className="font-medium">Extracting your resume…</p>
            <p className="text-xs text-muted-foreground">Reading text and structuring sections with AI.</p>
          </div>
        )}

        {stage === "choose" && data && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-success">
              <CheckCircle2 className="w-4 h-4" /> Extracted successfully. Pick a template to continue.
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-[50vh] overflow-y-auto p-1">
              {TEMPLATES.map((t) => {
                const active = template === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTemplate(t.id)}
                    className={`text-left rounded-xl border overflow-hidden bg-card transition-smooth ${active ? "ring-2 ring-primary border-primary shadow-glow" : "hover:border-primary/50"}`}
                  >
                    <ResumeThumb data={data} settings={{ ...DEFAULT_SETTINGS, template: t.id }} />
                    <div className="p-2">
                      <p className="text-xs font-semibold">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground">{t.ats ? "ATS-friendly" : t.category}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            {hasOwnResume && (
              <p className="text-sm rounded-lg border border-destructive/40 bg-destructive/5 p-3" role="alert">
                You already have a resume in the builder. Continuing will replace it with this uploaded one.
              </p>
            )}
            <p className="text-xs text-muted-foreground">Automatic extraction can miss or misplace details. Please review every step in the builder.</p>
            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t">
              <Button variant="outline" onClick={reset}>Upload different file</Button>
              <Button onClick={startBuilding} className="gradient-hero text-primary-foreground shadow-glow">
                {hasOwnResume ? "Replace my resume and continue" : "Continue to Builder"} <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
