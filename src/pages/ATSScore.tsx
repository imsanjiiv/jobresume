import { useEffect, useRef, useState } from "react";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScorePanel } from "@/components/resume/ScorePanel";
import { WeightsEditor } from "@/components/resume/WeightsEditor";
import { useResumeStore } from "@/store/resumeStore";
import { parseResumeFile } from "@/lib/resumeParser";
import { ResumeData } from "@/types/resume";
import { CategoryWeights, computeScore, loadWeights, saveWeights } from "@/lib/resumeScore";
import { toast } from "sonner";
import { ArrowLeft, FileUp, Gauge, Loader2, RefreshCw, Upload } from "lucide-react";

export default function ATSScore() {
  const { data: saved } = useResumeStore();
  const [uploaded, setUploaded] = useState<ResumeData | null>(null);
  const [parsing, setParsing] = useState(false);
  const [weights, setWeights] = useState<CategoryWeights>(() => loadWeights());
  const fileRef = useRef<HTMLInputElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => { saveWeights(weights); }, [weights]);

  const active = uploaded || saved;

  const handleFile = async (f: File) => {
    setParsing(true);
    try {
      const { data, usedAI } = await parseResumeFile(f);
      setUploaded(data);
      const { score } = computeScore(data, weights);
      toast.success(`ATS score: ${score}/100${usedAI ? " · extracted with AI" : ""}`);
      // Reveal the score panel right away
      setTimeout(() => scoreRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } catch (e: any) {
      toast.error(e?.message || "Failed to parse resume");
    } finally {
      setParsing(false);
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

  return (
    <div className="min-h-screen bg-background">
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
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b">
        <div className="container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
            <img src="/app-icon.png" alt="Job Resume logo" className="w-8 h-8" />
            Job Resume
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link to="/"><ArrowLeft className="w-4 h-4" /> Back</Link>
          </Button>
        </div>
      </header>

      <main className="container py-6 sm:py-10 md:py-14 max-w-3xl">
        <div className="text-center mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
            <Gauge className="w-3.5 h-3.5" /> ATS Score Checker
          </span>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold mt-4">
            Check your resume's ATS score
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-3">
            Upload a PDF/DOCX or score the resume you're building. Paste a job description for keyword matching.
          </p>
        </div>

        <div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed rounded-2xl p-8 text-center hover:border-primary transition-smooth cursor-pointer bg-card"
          onClick={() => !parsing && fileRef.current?.click()}
        >
          {parsing ? (
            <div className="space-y-2">
              <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" />
              <p className="font-medium">Extracting your resume…</p>
            </div>
          ) : (
            <>
              <FileUp className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="font-medium">
                {uploaded ? "Upload a different resume" : "Upload a resume to score"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Supports .pdf and .docx · Stays in your browser
              </p>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={onPick}
              />
            </>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Scoring:{" "}
            <span className="font-medium text-foreground">
              {uploaded ? "Uploaded resume" : "Your saved builder resume"}
            </span>
          </span>
          {uploaded && (
            <button
              className="inline-flex items-center gap-1 hover:text-foreground"
              onClick={() => setUploaded(null)}
            >
              <RefreshCw className="w-3 h-3" /> Use saved resume
            </button>
          )}
        </div>

        <div ref={scoreRef} className="mt-8 grid gap-6 md:grid-cols-[1fr_320px] scroll-mt-24">
          <div className="rounded-2xl border bg-card p-4 sm:p-6 shadow-sm order-1">
            <ScorePanel data={active} weights={weights} />
          </div>
          <aside className="rounded-2xl border bg-card p-4 sm:p-6 shadow-sm h-fit md:sticky md:top-24 order-2">
            <details className="md:!open" open>
              <summary className="md:hidden cursor-pointer text-sm font-semibold mb-3 select-none">
                Adjust scoring weights
              </summary>
              <WeightsEditor value={weights} onChange={setWeights} />
              <p className="text-[11px] text-muted-foreground mt-4">
                Adjust how much each category contributes to your overall score. Saved locally in your browser.
              </p>
            </details>
          </aside>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild className="gradient-hero text-primary-foreground shadow-glow">
            <Link to="/builder">
              <Upload className="w-4 h-4" /> Improve in Builder
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
