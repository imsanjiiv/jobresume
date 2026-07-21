import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileUp, Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { parseResumeFile } from "@/lib/resumeParser";
import { TEMPLATES, TemplateId, DEFAULT_SETTINGS, ResumeData } from "@/types/resume";
import { ResumePreview } from "@/components/resume/ResumePreview";
import { useNavigate } from "react-router-dom";

interface Props {
  trigger?: React.ReactNode;
}

const KEY_DATA = "resume.data.v1";
const KEY_SETTINGS = "resume.settings.v1";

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

  const startBuilding = () => {
    if (!data) return;
    const settings = { ...DEFAULT_SETTINGS, template };
    localStorage.setItem(KEY_DATA, JSON.stringify(data));
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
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
            <p className="text-xs text-muted-foreground mt-1">Supports .pdf and .docx · Max 5 MB · Stays in your browser</p>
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
                    <div className="aspect-[8.5/11] overflow-hidden bg-muted">
                      <div className="origin-top-left scale-[0.24] w-[794px] h-[1123px]">
                        <ResumePreview data={data} settings={{ ...DEFAULT_SETTINGS, template: t.id }} />
                      </div>
                    </div>
                    <div className="p-2">
                      <p className="text-xs font-semibold">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground">{t.category}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" onClick={reset}>Upload different file</Button>
              <Button onClick={startBuilding} className="gradient-hero text-primary-foreground shadow-glow">
                Continue to Builder <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
