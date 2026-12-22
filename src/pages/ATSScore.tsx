import { useEffect, useMemo, useRef, useState } from "react";
import SEO from "@/components/SEO";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScorePanel } from "@/components/resume/ScorePanel";
import { WeightsEditor } from "@/components/resume/WeightsEditor";
import { loadResume, loadSettings, persist } from "@/store/resumeStore";
import { loadOwnDraft } from "@/lib/draft";
import { normalizeResume } from "@/lib/resumeData";
import { serializeBackup } from "@/lib/backup";
import { downloadBlob } from "@/lib/exportPdf";
import { exportFileName } from "@/lib/resumeFormat";
import { parseResumeFile } from "@/lib/resumeParser";
import { DEFAULT_RESUME, ResumeData } from "@/types/resume";
import { CategoryWeights, loadWeights, saveWeights } from "@/lib/resumeScore";
import { toast } from "sonner";
import { ArrowRight, ChevronRight, FileSearch, FileUp, Gauge, Loader2, PencilLine, RefreshCw, Save, Settings2 } from "lucide-react";

type Source =
  | { kind: "upload"; data: ResumeData; fileName: string; usedAI: boolean }
  | { kind: "saved"; data: ResumeData }
  | { kind: "sample"; data: ResumeData };

const ACCEPT = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export default function ATSScore() {
  const navigate = useNavigate();
  const draft = useMemo(() => loadOwnDraft(), []);
  const [source, setSource] = useState<Source | null>(null);
  const [parsing, setParsing] = useState<string | null>(null); // file name while reading
  const [error, setError] = useState("");
  const [weights, setWeights] = useState<CategoryWeights>(() => loadWeights());
  const [confirmReplace, setConfirmReplace] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  // Only the newest request may report back, and never after the page has been left.
  const ticket = useRef(0);
  useEffect(() => () => { ticket.current++; }, []);

  useEffect(() => { saveWeights(weights); }, [weights]);

  const show = (s: Source) => {
    setSource(s);
    setError("");
    setTimeout(() => resultRef.current?.focus(), 50);
  };

  const handleFile = async (f: File) => {
    if (parsing) return;
    const id = ++ticket.current;
    setParsing(f.name);
    setError("");
    try {
      const { data, usedAI } = await parseResumeFile(f);
      if (ticket.current !== id) return;
      show({ kind: "upload", data, fileName: f.name, usedAI });
    } catch (e) {
      if (ticket.current !== id) return;
      setError((e as Error)?.message || "That file couldn't be read.");
    } finally {
      if (ticket.current === id) setParsing(null);
    }
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) handleFile(f);
  };

  const reset = () => {
    ticket.current++;
    setParsing(null);
    setSource(null);
    setError("");
  };

  /** Put the analysed resume into the builder. An existing resume is only replaced after the person agrees. */
  const moveToBuilder = () => {
    if (!source) return;
    if (!persist(normalizeResume(source.data), loadSettings())) {
      toast.error("This browser wouldn't save the resume (storage is full or blocked).");
      return;
    }
    navigate("/builder");
  };
  const improve = () => {
    if (!source || source.kind === "saved") return navigate("/builder");
    if (loadOwnDraft()) setConfirmReplace(true);
    else moveToBuilder();
  };
  const backupCurrent = () => {
    const { data } = loadResume();
    downloadBlob(new Blob([serializeBackup(data, loadSettings())], { type: "application/json" }), `${exportFileName(data.personal.fullName)}_backup.json`);
    toast.success("Backup file saved");
  };

  const sourceLabel = !source
    ? ""
    : source.kind === "upload"
      ? `Uploaded file: ${source.fileName}`
      : source.kind === "saved"
        ? `Your resume from the builder${source.data.personal.fullName.trim() ? ` (${source.data.personal.fullName.trim()})` : ""}`
        : "Sample resume (Alex Morgan) — not your own";

  const choice = "panel flex h-full flex-col items-start gap-2 p-5 text-left transition-colors";

  return (
    <>
      <SEO
        title="ATS Score Checker — Test Your Resume for Free | Job Resume"
        description="Upload a resume or use your saved draft to get an instant ATS compatibility score with configurable weights for skills, experience, education, and keywords."
        path="/ats-score"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Job Resume ATS Score Checker",
          url: "https://jobresume.lovable.app/ats-score",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <div className="container max-w-5xl py-6 sm:py-10">
        <div className="mb-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary-strong">
            <Gauge className="h-3.5 w-3.5" /> ATS Score Checker
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl md:text-4xl">Check your resume's ATS score</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            See an estimated score, what already works, and what to improve. Add a job description to compare keywords.
          </p>
        </div>

        {!source ? (
          <section aria-labelledby="choose-heading">
            <h2 id="choose-heading" className="mb-3 text-base font-semibold">Which resume should be checked?</h2>
            <ul className="grid gap-4 md:grid-cols-3">
              <li>
                <button
                  type="button"
                  disabled={!!parsing}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
                  className={`${choice} w-full border-dashed hover:border-primary-strong disabled:opacity-70`}
                >
                  {parsing ? <Loader2 className="h-7 w-7 animate-spin text-primary-strong" /> : <FileUp className="h-7 w-7 text-primary-strong" />}
                  <span className="font-semibold">{parsing ? "Reading your resume…" : "Upload a Resume"}</span>
                  <span className="field-hint">
                    {parsing ? parsing : "PDF or Word (.docx), up to 5 MB. Click to choose a file or drop it here."}
                  </span>
                </button>
                <input ref={fileRef} type="file" accept={ACCEPT} className="hidden" onChange={onPick} aria-label="Resume file to check" />
              </li>
              <li>
                {draft ? (
                  <button type="button" disabled={!!parsing} onClick={() => show({ kind: "saved", data: draft })} className={`${choice} w-full hover:border-primary-strong`}>
                    <FileSearch className="h-7 w-7 text-primary-strong" />
                    <span className="font-semibold">Analyze My Existing Resume</span>
                    <span className="field-hint">The resume you are building in this browser{draft.personal.fullName.trim() ? `, for ${draft.personal.fullName.trim()}` : ""}.</span>
                  </button>
                ) : (
                  <div className={`${choice} bg-muted/50`}>
                    <FileSearch className="h-7 w-7 text-muted-foreground" />
                    <span className="font-semibold">Analyze My Existing Resume</span>
                    <span className="field-hint">You haven't written a resume in this browser yet.</span>
                    <Button asChild size="sm" variant="outline" className="mt-auto"><Link to="/builder?start=blank">Start one in the builder</Link></Button>
                  </div>
                )}
              </li>
              <li>
                <button type="button" disabled={!!parsing} onClick={() => show({ kind: "sample", data: normalizeResume(DEFAULT_RESUME) })} className={`${choice} w-full hover:border-primary-strong`}>
                  <Gauge className="h-7 w-7 text-primary-strong" />
                  <span className="font-semibold">Try a Sample Resume</span>
                  <span className="field-hint">See how the check works with our example resume before using your own.</span>
                </button>
              </li>
            </ul>
            {parsing && <Button variant="ghost" size="sm" className="mt-3" onClick={reset}>Cancel</Button>}
            {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm font-medium text-destructive">{error}</p>}
            <p className="field-hint mt-4 max-w-3xl">
              Privacy: an uploaded file is read inside your browser, then its text is sent to our AI service so the details can be sorted into sections. If that service can't be reached, a simpler reader that stays in your browser is used. Scoring itself happens in your browser.
            </p>
          </section>
        ) : (
          <div ref={resultRef} tabIndex={-1} className="space-y-4 outline-none">
            <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="field-hint">Resume being checked</p>
                <p className="break-words font-semibold" data-testid="ats-source">{sourceLabel}</p>
                {source.kind === "upload" && (
                  <p className="field-hint">{source.usedAI ? "Details sorted with AI." : "AI wasn't available, so a simpler reader was used — some details may be missing."} Please check them in the builder.</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={reset}><RefreshCw className="h-4 w-4" /> Check another resume</Button>
                <Button onClick={improve}><PencilLine className="h-4 w-4" /> Improve in Builder</Button>
              </div>
            </div>

            <ScorePanel data={source.data} weights={weights} wide />

            <Collapsible className="panel">
              <CollapsibleTrigger className="group flex min-h-[52px] w-full items-center gap-2 rounded-xl px-4 py-3 text-left hover:bg-accent">
                <Settings2 className="h-4 w-4 text-primary-strong" />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">Advanced settings</span>
                  <span className="field-hint block">Change how much each category counts toward the score</span>
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
              </CollapsibleTrigger>
              <CollapsibleContent className="border-t p-4 sm:p-5">
                <WeightsEditor value={weights} onChange={setWeights} />
                <p className="field-hint mt-4">Your weights are remembered in this browser.</p>
              </CollapsibleContent>
            </Collapsible>

            <div className="flex justify-end">
              <Button size="lg" onClick={improve}>Improve in Builder <ArrowRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={confirmReplace} onOpenChange={setConfirmReplace}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-md">
          <DialogHeader>
            <DialogTitle>Replace the resume in your builder?</DialogTitle>
            <DialogDescription>
              You already have a resume in the builder. Opening {source?.kind === "sample" ? "the sample" : "this uploaded resume"} there will replace it. Save a backup first if you want to keep it.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Button variant="outline" onClick={backupCurrent}><Save className="h-4 w-4" /> Save a backup of my current resume</Button>
            <Button variant="destructive" onClick={moveToBuilder}>Replace and open the builder</Button>
            <Button variant="ghost" onClick={() => { setConfirmReplace(false); navigate("/builder"); }}>Keep my resume and open the builder</Button>
            <Button variant="ghost" onClick={() => setConfirmReplace(false)}>Cancel</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
