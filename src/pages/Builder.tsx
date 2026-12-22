import { useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import SEO from "@/components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import { useResumeStore } from "@/store/resumeStore";
import { ResumePaper } from "@/components/resume/ResumePaper";
import { PersonalStep } from "@/components/resume/steps/PersonalStep";
import { SummaryStep } from "@/components/resume/steps/SummaryStep";
import { ExperienceStep } from "@/components/resume/steps/ExperienceStep";
import { EducationStep } from "@/components/resume/steps/EducationStep";
import { ProjectsStep } from "@/components/resume/steps/ProjectsStep";
import { SkillsStep } from "@/components/resume/steps/SkillsStep";
import { CertificationsStep } from "@/components/resume/steps/CertificationsStep";
import { MoreSectionsStep } from "@/components/resume/steps/MoreSectionsStep";
import { CustomizePanel } from "@/components/resume/CustomizePanel";
import { ScorePanel } from "@/components/resume/ScorePanel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft, ArrowRight, Download, RotateCcw, Eye, FileType, FileDown, FileText as FileTextIcon,
  User, FileText, Briefcase, GraduationCap, Wrench, Award, Palette, Gauge, ChevronDown, SlidersHorizontal,
  Printer, Save, FolderOpen, Undo2, Redo2, ZoomIn, ZoomOut, Maximize2, FolderGit2, LayoutList, Check, Loader2, AlertTriangle,
} from "lucide-react";
import { buildDocxFromPageImages, buildEditableDocx } from "@/lib/exportDocx";
import { buildResumePdf, downloadBlob, pageToPng, withExportPages } from "@/lib/exportPdf";
import { exportFileName } from "@/lib/resumeFormat";
import { parseBackup, serializeBackup } from "@/lib/backup";
import { toast } from "sonner";
import { DEFAULT_RESUME, EMPTY_RESUME, PAGE_SIZES, TEMPLATE_IDS, TemplateId } from "@/types/resume";

const STEPS = [
  { id: "personal", label: "Personal", icon: User },
  { id: "summary", label: "Summary", icon: FileText },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "certifications", label: "Certs", icon: Award },
  { id: "more", label: "More", icon: LayoutList },
] as const;

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5];
type ExportKind = "pdf" | "docx-design" | "docx-text";

export default function Builder() {
  const store = useResumeStore();
  const { data, setData, settings, setSettings } = store;
  const [step, setStep] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [pageCount, setPageCount] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  // The off-screen export copy may render a moment after the editor so typing stays smooth.
  const exportData = useDeferredValue(data);
  const exportSettings = useDeferredValue(settings);

  // Apply ?template=ID once on mount so a template picked on the home page carries over.
  useEffect(() => {
    const t = searchParams.get("template");
    if (!t) return;
    if (TEMPLATE_IDS.includes(t as TemplateId) && t !== settings.template) {
      setSettings((s) => ({ ...s, template: t as TemplateId }));
    }
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("template");
      return next;
    }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const warned = useRef(false);
  useEffect(() => {
    if (store.recovered && !warned.current) {
      warned.current = true;
      toast.warning("Your saved resume couldn't be read, so a sample is shown. The unreadable copy was kept in this browser.", { duration: 10000 });
    }
  }, [store.recovered]);

  useEffect(() => {
    if (store.status === "error") {
      toast.error("Your changes can't be saved in this browser (storage is full or blocked). Download your resume before closing the page.", { id: "save-error", duration: 10000 });
    }
  }, [store.status]);

  // Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (or Ctrl+Y) — outside text fields, which keep their own undo.
  const { undo, redo } = store;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
      else if ((key === "z" && e.shiftKey) || key === "y") { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));
  const onPageCount = useCallback((n: number) => setPageCount(n), []);

  const exportAs = async (kind: ExportKind) => {
    if (exporting) return;
    setExporting(true);
    const label = kind === "pdf" ? "PDF" : "Word file";
    const id = toast.loading(`Preparing your ${label}…`);
    const name = exportFileName(data.personal.fullName);
    try {
      if (kind === "docx-text") {
        downloadBlob(await buildEditableDocx(data, settings), `${name}.docx`);
      } else if (kind === "pdf") {
        const blob = await withExportPages((pages) => buildResumePdf(pages, settings.pageSize));
        downloadBlob(blob, `${name}.pdf`);
      } else {
        const blob = await withExportPages(async (pages) => {
          const images: string[] = [];
          for (const page of pages) images.push(await pageToPng(page, 2));
          return buildDocxFromPageImages(images, settings.pageSize);
        });
        downloadBlob(blob, `${name}.docx`);
      }
      toast.success(`${label} downloaded`, { id });
    } catch (e) {
      console.error("Export failed", (e as Error).message);
      toast.error(`The ${label} couldn't be created. Please try again.`, { id });
    } finally {
      setExporting(false);
    }
  };

  const printResume = () => {
    // Tell the browser the paper size of the resume, so each resume page is exactly one printed page.
    const size = PAGE_SIZES[settings.pageSize] ?? PAGE_SIZES.a4;
    let style = document.getElementById("resume-print-size") as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = "resume-print-size";
      document.head.appendChild(style);
    }
    style.textContent = `@page { size: ${size.w}px ${size.h}px; margin: 0; }`;
    // Wait for the menu to finish closing: while it is open the page is scroll-locked,
    // which would cut the printout off after the first page.
    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => setTimeout(() => window.print(), 350));
  };

  const saveBackup = () => {
    const blob = new Blob([serializeBackup(data, settings)], { type: "application/json" });
    downloadBlob(blob, `${exportFileName(data.personal.fullName)}_backup.json`);
    toast.success("Backup file saved");
  };

  const backupInput = useRef<HTMLInputElement>(null);
  const [pendingBackup, setPendingBackup] = useState<ReturnType<typeof parseBackup> | null>(null);
  const onBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      if (f.size > 3 * 1024 * 1024) throw new Error("That file is too large to be a resume backup.");
      setPendingBackup(parseBackup(await f.text()));
    } catch (err) {
      toast.error((err as Error).message || "That file couldn't be read.");
    }
  };
  const restoreBackup = () => {
    if (!pendingBackup) return;
    store.replaceResume(pendingBackup.data);
    if (pendingBackup.settings) setSettings(pendingBackup.settings);
    setPendingBackup(null);
    setStep(0);
    toast.success("Backup restored. Use Undo to bring the previous resume back.");
  };

  // A plain function, not a component: a component created during render would be remounted on every
  // re-render (for example when the save status changes), closing the open menu under the user's cursor.
  const exportMenu = ({ size = "sm", label = "Download", compactLabel = false }: { size?: "sm" | "default"; label?: string; compactLabel?: boolean } = {}) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size={size} disabled={exporting} className="gradient-hero text-primary-foreground shadow-glow">
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          <span className={compactLabel ? "hidden sm:inline" : ""}>{label}</span>
          <ChevronDown className="w-4 h-4 opacity-80" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Choose format</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => exportAs("pdf")}>
          <FileDown className="w-4 h-4 mr-2 shrink-0" />
          <div><p>PDF</p><p className="text-xs text-muted-foreground">Looks exactly like the preview, with selectable text</p></div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => exportAs("docx-design")}>
          <FileType className="w-4 h-4 mr-2 shrink-0" />
          <div><p>Word — exact design</p><p className="text-xs text-muted-foreground">Keeps the template look; text can't be edited</p></div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => exportAs("docx-text")}>
          <FileTextIcon className="w-4 h-4 mr-2 shrink-0" />
          <div><p>Word — editable text</p><p className="text-xs text-muted-foreground">Simple layout you can edit in Word</p></div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={printResume}>
          <Printer className="w-4 h-4 mr-2 shrink-0" />
          <div><p>Print</p><p className="text-xs text-muted-foreground">Print, or "Save as PDF" for the sharpest text</p></div>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Backup</DropdownMenuLabel>
        <DropdownMenuItem onClick={saveBackup}>
          <Save className="w-4 h-4 mr-2 shrink-0" />
          <div><p>Save backup file</p><p className="text-xs text-muted-foreground">Keep a copy of your resume data</p></div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => backupInput.current?.click()}>
          <FolderOpen className="w-4 h-4 mr-2 shrink-0" />
          <div><p>Restore from backup file</p><p className="text-xs text-muted-foreground">Load a backup you saved earlier</p></div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const renderStep = () => {
    switch (STEPS[step].id) {
      case "personal": return <PersonalStep data={data} setData={setData} />;
      case "summary": return <SummaryStep data={data} setData={setData} />;
      case "experience": return <ExperienceStep data={data} setData={setData} />;
      case "education": return <EducationStep data={data} setData={setData} />;
      case "projects": return <ProjectsStep data={data} setData={setData} />;
      case "skills": return <SkillsStep data={data} setData={setData} />;
      case "certifications": return <CertificationsStep data={data} setData={setData} />;
      case "more": return <MoreSectionsStep data={data} setData={setData} />;
      default: return null;
    }
  };

  const customize = <CustomizePanel data={data} settings={settings} setSettings={setSettings} onResetFormatting={() => { store.resetFormatting(); toast.success("Formatting reset. Your content is unchanged."); }} />;
  const progress = ((step + 1) / STEPS.length) * 100;
  const zoomStep = (dir: -1 | 1) => {
    const current = zoom === "fit" ? 0.75 : zoom;
    const i = ZOOMS.reduce((best, z, idx) => (Math.abs(z - current) < Math.abs(ZOOMS[best] - current) ? idx : best), 0);
    setZoom(ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, i + dir))]);
  };

  const startOver = (kind: "blank" | "sample" | "erase") => {
    if (kind === "erase") {
      store.clearStoredData();
      toast.success("Everything saved in this browser was erased.");
    } else {
      store.replaceResume(kind === "blank" ? EMPTY_RESUME : DEFAULT_RESUME);
      toast.success(kind === "blank" ? "Started a blank resume. Use Undo to bring the old one back." : "Sample resume loaded. Use Undo to bring yours back.");
    }
    setStep(0);
    setResetOpen(false);
  };

  return (
    <div className="min-h-screen bg-background print-root">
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
            <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground mr-1" role="status" aria-live="polite">
              {store.status === "saved" && <><Check className="w-3.5 h-3.5" /> Saved in this browser</>}
              {store.status === "saving" && <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…</>}
              {store.status === "error" && <><AlertTriangle className="w-3.5 h-3.5 text-destructive" /> Not saved</>}
            </span>
            <Button size="icon" variant="ghost" onClick={undo} disabled={!store.canUndo} aria-label="Undo" title="Undo (Ctrl+Z)" className="h-9 w-9"><Undo2 className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" onClick={redo} disabled={!store.canRedo} aria-label="Redo" title="Redo (Ctrl+Shift+Z)" className="h-9 w-9"><Redo2 className="w-4 h-4" /></Button>
            <Dialog open={resetOpen} onOpenChange={setResetOpen}>
              <DialogTrigger asChild>
                <Button size="icon" variant="ghost" aria-label="Start over" title="Start over" className="h-9 w-9"><RotateCcw className="w-4 h-4" /></Button>
              </DialogTrigger>
              <DialogContent className="max-w-md w-[calc(100vw-1rem)]">
                <DialogHeader>
                  <DialogTitle>Start over?</DialogTitle>
                  <DialogDescription>Your current resume will be replaced. The first two choices can be undone with the Undo button.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-2">
                  <Button variant="outline" onClick={() => startOver("blank")}>Start a blank resume</Button>
                  <Button variant="outline" onClick={() => startOver("sample")}>Load the sample resume</Button>
                  <Button variant="destructive" onClick={() => startOver("erase")}>Erase everything saved in this browser</Button>
                  <Button variant="ghost" onClick={() => setResetOpen(false)}>Cancel</Button>
                </div>
              </DialogContent>
            </Dialog>
            {exportMenu({ label: "Export", compactLabel: true })}
            {/* Mobile preview */}
            <Sheet open={previewOpen} onOpenChange={setPreviewOpen}>
              <SheetTrigger asChild>
                <Button size="icon" variant="outline" className="lg:hidden tap-44" aria-label="Preview resume"><Eye className="w-4 h-4" /></Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:max-w-xl overflow-auto p-3 sm:p-4">
                <SheetTitle className="text-sm font-medium">Preview · {pageCount} page{pageCount > 1 ? "s" : ""}</SheetTitle>
                <div className="pt-3">
                  <ResumePaper data={data} settings={settings} onPageCount={onPageCount} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <div className="container py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 pb-28 lg:pb-6">
        {/* Left: form */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <div className="rounded-2xl border bg-card p-3 sm:p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-muted-foreground">Step {step + 1} of {STEPS.length}</p>
              <p className="text-xs font-medium text-muted-foreground">{Math.round(progress)}%</p>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div className="h-full gradient-hero transition-smooth" style={{ width: `${progress}%` }} />
            </div>
            <div className="mt-4 -mx-3 sm:mx-0">
              <div className="flex sm:grid sm:grid-cols-8 gap-2 sm:gap-1 overflow-x-auto no-scrollbar px-3 sm:px-0 snap-x" role="tablist" aria-label="Resume sections">
                {STEPS.map((s, i) => {
                  const Icon = s.icon;
                  const active = i === step;
                  return (
                    <button
                      key={s.id}
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStep(i)}
                      className={`snap-start shrink-0 flex flex-col items-center gap-1 px-3 sm:px-1 py-2 rounded-xl sm:rounded-lg border sm:border-0 transition-smooth min-w-[72px] sm:min-w-0 min-h-[56px] sm:min-h-[44px] ${
                        active ? "bg-primary/10 text-primary border-primary/40" : i < step ? "text-foreground border-border" : "text-muted-foreground border-border hover:bg-secondary"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[11px] sm:text-[10px] font-medium">{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-4 sm:p-5 shadow-sm min-h-[400px]">
            <h1 className="font-display text-lg sm:text-xl font-bold mb-4">{STEPS[step].id === "more" ? "More sections" : STEPS[step].id === "certifications" ? "Certifications" : STEPS[step].label}</h1>
            {renderStep()}
          </div>

          {/* Below the desktop layout the sticky bottom bar provides Back / Next. */}
          <div className="hidden lg:flex justify-between gap-2">
            <Button variant="outline" onClick={prev} disabled={step === 0}><ArrowLeft className="w-4 h-4" /> Back</Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={next} className="gradient-hero text-primary-foreground">Next <ArrowRight className="w-4 h-4" /></Button>
            ) : (
              exportMenu({ label: "Download Resume", size: "default" })
            )}
          </div>
        </div>

        {/* Right: sticky preview + side panels */}
        <div className="hidden lg:block lg:col-span-5 space-y-4 min-w-0">
          <div className="sticky top-20 space-y-4 max-h-[calc(100vh-6rem)] overflow-auto scrollbar-thin pr-1">
            <Tabs defaultValue="preview">
              <TabsList className="w-full">
                <TabsTrigger value="preview" className="flex-1"><Eye className="w-4 h-4" /> Preview</TabsTrigger>
                <TabsTrigger value="customize" className="flex-1"><Palette className="w-4 h-4" /> Style</TabsTrigger>
                <TabsTrigger value="score" className="flex-1"><Gauge className="w-4 h-4" /> Score</TabsTrigger>
              </TabsList>
              <TabsContent value="preview" className="mt-2 space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{pageCount} page{pageCount > 1 ? "s" : ""}</span>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => zoomStep(-1)} aria-label="Zoom out"><ZoomOut className="w-4 h-4" /></Button>
                    <span className="w-12 text-center tabular-nums">{zoom === "fit" ? "Fit" : `${Math.round(zoom * 100)}%`}</span>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => zoomStep(1)} aria-label="Zoom in"><ZoomIn className="w-4 h-4" /></Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setZoom("fit")} disabled={zoom === "fit"}>Fit width</Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Full-screen preview"><Maximize2 className="w-4 h-4" /></Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-[min(900px,96vw)] w-[96vw] h-[94vh] overflow-auto p-4 bg-muted">
                        <DialogHeader>
                          <DialogTitle className="text-sm">Full-screen preview</DialogTitle>
                          <DialogDescription className="sr-only">Your resume at full size, page by page, exactly as it will download.</DialogDescription>
                        </DialogHeader>
                        <ResumePaper data={data} settings={settings} />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
                <ResumePaper data={data} settings={settings} zoom={zoom} onPageCount={onPageCount} />
              </TabsContent>
              <TabsContent value="customize" className="rounded-2xl border bg-card p-4 mt-2">{customize}</TabsContent>
              <TabsContent value="score" className="rounded-2xl border bg-card p-4 mt-2">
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
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="tap-44" aria-label="Style and score">
                <SlidersHorizontal className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[85vh] overflow-auto p-4 rounded-t-2xl">
              <SheetTitle className="sr-only">Style and score</SheetTitle>
              <div className="pt-4">
                <Tabs defaultValue="customize">
                  <TabsList className="w-full">
                    <TabsTrigger value="customize" className="flex-1"><Palette className="w-4 h-4" /> Style</TabsTrigger>
                    <TabsTrigger value="score" className="flex-1"><Gauge className="w-4 h-4" /> Score</TabsTrigger>
                  </TabsList>
                  <TabsContent value="customize" className="rounded-2xl border bg-card p-4 mt-3">{customize}</TabsContent>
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
            <div className="flex-1 [&>button]:w-full [&>button]:min-h-[44px]">{exportMenu({ label: "Download", size: "default" })}</div>
          )}
        </div>
      </div>

      <input ref={backupInput} type="file" accept="application/json,.json" className="hidden" onChange={onBackupFile} aria-label="Backup file" />
      <Dialog open={!!pendingBackup} onOpenChange={(o) => !o && setPendingBackup(null)}>
        <DialogContent className="max-w-md w-[calc(100vw-1rem)]">
          <DialogHeader>
            <DialogTitle>Replace your current resume?</DialogTitle>
            <DialogDescription>
              The backup for "{pendingBackup?.data.personal.fullName || "an unnamed resume"}" will replace the resume you are editing. You can bring the current one back with Undo.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPendingBackup(null)}>Cancel</Button>
            <Button onClick={restoreBackup} className="gradient-hero text-primary-foreground">Restore backup</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Off-screen export copy — the exact pages the PDF and Word files are made from */}
      <div className="resume-export-wrapper fixed -left-[9999px] top-0" aria-hidden>
        <div id="resume-export">
          <ResumePaper data={exportData} settings={exportSettings} exportMode />
        </div>
      </div>
    </div>
  );
}
