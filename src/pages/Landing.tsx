import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { DEFAULT_RESUME, DEFAULT_SETTINGS, TEMPLATES } from "@/types/resume";
import { ResumeThumb } from "@/components/resume/ResumePaper";
import { TemplateGallery } from "@/components/resume/TemplateGallery";
import { UploadResumeDialog } from "@/components/UploadResumeDialog";
import { CreatorSection } from "@/components/CreatorSection";
import { loadOwnDraft } from "@/lib/draft";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Sparkles, Download, Palette, Shield, FileText, CheckCircle2, ArrowRight, Wand2, Gauge, Upload, FilePlus2, Eye, AlertCircle, Lock, Minus, Plus, Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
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
  { q: "Is Job Resume free to use?", a: "Yes. Building, editing and downloading a resume is free. There is no paid plan and no watermark on the files you download." },
  { q: "Do I need to sign up or log in?", a: "No. There are no accounts. Your resume is saved automatically in this browser on this device, so it will not appear on another device and is removed if you clear your browser data. Use \"Save backup file\" in the download menu to keep a copy or move it elsewhere." },
  { q: "Can I download my resume as PDF and Word (DOCX)?", a: "Yes. The PDF matches the on-screen preview and its text can be selected and copied. The Word file is editable and styled like your chosen template, though it is not a pixel-exact copy of the PDF. You can also print directly." },
  { q: "Can I import a resume I already have?", a: "Yes. Upload a PDF or Word (.docx) file, check the details that were read from it, correct anything that is wrong, and then choose a template. Files that are only scanned images may not be readable." },
  { q: "Can I switch templates after I start?", a: `Yes. You can change between all ${COUNT} templates at any time. Only the look changes — everything you wrote stays.` },
  { q: "How does the AI assistance work?", a: "AI buttons suggest a summary, career objective, bullet points and skills for your job title, can reword text you wrote, and can compare your resume with a job description. Every suggestion opens for review first: nothing changes in your resume until you accept it, and you should keep only what is true for you." },
  { q: "Where is my data stored, and is it private?", a: "Your draft stays in this browser. Text leaves your device only when you use an AI-powered feature or upload a resume file to be read: then the relevant text is sent to an AI service to produce the result. Job Resume does not keep it in an account or database." },
];

const PRIVACY = [
  "Your draft and settings are stored locally in this browser. Job Resume has no accounts and no database of resumes.",
  "When you use an AI-powered feature, or upload a resume to be read, the text involved (which can include extracted text from your file) is transmitted to an AI service — Google Gemini, with Lovable AI as a backup — to produce the result.",
  "That provider handles the text under its own terms, so remove anything you would not want to share before using those features. Everything else in the builder works without them.",
];

export default function Landing() {
  const navigate = useNavigate();
  const draft = useMemo(() => loadOwnDraft(), []);
  const draftName = draft?.personal.fullName.trim();
  const [faqQuery, setFaqQuery] = useState("");
  const faqs = useMemo(() => {
    const words = faqQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return FAQS.filter((f) => words.every((w) => `${f.q} ${f.a}`.toLowerCase().includes(w)));
  }, [faqQuery]);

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
      <section className="overflow-hidden border-b bg-secondary/40">
        <div className="container grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-16">
          <div className="animate-fade-in space-y-6">
            <div className="space-y-4">
              <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Build an interview-ready <span className="text-gradient">resume in minutes.</span>
              </h1>
              <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
                Fill in a guided editor, see the page update as you type, and download a PDF or Word file when you're happy with it.
              </p>
            </div>

            {draft ? (
              <div className="space-y-3">
                <p className="text-sm font-medium" data-testid="draft-note">
                  You have a resume in progress{draftName ? ` for ${draftName}` : ""}.
                </p>
                <Button asChild size="lg" className="h-12 w-full px-8 text-base shadow-glow sm:w-auto">
                  <Link to="/builder">Continue Resume <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <div className="grid gap-2 sm:flex sm:flex-wrap sm:gap-3">
                  <UploadResumeDialog trigger={<Button variant="outline" className="h-11"><Upload className="h-4 w-4" /> Upload Existing Resume</Button>} />
                  <Button asChild variant="outline" className="h-11">
                    <Link to="/#templates"><Palette className="h-4 w-4" /> Browse Templates</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Button asChild size="lg" className="h-12 w-full px-8 text-base shadow-glow sm:w-auto">
                  <Link to="/builder?start=blank"><FilePlus2 className="h-4 w-4" /> Start Blank Resume</Link>
                </Button>
                <div className="grid gap-2 sm:flex sm:flex-wrap sm:gap-3">
                  <Button asChild variant="outline" className="h-11">
                    <Link to="/builder?start=sample"><Eye className="h-4 w-4" /> Try Sample Resume</Link>
                  </Button>
                  <UploadResumeDialog trigger={<Button variant="outline" className="h-11"><Upload className="h-4 w-4" /> Upload Existing Resume</Button>} />
                </div>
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

      {/* FAQs and privacy */}
      <section id="faq" className="section-y">
        <div className="container">
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="min-w-0">
              <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Frequently Asked <span className="block">Questions</span>
              </h2>
              <div className="relative mt-5">
                <Input
                  type="search"
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                  placeholder="Search question here"
                  aria-label="Search the questions"
                  className="h-12 rounded-full border-transparent bg-muted pl-5 pr-12"
                />
                <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              </div>
              {faqs.length === 0 ? (
                <p className="mt-5 text-sm text-muted-foreground" role="status">
                  No question matches "{faqQuery.trim()}".{" "}
                  <button type="button" className="font-medium text-primary-strong underline underline-offset-2" onClick={() => setFaqQuery("")}>Show all questions</button>
                </p>
              ) : (
                <Accordion type="single" collapsible defaultValue={FAQS[0].q} className="mt-3">
                  {faqs.map((f) => (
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
              )}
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

          <aside id="privacy" aria-labelledby="privacy-heading" className="panel mt-8 scroll-mt-20 p-5 sm:mt-10 sm:p-6">
            <h2 id="privacy-heading" className="flex items-center gap-2 font-display text-lg font-bold">
              <Lock className="h-5 w-5 text-primary-strong" /> Your data and privacy
            </h2>
            <ul className="mt-3 grid gap-3 text-sm text-muted-foreground md:grid-cols-3 md:gap-6">
              {PRIVACY.map((t) => (
                <li key={t} className="flex gap-2"><Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary-strong" /> <span>{t}</span></li>
              ))}
            </ul>
          </aside>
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
