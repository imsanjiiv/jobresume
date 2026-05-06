import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TEMPLATES, DEFAULT_RESUME, DEFAULT_SETTINGS, TemplateId } from "@/types/resume";
import { ResumePreview } from "@/components/resume/ResumePreview";
import {
  Sparkles, Download, Palette, Shield, Zap, FileText,
  CheckCircle2, ArrowRight, Star, Wand2, Gauge
} from "lucide-react";

const PAGE_W = 794;
const PAGE_H = 1123;

function ScaledPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / PAGE_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="relative rounded-2xl shadow-elegant overflow-hidden border bg-white max-w-md mx-auto animate-float w-full"
      style={{ height: PAGE_H * scale }}
    >
      <div style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <ResumePreview data={DEFAULT_RESUME} settings={DEFAULT_SETTINGS} />
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Sparkles, title: "AI-Powered Writing", desc: "Generate summaries, bullet points, and skill suggestions tailored to your job title." },
  { icon: Palette, title: "10+ Premium Templates", desc: "Modern, professional, creative, and minimal switch instantly with live preview." },
  { icon: Gauge, title: "ATS Score Checker", desc: "Real-time scoring and keyword matching so you beat the resume bots." },
  { icon: Download, title: "PDF, DOCX & Print", desc: "High-quality exports with no watermark. Your resume, your way." },
  { icon: Shield, title: "100% Private", desc: "No login required. Everything stays in your browser." },
  { icon: Zap, title: "Lightning Fast", desc: "Auto-saves as you type. Loads in under 2 seconds." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b">
        <div className="container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
            <img src="/app-icon.png" alt="Job Resume logo" className="w-8 h-8" />
            Job Resume
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-smooth">Features</a>
            <a href="#templates" className="text-muted-foreground hover:text-foreground transition-smooth">Templates</a>
            <a href="#how" className="text-muted-foreground hover:text-foreground transition-smooth">How it works</a>
          </nav>
          <Button asChild className="gradient-hero text-primary-foreground shadow-glow">
            <Link to="/builder">Build Resume <ArrowRight className="w-4 h-4" /></Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-glow pointer-events-none" />
        <div className="container relative py-20 md:py-28 grid lg:grid-cols-2 gap-12 items-center overflow-hidden px-4">
          <div className="space-y-6 animate-fade-in">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" /> AI-powered · No login required
            </span>
            <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-extrabold leading-tight tracking-tight break-words">
  Build a job winning{" "}
  <span className="text-gradient break-words">
    resume in minutes.
  </span>
</h1>
            <p className="text-lg text-muted-foreground max-w-xl">
              Beautiful templates. Smart AI suggestions. Real-time ATS scoring. Free, private, and instant your resume, perfected.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full">
              <Button asChild size="lg" className="gradient-hero text-primary-foreground shadow-glow">
                <Link to="/builder">Start Building Free <ArrowRight className="w-4 h-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#templates">Browse Templates</a>
              </Button>
            </div>
            <div className="flex items-center gap-6 pt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-success" /> No signup</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-success" /> No watermark</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-success" /> 100% free</span>
            </div>
          </div>
          <div className="relative animate-scale-in">
            <div className="absolute -inset-6 gradient-hero opacity-20 blur-3xl rounded-full" />
            <ScaledPreview />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold">Everything you need to land the interview</h2>
            <p className="text-muted-foreground mt-3">Powerful tools that make resume writing effortless.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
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
      <section id="templates" className="py-20">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold">Pick your perfect template</h2>
            <p className="text-muted-foreground mt-3">10 professionally designed templates. Switch anytime, customize colors and fonts.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {TEMPLATES.map((t) => (
              <Link
                key={t.id}
                to={`/builder?template=${t.id}`}
                className="group rounded-xl border bg-card overflow-hidden hover:shadow-elegant transition-smooth hover:-translate-y-1"
              >
                <div className="aspect-[8.5/11] overflow-hidden bg-muted">
                  <div className="origin-top-left scale-[0.32] w-[794px] h-[1123px]">
                    <ResumePreview
                      data={DEFAULT_RESUME}
                      settings={{ ...DEFAULT_SETTINGS, template: t.id as TemplateId }}
                    />
                  </div>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.category}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-smooth" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold">3 steps to a stunning resume</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "01", icon: FileText, t: "Fill in your info", d: "Walk through a clean step-by-step wizard. Demo data pre-filled." },
              { n: "02", icon: Wand2, t: "Polish with AI", d: "Generate summaries, bullet points, and skills tailored to you." },
              { n: "03", icon: Download, t: "Export & apply", d: "Download a high-quality PDF or DOCX. No watermark, ever." },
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
      <section className="py-20">
        <div className="container">
          <div className="rounded-3xl gradient-hero p-10 md:p-16 text-center text-primary-foreground shadow-elegant relative overflow-hidden">
            <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 30% 30%, white, transparent 50%)" }} />
            <div className="relative">
              <div className="flex justify-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-3">Your dream job is one resume away.</h2>
              <p className="opacity-90 mb-6 max-w-xl mx-auto">Join thousands building beautiful, ATS-friendly resumes in minutes no account needed.</p>
              <Button asChild size="lg" variant="secondary" className="text-foreground">
                <Link to="/builder">Start Building Now <ArrowRight className="w-4 h-4" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t bg-gradient-to-b from-background to-secondary/30 py-10 mt-16">
  <div className="container px-4 md:px-6">

    <div className="flex flex-col md:flex-row items-center justify-between gap-8">

      {/* Left Side - Job Resume */}
      <div className="flex items-center gap-4 text-center md:text-left">

        <img
          src="<footer className="border-t bg-gradient-to-b from-background to-secondary/30 py-10 mt-16">
  <div className="container px-4 md:px-6">

    <div className="flex flex-col md:flex-row items-center justify-between gap-8">

      {/* Left Side - Job Resume */}
      <div className="flex items-center gap-4 text-center md:text-left">

        <img
          src="https://aeddf3cd-2d56-459b-af88-59f5dea58e9d.lovableproject.com/app-icon.png"
          alt="Job Resume Logo"
          className="w-14 h-14 rounded-2xl shadow-md hover:scale-105 transition-transform duration-300"
        />

        <div>
          <h3 className="text-2xl font-bold text-foreground tracking-tight">
            Job Resume
          </h3>

          <p className="text-sm text-muted-foreground mt-1 max-w-md">
            Create professional ATS-friendly resumes in minutes with modern
            templates and AI-powered tools.
          </p>
        </div>
      </div>

      {/* Right Side - Sanjeev Kumar */}
      <div className="flex items-center gap-3">

        <img
          src="https://isanjiiv.github.io/assets/images/favicon.png"
          alt="Sanjeev Kumar Logo"
          className="w-12 h-12 rounded-full shadow-md hover:scale-105 transition-transform duration-300"
        />

        <div className="text-center md:text-right">
          <a
            href="https://isanjiiv.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-semibold text-primary hover:text-primary/80 transition-all duration-300"
          >
            Sanjeev Kumar
          </a>

          <p className="text-sm text-muted-foreground">
            IT Engineer & Developer
          </p>
        </div>
      </div>

    </div>

    {/* Bottom Section */}
    <div className="mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">

      <p className="text-center sm:text-left">
        © {new Date().getFullYear()} Job Resume. All rights reserved.
      </p>

      <div className="flex items-center gap-4 flex-wrap justify-center">
        <span className="hover:text-primary transition-colors cursor-pointer">
          ATS Friendly
        </span>

        <span className="hover:text-primary transition-colors cursor-pointer">
          Mobile Optimized
        </span>

        <span className="hover:text-primary transition-colors cursor-pointer">
          Fast & Responsive
        </span>
      </div>

    </div>

  </div>
  
<footer className="border-t bg-gradient-to-b from-background to-secondary/30 py-10 mt-16">
  <div className="container px-4 md:px-6">

    <div className="flex flex-col md:flex-row items-center justify-between gap-8">

      {/* Left Side - Job Resume */}
      <a
        href="https://jobresume.lovable.app/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 text-center md:text-left transition-all duration-300 hover:opacity-90"
      >
        <img
          src="https://jobresume.lovable.app/app-icon.png"
          alt="Job Resume Logo"
          className="w-16 h-16 object-contain bg-transparent shadow-none border-0 outline-none ring-0"
        />

        <div>
          <h3 className="text-2xl font-bold text-foreground tracking-tight">
            Job Resume
          </h3>

          <p className="text-sm text-muted-foreground mt-1 max-w-md">
            Create professional ATS-friendly resumes in minutes with modern
            templates and AI-powered tools.
          </p>
        </div>
      </a>

      {/* Right Side - Sanjeev Kumar */}
      <a
        href="https://isanjiiv.github.io/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 transition-all duration-300 hover:opacity-90"
      >
        <img
          src="https://isanjiiv.github.io/assets/images/favicon.png"
          alt="Sanjeev Kumar Logo"
          className="w-14 h-14 object-contain bg-transparent shadow-none border-0 outline-none ring-0"
        />

        <div className="text-center md:text-right">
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
        <span className="hover:text-primary transition-colors cursor-pointer">
          ATS Friendly
        </span>

        <span className="hover:text-primary transition-colors cursor-pointer">
          Mobile Optimized
        </span>

        <span className="hover:text-primary transition-colors cursor-pointer">
          Fast & Responsive
        </span>
      </div>

    </div>

  </div>
</footer>
</footer>
    </div>
  );
}
