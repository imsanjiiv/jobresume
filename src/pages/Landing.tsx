import { useState } from "react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { TEMPLATES, DEFAULT_RESUME, DEFAULT_SETTINGS, TemplateId } from "@/types/resume";
import { ResumeThumb } from "@/components/resume/ResumePaper";
import { UploadResumeDialog } from "@/components/UploadResumeDialog";
import { CreatorSection } from "@/components/CreatorSection";
import { CREATOR } from "@/lib/creator";
import {
  Sparkles, Download, Palette, Shield, Zap, FileText,
  CheckCircle2, ArrowRight, Star, Wand2, Gauge, Upload, Menu
} from "lucide-react";

function ScaledPreview() {
  return (
    <div className="relative rounded-2xl shadow-elegant overflow-hidden border bg-white max-w-md mx-auto animate-float w-full">
      <ResumeThumb data={DEFAULT_RESUME} settings={DEFAULT_SETTINGS} />
    </div>
  );
}

const FEATURES = [
  { icon: Sparkles, title: "AI writing assistance", desc: "Generate professional summaries, bullet points, and skill suggestions tailored to your role." },
  { icon: Palette, title: "17 professional templates", desc: "Modern, classic, minimal, creative and sidebar layouts. Switch anytime with live preview." },
  { icon: Gauge, title: "Real-time ATS scoring", desc: "Score your resume, adjust category weights, and match keywords against target job descriptions." },
  { icon: Download, title: "PDF & DOCX export", desc: "PDF with selectable text, plus an editable Word file styled like your template. No watermark." },
  { icon: Shield, title: "Private by design", desc: "No account required. Your resume is saved only in your browser. Text is sent to the AI helper only when you use an AI button or upload a file." },
  { icon: Upload, title: "Import your existing resume", desc: "Upload a PDF or DOCX and we'll extract your details into any template automatically." },
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  // Close the phone menu after a link is tapped. For links to a section of this page, scroll there
  // once the menu has closed — while it is open the page behind it cannot scroll.
  const goFromMenu = (e: React.MouseEvent<HTMLElement>) => {
    const link = (e.target as HTMLElement).closest("a");
    if (!link) return;
    setMenuOpen(false);
    const hash = link.getAttribute("href") || "";
    if (!hash.startsWith("#")) return;
    e.preventDefault();
    window.setTimeout(() => {
      document.querySelector(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", hash);
    }, 350);
  };
  return (
    <div className="min-h-screen bg-background">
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
      {/* Nav */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b">
        <div className="container flex items-center justify-between h-16 gap-2">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold shrink-0">
            <img src="/app-icon.png" alt="Job Resume logo" className="w-8 h-8" />
            Job Resume
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-smooth">Features</a>
            <a href="#templates" className="text-muted-foreground hover:text-foreground transition-smooth">Templates</a>
            <Link to="/ats-score" className="text-muted-foreground hover:text-foreground transition-smooth">ATS Score</Link>
            <Link to="/about" className="text-muted-foreground hover:text-foreground transition-smooth">About</Link>
            <a href="#how" className="text-muted-foreground hover:text-foreground transition-smooth">How it works</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/ats-score"><Gauge className="w-4 h-4" /> ATS Score</Link>
            </Button>
            <Button asChild className="gradient-hero text-primary-foreground shadow-glow hidden sm:inline-flex">
              <Link to="/builder">Build Resume <ArrowRight className="w-4 h-4" /></Link>
            </Button>
            <Button asChild size="sm" className="gradient-hero text-primary-foreground shadow-glow sm:hidden">
              <Link to="/builder">Build</Link>
            </Button>
            {/* Mobile hamburger */}
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button size="icon" variant="ghost" className="md:hidden tap-44" aria-label="Open menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">Links to the sections and pages of Job Resume.</SheetDescription>
                {/* Close the menu after any link is tapped, including links to sections of this page. */}
                <nav className="flex flex-col gap-1 pt-8 text-base" onClick={goFromMenu}>
                  <a href="#features" className="px-3 py-3 rounded-lg hover:bg-secondary">Features</a>
                  <a href="#templates" className="px-3 py-3 rounded-lg hover:bg-secondary">Templates</a>
                  <Link to="/ats-score" className="px-3 py-3 rounded-lg hover:bg-secondary">ATS Score</Link>
                  <Link to="/about" className="px-3 py-3 rounded-lg hover:bg-secondary">About</Link>
                  <a href="#how" className="px-3 py-3 rounded-lg hover:bg-secondary">How it works</a>
                  <Link to="/builder" className="mt-3 px-3 py-3 rounded-lg gradient-hero text-primary-foreground text-center font-medium">
                    Build Resume
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-glow pointer-events-none" />
        <div className="container relative py-12 sm:py-16 md:py-24 grid lg:grid-cols-2 gap-10 lg:gap-12 items-center overflow-hidden">
          <div className="space-y-5 sm:space-y-6 animate-fade-in">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" /> AI-assisted · No sign-up · Runs in your browser
            </span>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight break-words">
              Build an interview-ready{" "}
              <span className="text-gradient break-words">
                resume in minutes.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-xl">
              Pick from 17 professional templates, refine your content with AI assistance, and check your ATS score in real time. No account, no watermark, no cost.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full">
              <Button asChild size="lg" className="gradient-hero text-primary-foreground shadow-glow w-full sm:w-auto">
                <Link to="/builder">Start Building Free <ArrowRight className="w-4 h-4" /></Link>
              </Button>
              <UploadResumeDialog
                trigger={
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    <Upload className="w-4 h-4" /> Upload Existing Resume
                  </Button>
                }
              />
              <Button asChild size="lg" variant="ghost" className="w-full sm:w-auto">
                <a href="#templates">Browse Templates</a>
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs sm:text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-success" /> No sign-up required</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-success" /> No watermark</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-success" /> Free forever</span>
            </div>
          </div>
          <div className="relative animate-scale-in hidden sm:block">
            <div className="absolute -inset-6 gradient-hero opacity-20 blur-3xl rounded-full" />
            <ScaledPreview />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-14 sm:py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold">Everything you need to land the interview</h2>
            <p className="text-muted-foreground mt-3">Purpose-built tools for a faster, sharper resume.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {FEATURES.map((f) => {
              const I = f.icon;
              return (
                <div key={f.title} className="rounded-2xl border bg-card p-6 hover:shadow-elegant transition-smooth hover:-translate-y-1">
                  <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center text-primary-foreground mb-4">
                    <I className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold mb-1">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="py-14 sm:py-20">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold">Choose from 17 professional templates</h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-3">Modern, classic, minimal, creative and sidebar layouts. Colors and fonts are fully customizable.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {TEMPLATES.map((t) => (
              <Link
                key={t.id}
                to={`/builder?template=${t.id}`}
                className="group rounded-xl border bg-card overflow-hidden hover:shadow-elegant transition-smooth hover:-translate-y-1"
              >
                <ResumeThumb data={DEFAULT_RESUME} settings={{ ...DEFAULT_SETTINGS, template: t.id as TemplateId }} />
                <div className="p-3 flex items-center justify-between gap-2 border-t">
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.bestFor}</p>
                    {t.ats && <p className="text-[10px] font-semibold text-primary mt-0.5">ATS-friendly</p>}
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-smooth" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-14 sm:py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold">Three steps to a job-ready resume</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "01", icon: FileText, t: "Add your details", d: "Move through a guided step-by-step wizard. Sample content is pre-filled so you can start editing right away." },
              { n: "02", icon: Wand2, t: "Refine with AI", d: "Generate summaries, achievement-focused bullet points, and role-specific skills." },
              { n: "03", icon: Download, t: "Export and apply", d: "Download a pixel-perfect PDF or DOCX. No watermark, ever." },
            ].map((s) => {
              const I = s.icon;
              return (
                <div key={s.n} className="rounded-2xl border bg-card p-6 relative">
                  <span className="text-6xl font-display font-extrabold text-gradient opacity-30 absolute right-4 top-2">{s.n}</span>
                  <I className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-1">{s.t}</h3>
                  <p className="text-sm text-muted-foreground">{s.d}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-14 sm:py-20">
        <div className="container">
          <div className="rounded-3xl gradient-hero p-6 sm:p-10 md:p-16 text-center text-primary-foreground shadow-elegant relative overflow-hidden">
            <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 30% 30%, white, transparent 50%)" }} />
            <div className="relative">
              <h2 className="font-display text-2xl sm:text-3xl md:text-5xl font-extrabold mb-3">Start building your next resume today.</h2>
              <p className="text-sm sm:text-base opacity-90 mb-6 max-w-xl mx-auto">Free to use, no account required. Your resume is saved only in your browser.</p>
              <Button asChild size="lg" variant="secondary" className="text-foreground">
                <Link to="/builder">Start Building Now <ArrowRight className="w-4 h-4" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>


      {/* Meet the creator */}
      <div className="container py-14 sm:py-20">
        <CreatorSection />
      </div>
      <footer className="border-t bg-gradient-to-b from-background to-secondary/30 py-10 mt-16">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Left Side - Job Resume */}
            <a
              href="https://jobresume.lovable.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left transition-all duration-300 hover:opacity-90"
            >
              <img
                src="/app-icon.png"
                alt="Job Resume Logo"
                className="w-16 h-16 object-contain"
              />
              <div>
                <h3 className="text-2xl font-bold text-foreground tracking-tight">
                  Job Resume
                </h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-md">
                  Create ATS-friendly resumes in minutes with 17 modern templates and AI-powered writing tools.
                </p>
              </div>
            </a>

            {/* Right Side - Sanjeev Kumar */}
            <a
              href={CREATOR.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-right transition-all duration-300 hover:opacity-90"
            >
              <img
                src={CREATOR.photo}
                alt="Sanjeev Kumar"
                loading="lazy"
                className="w-14 h-14 object-cover rounded-full"
              />
              <div>
                <h4 className="text-lg font-semibold text-primary hover:text-primary/80 transition-all duration-300">
                  Sanjeev Kumar
                </h4>
                <p className="text-sm text-muted-foreground">
                  IT Engineer & Developer
                </p>
              </div>
            </a>
          </div>

          {/* Bottom Section */}
          <div className="mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <p className="text-center sm:text-left">
              © {new Date().getFullYear()} Job Resume. All rights reserved.
            </p>
            <div className="flex items-center gap-4 flex-wrap justify-center">
              <span className="hover:text-primary transition-colors cursor-pointer">17 templates</span>
              <span className="hover:text-primary transition-colors cursor-pointer">ATS score checker</span>
              <span className="hover:text-primary transition-colors cursor-pointer">PDF & DOCX export</span>
              <span className="hover:text-primary transition-colors cursor-pointer">Private & offline-friendly</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
