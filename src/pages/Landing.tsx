import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { DEFAULT_RESUME, DEFAULT_SETTINGS, TEMPLATES } from "@/types/resume";
import { ResumeThumb } from "@/components/resume/ResumePaper";
import { TemplateGallery } from "@/components/resume/TemplateGallery";
import { UploadResumeDialog } from "@/components/UploadResumeDialog";
import { CreatorSection } from "@/components/CreatorSection";
import { loadOwnDraft } from "@/lib/draft";
import {
  Sparkles, Download, Palette, Shield, FileText, CheckCircle2, ArrowRight, Wand2, Gauge, Upload, FilePlus2, Eye,
} from "lucide-react";

const COUNT = TEMPLATES.length;

const FEATURES = [
  { icon: Sparkles, title: "AI writing assistance", desc: "Draft a summary, bullet points and skill ideas for your role. You review every suggestion before it is used." },
  { icon: Palette, title: `${COUNT} professional templates`, desc: "Modern, classic, minimal, creative and two-column layouts. Switch any time without losing content." },
  { icon: Gauge, title: "ATS score estimate", desc: "See what to improve, adjust how each part is weighted, and compare your resume with a job description." },
  { icon: Download, title: "PDF and Word export", desc: "A PDF that matches the preview, plus an editable Word file styled like your template. No watermark." },
  { icon: Shield, title: "Private by design", desc: "No account. Your resume is saved in this browser. Text is sent to the AI helper only when you use an AI button or upload a file." },
  { icon: Upload, title: "Import your existing resume", desc: "Upload a PDF or Word file, check the details that were read, then pick a template." },
];

const STEPS = [
  { n: "1", icon: FileText, t: "Add your details", d: "Start blank, try the sample, or upload your current resume. A guided editor walks you through each section." },
  { n: "2", icon: Wand2, t: "Refine and style", d: "Use AI suggestions where they help, pick a template, and check the ATS estimate." },
  { n: "3", icon: Download, t: "Export and apply", d: "Download a PDF or an editable Word file, or print it. No watermark, ever." },
];

export default function Landing() {
  const navigate = useNavigate();
  const draft = useMemo(() => loadOwnDraft(), []);
  const draftName = draft?.personal.fullName.trim();

  return (
    <>
      <SEO
        title="Job Resume | Free AI Resume Builder, No Login Required"
        description="Build an ATS-friendly resume with 17 templates, AI suggestions, and instant PDF or DOCX export. 100% free, no signup, runs in your browser."
        path="/"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Job Resume",
            url: "https://jobresume.lovable.app/",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            description: "Free AI-powered resume builder with ATS scoring, 17 templates, and PDF/DOCX export.",
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Job Resume",
            url: "https://jobresume.lovable.app/",
            logo: "https://jobresume.lovable.app/app-icon.png",
          },
        ]}
      />

      {/* Hero */}
      <section className="overflow-hidden border-b">
        <div className="container grid items-center gap-8 py-8 sm:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-16">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary-strong">
              <Sparkles className="h-3.5 w-3.5" /> {COUNT} templates · AI writing help · ATS score
            </span>
            <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Build an interview-ready <span className="text-gradient">resume in minutes.</span>
            </h1>
            <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
              Fill in a guided editor, see the page update as you type, and download a PDF or Word file when you're happy with it.
            </p>

            {draft ? (
              <div className="space-y-3">
                <p className="text-sm font-medium" data-testid="draft-note">
                  You have a resume in progress{draftName ? ` for ${draftName}` : ""}.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button asChild size="lg" className="shadow-glow">
                    <Link to="/builder">Continue Resume <ArrowRight className="h-4 w-4" /></Link>
                  </Button>
                  <UploadResumeDialog trigger={<Button size="lg" variant="outline"><Upload className="h-4 w-4" /> Upload Existing Resume</Button>} />
                  <Button asChild size="lg" variant="ghost">
                    <Link to="/#templates">Browse Templates</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button asChild size="lg" className="shadow-glow">
                  <Link to="/builder?start=blank"><FilePlus2 className="h-4 w-4" /> Start Blank Resume</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/builder?start=sample"><Eye className="h-4 w-4" /> Try Sample Resume</Link>
                </Button>
                <UploadResumeDialog trigger={<Button size="lg" variant="outline"><Upload className="h-4 w-4" /> Upload Existing Resume</Button>} />
              </div>
            )}

            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {["No sign-up", "No watermark", "Free to use"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" /> {t}</li>
              ))}
            </ul>
          </div>

          {/* The same sample page at every width: small on phones, larger beside the text on desktop. */}
          <div className="mx-auto w-full max-w-[220px] sm:max-w-xs lg:max-w-md">
            <div className="overflow-hidden rounded-xl border bg-white shadow-elegant">
              <ResumeThumb data={DEFAULT_RESUME} settings={DEFAULT_SETTINGS} />
            </div>
            <p className="field-hint mt-2 text-center">Sample resume in the Modern template</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section-y bg-muted/50">
        <div className="container">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Everything you need to apply with confidence</h2>
            <p className="mt-2 text-muted-foreground">Six tools, one editor.</p>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="panel flex h-full gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary-strong">
                  <f.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="section-y">
        <div className="container">
          <div className="mx-auto mb-6 max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Choose from {COUNT} templates</h2>
            <p className="mt-2 text-muted-foreground">Filter by layout or style, open a full-size preview, then start with the one you like. Colours and fonts can be changed later.</p>
          </div>
          <TemplateGallery
            data={draft ?? DEFAULT_RESUME}
            onUse={(id) => navigate(`/builder?template=${id}`)}
          />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="section-y bg-muted/50">
        <div className="container">
          <h2 className="mb-8 text-center font-display text-2xl font-bold sm:text-3xl">Three steps to a finished resume</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="panel flex h-full gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-strong font-display font-bold text-primary-foreground" aria-hidden>{s.n}</span>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-2 font-semibold"><s.icon className="h-4 w-4 text-primary-strong" /> {s.t}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Final call to action */}
      <section className="section-y">
        <div className="container">
          <div className="rounded-2xl bg-primary-strong px-6 py-8 text-center text-primary-foreground sm:px-10 sm:py-12">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl md:text-4xl">Ready when you are.</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm opacity-90 sm:text-base">
              Your work is saved automatically as you type, and you can come back to it on this device any time.
            </p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" variant="secondary">
                <Link to={draft ? "/builder" : "/builder?start=blank"}>{draft ? "Continue Resume" : "Start Blank Resume"} <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-primary-foreground/60 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <Link to="/ats-score"><Gauge className="h-4 w-4" /> Check an ATS score</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container pb-10 sm:pb-14">
        <CreatorSection />
      </div>
    </>
  );
}
