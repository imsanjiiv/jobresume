import { useEffect, useState } from "react";
import SEO from "@/components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import { useResumeStore } from "@/store/resumeStore";
import { ResumePaper } from "@/components/resume/ResumePaper";
import { PersonalStep } from "@/components/resume/steps/PersonalStep";
import { SummaryStep } from "@/components/resume/steps/SummaryStep";
import { ExperienceStep } from "@/components/resume/steps/ExperienceStep";
import { EducationStep } from "@/components/resume/steps/EducationStep";
import { SkillsStep } from "@/components/resume/steps/SkillsStep";
import { CertificationsStep } from "@/components/resume/steps/CertificationsStep";
import { CustomizePanel } from "@/components/resume/CustomizePanel";
import { ScorePanel } from "@/components/resume/ScorePanel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft, ArrowRight, Download, RotateCcw, Eye, FileType, FileDown,
  User, FileText, Briefcase, GraduationCap, Wrench, Award, Palette, Gauge, ChevronDown, SlidersHorizontal
} from "lucide-react";
import { buildDocxFromPageImages } from "@/lib/exportDocx";
import { toast } from "sonner";
import { ResumeData, ResumeSettings } from "@/types/resume";

const STEPS = [
  { id: "personal", label: "Personal", icon: User },
  { id: "summary", label: "Summary", icon: FileText },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "certifications", label: "Certs", icon: Award },
] as const;

export default function Builder() {
  const { data, setData, settings, setSettings, reset } = useResumeStore();
  const [step, setStep] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const updateData = (updater: (d: ResumeData) => ResumeData) => setData(updater(data));
  const updateSettings = (updater: (s: ResumeSettings) => ResumeSettings) => setSettings(updater(settings));

  // Apply ?template=ID from URL once on mount so template choice from Landing carries over
  useEffect(() => {
    const t = searchParams.get("template");
    if (t && t !== settings.template) {
      const valid = ["modern","professional","creative","minimal","executive","elegant","tech","compact","twoColumn","classic","bold","monogram","sidebar","timeline","gradient","academic","infographic"];
      if (valid.includes(t)) {
        setSettings({ ...settings, template: t as ResumeSettings["template"] });
      }
    }
    if (t) {
      searchParams.delete("template");
      setSearchParams(searchParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));


  const downloadPDF = async () => {
    const wrapper = document.querySelector<HTMLElement>(".resume-export-wrapper");
    const root = document.getElementById("resume-export");
    if (!root || !wrapper) return;
    toast.loading("Generating PDF…", { id: "pdf" });
    window.scrollTo(0, 0);
    // Move export node on-screen (invisible) so webfonts/layout are identical to preview.
    // Critical: html-to-image serialises the DOM into an SVG <foreignObject> which the
    // browser itself paints, so it needs the node to be part of a real layout.
    const prev = wrapper.getAttribute("style") || "";
    wrapper.setAttribute(
      "style",
      "position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1;"
    );
    try {
      const [{ jsPDF }, htmlToImage] = await Promise.all([
        import("jspdf"),
        import("html-to-image"),
      ]);
      // Wait for webfonts (Inter / Plus Jakarta Sans / etc.) so the exact family +
      // weight used in the preview is what gets rasterised — no fallback substitution.
      if (document.fonts && (document.fonts as unknown as { ready?: Promise<unknown> }).ready) {
        await (document.fonts as unknown as { ready: Promise<unknown> }).ready;
      }
      // Two rAFs so layout settles at the new position before capture.
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));

      const pages = Array.from(root.querySelectorAll<HTMLElement>(".resume-page"));
      if (pages.length === 0) {
        toast.error("Nothing to export", { id: "pdf" });
        return;
      }
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const PW = 210;
      const PH = 297;
      const A4_W_PX = 794;
      const A4_H_PX = 1123;
      for (let i = 0; i < pages.length; i++) {
        // html-to-image renders through the browser's own layout engine via
        // <foreignObject>, so flex centering, line-height, letter-spacing, and font
        // metrics on section headings match the preview exactly.
        const dataUrl = await htmlToImage.toPng(pages[i], {
          pixelRatio: 2,
          width: A4_W_PX,
          height: A4_H_PX,
          canvasWidth: A4_W_PX * 2,
          canvasHeight: A4_H_PX * 2,
          backgroundColor: "#ffffff",
          cacheBust: true,
          skipFonts: false,
          style: {
            transform: "none",
            margin: "0",
          },
        });
        if (i > 0) pdf.addPage();
        pdf.addImage(dataUrl, "PNG", 0, 0, PW, PH, undefined, "FAST");
      }
      pdf.save(`${(data.personal.fullName || "resume").replace(/\s+/g, "_")}.pdf`);
      toast.success("PDF downloaded", { id: "pdf" });
    } catch (e) {
      console.error(e);
      toast.error("PDF export failed", { id: "pdf" });
    } finally {
      wrapper.setAttribute("style", prev);
    }
  };

  const downloadDOCX = async () => {
    const wrapper = document.querySelector<HTMLElement>(".resume-export-wrapper");
    const root = document.getElementById("resume-export");
    if (!root || !wrapper) return;
    toast.loading("Generating DOCX…", { id: "docx" });
    window.scrollTo(0, 0);
    const prevStyle = wrapper.getAttribute("style") || "";
    wrapper.setAttribute(
      "style",
      "position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1;"
    );
    try {
      const htmlToImage = await import("html-to-image");
      if (document.fonts && (document.fonts as unknown as { ready?: Promise<unknown> }).ready) {
        await (document.fonts as unknown as { ready: Promise<unknown> }).ready;
      }
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));

      const pages = Array.from(root.querySelectorAll<HTMLElement>(".resume-page"));
      if (pages.length === 0) {
        toast.error("Nothing to export", { id: "docx" });
        return;
      }
      const A4_W_PX = 794;
      const A4_H_PX = 1123;
      const pageImages: string[] = [];
      for (const page of pages) {
        const dataUrl = await htmlToImage.toPng(page, {
          pixelRatio: 2,
          width: A4_W_PX,
          height: A4_H_PX,
          canvasWidth: A4_W_PX * 2,
          canvasHeight: A4_H_PX * 2,
          backgroundColor: "#ffffff",
          cacheBust: true,
          skipFonts: false,
          style: { transform: "none", margin: "0" },
        });
        pageImages.push(dataUrl);
      }
      const blob = await buildDocxFromPageImages(pageImages);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(data.personal.fullName || "resume").replace(/\s+/g, "_")}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("DOCX downloaded", { id: "docx" });
    } catch (e) {
      console.error(e);
      toast.error("DOCX export failed", { id: "docx" });
    } finally {
      wrapper.setAttribute("style", prevStyle);
    }
  };


  const ExportMenu = ({ variant = "hero", size = "sm", label = "Download", compactLabel = false }: { variant?: "hero" | "primary"; size?: "sm" | "default"; label?: string; compactLabel?: boolean }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size={size} className="gradient-hero text-primary-foreground shadow-glow">
          <Download className="w-4 h-4" />
          <span className={compactLabel ? "hidden sm:inline" : ""}>{label}</span>
          <ChevronDown className="w-4 h-4 opacity-80" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Choose format</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={downloadPDF}>
          <FileDown className="w-4 h-4 mr-2" /> Download as PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={downloadDOCX}>
          <FileType className="w-4 h-4 mr-2" /> Download as DOCX
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const renderStep = () => {
    switch (STEPS[step].id) {
      case "personal": return <PersonalStep data={data} setData={updateData} />;
      case "summary": return <SummaryStep data={data} setData={updateData} />;
      case "experience": return <ExperienceStep data={data} setData={updateData} />;
      case "education": return <EducationStep data={data} setData={updateData} />;
      case "skills": return <SkillsStep data={data} setData={updateData} />;
      case "certifications": return <CertificationsStep data={data} setData={updateData} />;
      default: return null;
    }
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Resume Builder — Create an ATS-Friendly Resume | Job Resume"
        description="Step-by-step resume builder with 17 templates, AI writing help, and one-click PDF or DOCX export. No signup required."
        path="/builder"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Job Resume Builder",
          url: "https://jobresume.lovable.app/builder",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b no-print">
        <div className="container flex items-center justify-between h-14 gap-2 px-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-display font-bold shrink-0">
            <img src="/app-icon.png" alt="Job Resume logo" className="w-7 h-7" />
            <span className="hidden sm:inline">Job Resume</span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <Button size="icon" variant="ghost" onClick={() => { if (confirm("Reset resume to demo data?")) reset(); }} title="Reset" className="hidden md:inline-flex h-9 w-9"><RotateCcw className="w-4 h-4" /></Button>
            <ExportMenu label="Export" compactLabel />
            {/* Mobile preview */}
            <Sheet open={previewOpen} onOpenChange={setPreviewOpen}>
              <SheetTrigger asChild>
                <Button size="icon" variant="outline" className="lg:hidden tap-44" aria-label="Preview resume"><Eye className="w-4 h-4" /></Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:max-w-xl overflow-auto p-3 sm:p-4">
                <div className="pt-6">
                  <ResumePaper data={data} settings={settings} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <div className="container py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 pb-28 lg:pb-6">
        {/* Left: form */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {/* Step progress */}
          <div className="rounded-2xl border bg-card p-3 sm:p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-muted-foreground">Step {step + 1} of {STEPS.length}</p>
              <p className="text-xs font-medium text-muted-foreground">{Math.round(progress)}%</p>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div className="h-full gradient-hero transition-smooth" style={{ width: `${progress}%` }} />
            </div>

            {/* Mobile: horizontal scroll pill row */}
            <div className="mt-4 -mx-3 sm:hidden">
              <div className="flex gap-2 overflow-x-auto no-scrollbar px-3 snap-x">
                {STEPS.map((s, i) => {
                  const Icon = s.icon;
                  const active = i === step;
                  const done = i < step;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setStep(i)}
                      className={`snap-start shrink-0 flex flex-col items-center gap-1 px-3 py-2 rounded-xl border transition-smooth min-w-[72px] min-h-[56px] ${
                        active ? "bg-primary/10 text-primary border-primary/40" : done ? "text-foreground border-border" : "text-muted-foreground border-border"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[11px] font-medium">{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Desktop: 6-column grid */}
            <div className="mt-4 hidden sm:grid grid-cols-6 gap-1">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                const active = i === step;
                const done = i < step;
                return (
                  <button
                    key={s.id}
                    onClick={() => setStep(i)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-smooth min-h-[44px] ${active ? "bg-primary/10 text-primary" : done ? "text-foreground" : "text-muted-foreground hover:bg-secondary"}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] font-medium">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-4 sm:p-5 shadow-sm min-h-[400px]">
            <h2 className="font-display text-lg sm:text-xl font-bold mb-4">{STEPS[step].label}</h2>
            {renderStep()}
          </div>

          {/* Desktop nav buttons (mobile uses sticky bottom bar) */}
          <div className="hidden sm:flex justify-between gap-2">
            <Button variant="outline" onClick={prev} disabled={step === 0}><ArrowLeft className="w-4 h-4" /> Back</Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={next} className="gradient-hero text-primary-foreground">Next <ArrowRight className="w-4 h-4" /></Button>
            ) : (
              <ExportMenu label="Download Resume" />
            )}
          </div>
        </div>

        {/* Right: sticky preview + side panels */}
        <div className="hidden lg:block lg:col-span-5 space-y-4">
          <div className="sticky top-20 space-y-4">
            <Tabs defaultValue="preview">
              <TabsList className="w-full">
                <TabsTrigger value="preview" className="flex-1"><Eye className="w-4 h-4" /> Preview</TabsTrigger>
                <TabsTrigger value="customize" className="flex-1"><Palette className="w-4 h-4" /> Style</TabsTrigger>
                <TabsTrigger value="score" className="flex-1"><Gauge className="w-4 h-4" /> Score</TabsTrigger>
              </TabsList>
              <TabsContent value="preview" className="mt-2">
                <ResumePaper data={data} settings={settings} />
              </TabsContent>
              <TabsContent value="customize" className="rounded-2xl border bg-card p-4 mt-2">
                <CustomizePanel settings={settings} setSettings={updateSettings} />
              </TabsContent>
              <TabsContent value="score" className="rounded-2xl border bg-card p-4 mt-2 max-h-[80vh] overflow-auto scrollbar-thin">
                <ScorePanel data={data} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Mobile sticky bottom nav bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t safe-bottom no-print">
        <div className="flex items-center gap-2 px-3 pt-2">
          <Button variant="outline" onClick={prev} disabled={step === 0} className="flex-1 tap-44">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          {/* Style / Score sheet trigger */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="tap-44" aria-label="Style and score">
                <SlidersHorizontal className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[85vh] overflow-auto p-4 rounded-t-2xl">
              <div className="pt-4">
                <Tabs defaultValue="customize">
                  <TabsList className="w-full">
                    <TabsTrigger value="customize" className="flex-1"><Palette className="w-4 h-4" /> Style</TabsTrigger>
                    <TabsTrigger value="score" className="flex-1"><Gauge className="w-4 h-4" /> Score</TabsTrigger>
                  </TabsList>
                  <TabsContent value="customize" className="rounded-2xl border bg-card p-4 mt-3">
                    <CustomizePanel settings={settings} setSettings={updateSettings} />
                  </TabsContent>
                  <TabsContent value="score" className="rounded-2xl border bg-card p-4 mt-3">
                    <ScorePanel data={data} />
                  </TabsContent>
                </Tabs>
              </div>
            </SheetContent>
          </Sheet>
          {step < STEPS.length - 1 ? (
            <Button onClick={next} className="gradient-hero text-primary-foreground flex-1 tap-44">
              Next <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <div className="flex-1"><ExportMenu label="Download" /></div>
          )}
        </div>
      </div>

      {/* Hidden export node — full-size A4 for PDF generation */}
      <div className="resume-export-wrapper fixed -left-[9999px] top-0" aria-hidden>
        <div id="resume-export">
          <ResumePaper data={data} settings={settings} exportMode />
        </div>
      </div>
    </div>
  );
}
