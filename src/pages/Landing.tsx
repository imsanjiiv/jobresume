import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { DEFAULT_RESUME, TEMPLATES } from "@/types/resume";
import { TemplateGallery } from "@/components/resume/TemplateGallery";
import { UploadResumeDialog } from "@/components/UploadResumeDialog";
import { CreatorSection } from "@/components/CreatorSection";
import { HeroShowcase } from "@/components/site/HeroShowcase";
import { loadOwnDraft } from "@/lib/draft";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Sparkles, Download, Palette, Shield, FileText, CheckCircle2, ArrowRight, Wand2, Gauge, Upload, Eye, AlertCircle, Minus, Plus,
} from "lucide-react";
import faqArt from "@/assets/faq-illustration.webp.asset.json";
import type { TemplateId } from "@/types/resume";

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

/** The six templates shown first; the rest appear under "View All". */
const POPULAR: TemplateId[] = ["modern", "professional", "minimal", "twoColumn", "creative", "classic"];

const ATS_POINTS = [
  "Upload a PDF or Word resume, or check the one you are building here",
  "See which checks pass and what to fix first",
  "Change how much skills, experience, education and keywords count",
  "Paste a job description to compare it with your resume",
];

const FAQS = [
  { q: "Is Job Resume free, and do I need to sign up?", a: "Yes! Job Resume is completely free. You can create, edit and download professional resumes without signing up, logging in, or paying any charges." },
  { q: "Can I download my resume as PDF and Word (DOCX)?", a: "Yes! You can download your resume in PDF or editable Word (DOCX) format without any watermarks." },
  { q: "Can I import an existing resume and switch templates?", a: `Yes! Upload your existing PDF or DOCX resume and choose from ${COUNT} professional templates. You can switch templates anytime without losing your resume content.` },
  { q: "How do AI assistance and ATS scoring work?", a: "AI assistance helps you improve your professional summary, work experience descriptions and skills. The ATS checker provides an estimated compatibility score, keyword analysis and personalized improvement suggestions to strengthen your resume." },
  { q: "Where is my data stored, and is it private?", a: "Your resume drafts are saved locally in your browser without requiring an account. Extracted resume text may be sent to the AI service when you use AI-powered features." },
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
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]}
      />

      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b bg-gradient-to-br from-background via-background to-primary/10">
        <div className="pointer-events-none absolute -left-24 -top-32 -z-10 h-80 w-80 rounded-full bg-primary/10 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-40 right-0 -z-10 h-96 w-96 rounded-full bg-primary/15 blur-3xl" aria-hidden />

        <div className="container grid items-center gap-10 pb-8 pt-10 sm:pt-12 md:grid-cols-2 md:gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-10 lg:pt-14">
          <div className="animate-fade-in space-y-6">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-strong sm:text-sm">
                <Sparkles className="h-3.5 w-3.5" aria-hidden /> AI-Powered Resume Builder
              </p>
              <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl md:text-4xl lg:text-5xl xl:text-6xl">
                <span className="block">Build your resume.</span>
                <span className="text-gradient block">Land your next job.</span>
              </h1>
              <p className="max-w-xl text-base text-muted-foreground sm:text-lg md:text-base lg:text-lg">
                Create a professional resume with AI assistance, {COUNT} beautiful templates and ATS analysis. Download your resume as PDF or Word in minutes.
              </p>
            </div>

            {draft ? (
              <div className="space-y-3">
                <p className="text-sm font-medium" data-testid="draft-note">
                  You have a resume in progress{draftName ? ` for ${draftName}` : ""}.
                </p>
                <Button asChild size="lg" className="h-12 w-full px-8 text-base shadow-glow sm:w-auto sm:min-w-[260px]">
                  <Link to="/builder">Continue Resume <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <div className="grid gap-2 sm:flex sm:flex-wrap sm:gap-3">
                  <UploadResumeDialog trigger={<Button variant="outline" className="h-11 bg-background/70"><Upload className="h-4 w-4" /> Upload Existing Resume</Button>} />
                  <Button asChild variant="outline" className="h-11 bg-background/70">
                    <Link to="/#templates"><Palette className="h-4 w-4" /> Browse Templates</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Button asChild size="lg" className="h-12 w-full px-8 text-base shadow-glow sm:w-auto sm:min-w-[260px]">
                  <Link to="/builder?start=blank">Create My Resume <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <div className="grid gap-2 sm:flex sm:flex-wrap sm:gap-3">
                  <UploadResumeDialog trigger={<Button variant="outline" className="h-11 bg-background/70"><Upload className="h-4 w-4" /> Upload Existing Resume</Button>} />
                  <Button asChild variant="outline" className="h-11 bg-background/70">
                    <Link to="/builder?start=sample"><Eye className="h-4 w-4" /> Try Sample Resume</Link>
                  </Button>
                </div>
              </div>
            )}

            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {["100% Free", "No Login Required", "No Watermark"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" /> {t}</li>
              ))}
            </ul>
          </div>

          <HeroShowcase />
        </div>

        <div className="container pb-8 lg:pb-10">
          <ul className="grid grid-cols-3 divide-x rounded-2xl border bg-background/70 py-3 text-center backdrop-blur sm:py-4" data-testid="hero-strip">
            {[
              [String(COUNT), "Professional Templates"],
              ["100% Free", "No hidden charges"],
              ["AI + ATS", "Smart resume tools"],
            ].map(([big, small]) => (
              <li key={small} className="px-2">
                <span className="block font-display text-lg font-bold text-primary-strong sm:text-2xl">{big}</span>
                <span className="block text-xs text-muted-foreground sm:text-sm">{small}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Popular templates */}
      <section id="templates" className="section-y">
        <div className="container">
          <div className="mx-auto mb-6 max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Popular templates</h2>
            <p className="mt-2 text-muted-foreground">
              Six of our {COUNT} designs. {draft ? "The previews show your own resume." : "The previews show sample content."} Colours and fonts can be changed later.
            </p>
          </div>
          <TemplateGallery
            data={draft ?? DEFAULT_RESUME}
            sampleContent={!draft}
            featured={POPULAR}
            gridClassName="grid-cols-2 md:grid-cols-3 xl:grid-cols-6"
            onUse={(id) => navigate(`/builder?template=${id}`)}
          />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section-y bg-muted/50">
        <div className="container">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Everything you need to apply with confidence</h2>
            <p className="mt-2 text-muted-foreground">Six tools in one editor.</p>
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

      {/* ATS score checker */}
      <section id="ats" className="section-y">
        <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Check your resume with the ATS Score Checker</h2>
            <p className="mt-2 text-muted-foreground">
              Many employers filter resumes with software before a person reads them. Get an estimate of how yours reads, with a clear list of what to improve.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {ATS_POINTS.map((t) => (
                <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> <span>{t}</span></li>
              ))}
            </ul>
            <Button asChild size="lg" className="mt-6 w-full sm:w-auto">
              <Link to="/ats-score"><Gauge className="h-4 w-4" /> Check My ATS Score</Link>
            </Button>
            <p className="field-hint mt-2">The score is an estimate to guide your edits, not a guarantee from any employer's system.</p>
          </div>

          <figure className="panel mx-auto w-full max-w-md p-5 sm:p-6" data-testid="ats-example">
            <figcaption className="mb-4 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">What a result looks like</span>
              <span className="rounded-full border border-warning/40 bg-warning/10 px-2.5 py-0.5 text-xs font-semibold text-warning">Example only</span>
            </figcaption>
            <div className="flex items-center gap-5">
              <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" role="img" aria-label="Example score: 78 out of 100">
                <circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" className="stroke-muted" />
                <circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" strokeLinecap="round" pathLength={100} strokeDasharray="78 100" transform="rotate(-90 50 50)" className="stroke-primary-strong" />
                <text x="50" y="50" textAnchor="middle" dominantBaseline="central" className="fill-foreground font-display text-[26px] font-bold">78</text>
              </svg>
              <ul className="min-w-0 space-y-2 text-sm">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> Contact details are complete</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> Skills section is filled in</li>
                <li className="flex gap-2"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" /> Summary could be longer</li>
              </ul>
            </div>
            <p className="field-hint mt-4">Illustration with made-up values. Your own score comes from your resume.</p>
          </figure>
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

      {/* FAQs */}
      <section id="faq" className="section-y">
        <div className="container">
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="min-w-0">
              <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Frequently Asked <span className="block">Questions</span>
              </h2>
              <Accordion type="single" collapsible className="mt-4">
                {FAQS.map((f) => (
                  <AccordionItem key={f.q} value={f.q}>
                    <AccordionTrigger className="group min-h-[52px] gap-3 text-left text-base hover:no-underline [&>svg]:hidden">
                      <span>{f.q}</span>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center text-primary-strong" aria-hidden>
                        <Plus className="h-4 w-4 group-data-[state=open]:hidden" />
                        <Minus className="hidden h-4 w-4 group-data-[state=open]:block" />
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pr-9 text-sm text-muted-foreground">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
            <img
              src={faqArt.url}
              alt=""
              width={1100}
              height={614}
              loading="lazy"
              className="mx-auto w-full max-w-sm mix-blend-multiply sm:max-w-md lg:max-w-none"
            />
          </div>
        </div>
      </section>

      {/* Meet the creator */}
      <div className="container pb-10 sm:pb-14">
        <CreatorSection />
      </div>

      {/* Final call to action */}
      <section className="pb-10 sm:pb-14">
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
    </>
  );
}
