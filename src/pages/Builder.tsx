import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import SEO from "@/components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import { persist, useResumeStore } from "@/store/resumeStore";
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
import { TemplateGallery } from "@/components/resume/TemplateGallery";
import { UploadResumeDialog } from "@/components/UploadResumeDialog";
import { BuilderNav, BuilderView } from "@/components/builder/BuilderNav";
import { STEPS } from "@/components/builder/steps";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import {
  ArrowLeft, ArrowRight, Download, Eye, FileType, FileDown, Palette, Gauge, ChevronDown, Printer, Save, FolderOpen,
  Undo2, Redo2, ZoomIn, ZoomOut, Maximize2, Check, Loader2, AlertTriangle, LayoutTemplate, MoreHorizontal, FilePlus2,
  FileUp, Trash2, PanelLeftClose, PanelLeftOpen, List, PencilLine, Home, Sparkles,
} from "lucide-react";
import { buildResumeDocx } from "@/lib/exportDocx";
import { buildResumePdf, downloadBlob, withExportPages } from "@/lib/exportPdf";
import { exportFileName } from "@/lib/resumeFormat";
import { parseBackup, serializeBackup } from "@/lib/backup";
import { resumeCompletion, stepStates } from "@/lib/resumeCompletion";
import { computeScore, loadWeights } from "@/lib/resumeScore";
import { hasStoredResume } from "@/lib/draft";
import { isBlankResume, isSampleResume } from "@/lib/resumeData";
import { useMediaQuery } from "@/hooks/use-media-query";
import { toast } from "sonner";
import { DEFAULT_RESUME, EMPTY_RESUME, PAGE_SIZES, ResumeData, TEMPLATES, TEMPLATE_IDS, TemplateId } from "@/types/resume";
import { cn } from "@/lib/utils";

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5];
type ExportKind = "pdf" | "docx";
type StartKind = "blank" | "sample" | "erase";

const START_TEXT: Record<StartKind, { title: string; body: string; action: string }> = {
  blank: { title: "Start a blank resume?", body: "Everything in your current resume will be cleared. You can bring it back with Undo.", action: "Start blank" },
  sample: { title: "Load the sample resume?", body: "Your current resume will be replaced by the sample. You can bring yours back with Undo.", action: "Load sample" },
  erase: { title: "Erase everything saved in this browser?", body: "This removes your resume, design settings and score weights from this browser. It cannot be undone.", action: "Erase everything" },
};

/** True while the on-screen keyboard is covering part of the page (phones and tablets). */
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => setOpen(window.innerHeight - vv.height > 160);
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);
  return open;
}

export default function Builder() {
  const store = useResumeStore();
  const { data, setData, settings, setSettings } = store;
  const [step, setStep] = useState(0);
  const [view, setView] = useState<BuilderView>("edit");
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [pageCount, setPageCount] = useState(1);
  const [exporting, setExporting] = useState<ExportKind | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [fullOpen, setFullOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const [confirmStart, setConfirmStart] = useState<StartKind | null>(null);
  const [navOverride, setNavOverride] = useState<boolean | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  // Desktop: section list + editor + preview side by side. Below that: one pane at a time.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isWide = useMediaQuery("(min-width: 1280px)");
  const navOpen = navOverride ?? isWide;
  const keyboardOpen = useKeyboardOpen();
  // The off-screen export copy, the completeness figure and the score may lag a moment so typing stays smooth.
  const exportData = useDeferredValue(data);
  const exportSettings = useDeferredValue(settings);

  // On arrival: apply ?template=ID from a gallery, ?start=blank|sample from the home page,
  // and ask a first-time visitor how they want to begin. A resume someone wrote is never replaced here.
  useEffect(() => {
    const t = searchParams.get("template");
    const start = searchParams.get("start");
    const stored = hasStoredResume();
    if (t && TEMPLATE_IDS.includes(t as TemplateId) && t !== settings.template) {
      setSettings((s) => ({ ...s, template: t as TemplateId }));
    }
    const untouched = isSampleResume(data) || isBlankResume(data);
    if (start === "blank" && untouched) {
      if (isBlankResume(data)) persist(data, settings);
      else store.replaceResume(EMPTY_RESUME);
    } else if (start === "sample" && untouched) {
      if (isSampleResume(data)) persist(data, settings);
      else store.replaceResume(DEFAULT_RESUME);
    } else if (!stored && !start) {
      setWelcomeOpen(true);
    }
    if (t || start) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete("template");
        next.delete("start");
        return next;
      }, { replace: true });
    }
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

  // On desktop the preview is always visible, so "preview" is not a separate pane there.
  const panel: BuilderView = isDesktop && view === "preview" ? "edit" : view;
  const current = STEPS[step];
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [step, panel]);

  // With the keyboard up, keep the field being typed in clear of it.
  useEffect(() => {
    if (!keyboardOpen) return;
    const el = document.activeElement as HTMLElement | null;
    if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName)) el.scrollIntoView({ block: "center" });
  }, [keyboardOpen]);

  const goStep = (i: number) => {
    setStep(Math.min(STEPS.length - 1, Math.max(0, i)));
    setView("edit");
    setSectionsOpen(false);
  };
  const onPageCount = useCallback((n: number) => setPageCount(n), []);

  const completion = useMemo(() => resumeCompletion(exportData), [exportData]);
  const states = useMemo(() => stepStates(exportData), [exportData]);
  const [weights] = useState(loadWeights);
  const atsScore = useMemo(() => computeScore(exportData, weights).score, [exportData, weights]);
  const templateName = TEMPLATES.find((t) => t.id === settings.template)?.name ?? "Template";

  // ---------- export ----------
  const exportAs = async (kind: ExportKind) => {
    if (exporting) return;
    setExporting(kind);
    const label = kind === "pdf" ? "PDF" : "Word file";
    const id = toast.loading(`Preparing your ${label}…`);
    const name = exportFileName(data.personal.fullName);
    try {
      if (kind === "docx") {
        downloadBlob(await buildResumeDocx(data, settings), `${name}.docx`);
      } else {
        const blob = await withExportPages((pages) => buildResumePdf(pages, settings.pageSize));
        downloadBlob(blob, `${name}.pdf`);
      }
      toast.success(`${label} downloaded`, { id });
    } catch (e) {
      console.error("Export failed", (e as Error).message);
      toast.error(`The ${label} couldn't be created. Please try again.`, { id });
    } finally {
      setExporting(null);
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
    try {
      const blob = new Blob([serializeBackup(data, settings)], { type: "application/json" });
      downloadBlob(blob, `${exportFileName(data.personal.fullName)}_backup.json`);
      toast.success("Backup file saved");
    } catch {
      toast.error("The backup file couldn't be saved. Please try again.");
    }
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
    goStep(0);
    toast.success("Backup restored. Use Undo to bring the previous resume back.");
  };

  // Plain functions, not components: a component created during render would be remounted on every
  // re-render (for example when the save status changes), closing the open menu under the user's cursor.
  const menuItem = (icon: React.ReactNode, title: string, about: string, onSelect: () => void, busy = false) => (
    <DropdownMenuItem onSelect={onSelect} disabled={!!exporting} className="items-start gap-2 py-2">
      <span className="mt-0.5 shrink-0">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}</span>
      <span><span className="block font-medium">{title}</span><span className="block text-xs text-muted-foreground">{about}</span></span>
    </DropdownMenuItem>
  );
  const exportMenu = (trigger: React.ReactNode, side: "top" | "bottom" = "bottom") => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" side={side} className="w-[min(20rem,calc(100vw-1rem))]">
        <DropdownMenuLabel>Download or print</DropdownMenuLabel>
        {menuItem(<FileDown className="h-4 w-4" />, "Download PDF", ".pdf — looks like the preview; text can be selected and searched", () => exportAs("pdf"))}
        {menuItem(<FileType className="h-4 w-4" />, "Download Editable Word", ".docx — styled like your template, fully editable", () => exportAs("docx"))}
        {menuItem(<Printer className="h-4 w-4" />, "Print", "Print on paper, or use your browser's \"Save as PDF\"", printResume)}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Backup</DropdownMenuLabel>
        {menuItem(<Save className="h-4 w-4" />, "Save Backup", ".json — a copy of your resume and design to keep safe", saveBackup)}
        {menuItem(<FolderOpen className="h-4 w-4" />, "Restore Backup", "Load a backup file you saved earlier", () => backupInput.current?.click())}
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const exportButton = (label: string, size: "sm" | "default" = "sm") =>
    exportMenu(
      <Button size={size} disabled={!!exporting} aria-busy={!!exporting} className="shadow-glow">
        {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        {exporting ? "Preparing…" : label}
        <ChevronDown className="h-4 w-4 opacity-80" />
      </Button>,
    );

  // ---------- starting over ----------
  const startOver = (kind: StartKind) => {
    if (kind === "erase") {
      store.clearStoredData();
      toast.success("Everything saved in this browser was erased.");
    } else {
      store.replaceResume(kind === "blank" ? EMPTY_RESUME : DEFAULT_RESUME);
      toast.success(kind === "blank" ? "Started a blank resume. Use Undo to bring the old one back." : "Sample resume loaded. Use Undo to bring yours back.");
    }
    goStep(0);
    setConfirmStart(null);
  };
  // A menu must finish closing before a dialog opens, or the page behind stays locked.
  const afterMenu = (fn: () => void) => () => window.setTimeout(fn, 80);

  const chooseTemplate = (id: TemplateId) => {
    setSettings((s) => ({ ...s, template: id }));
    setGalleryOpen(false);
    toast.success(`${TEMPLATES.find((t) => t.id === id)?.name ?? "Template"} template applied. Your content is unchanged.`);
  };
  const onImport = (imported: ResumeData, template: TemplateId) => {
    store.replaceResume(imported);
    setSettings((s) => ({ ...s, template }));
    goStep(0);
    toast.success("Resume imported. Check each section — Undo brings the previous resume back.");
  };
  const closeWelcome = (choice: "blank" | "sample" | "upload") => {
    setWelcomeOpen(false);
    if (choice === "blank") store.replaceResume(EMPTY_RESUME);
    else persist(data, settings);
    if (choice === "upload") window.setTimeout(() => setImportOpen(true), 80);
  };

  const zoomStep = (dir: -1 | 1) => {
    const now = zoom === "fit" ? 0.75 : zoom;
    const i = ZOOMS.reduce((best, z, idx) => (Math.abs(z - now) < Math.abs(ZOOMS[best] - now) ? idx : best), 0);
    setZoom(ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, i + dir))]);
  };

  // ---------- pieces shared by the desktop and phone layouts ----------
  const stepForm = () => {
    switch (current.id) {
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
  const customize = (
    <CustomizePanel
      data={data}
      settings={settings}
      setSettings={setSettings}
      onBrowseTemplates={() => setGalleryOpen(true)}
      onResetFormatting={() => { store.resetFormatting(); toast.success("Formatting reset. Your content is unchanged."); }}
    />
  );
  const heading =
    panel === "style"
      ? { title: "Design", hint: "Template, fonts, colour and layout. Your content is never changed here." }
      : panel === "ats"
        ? { title: "ATS check", hint: "An estimate of how well hiring software can read your resume." }
        : { title: current.label, hint: current.hint };
  const panelHeader = (
    <div>
      {panel === "edit" && (
        <p className="text-xs font-medium text-muted-foreground" data-testid="step-progress">
          Step {step + 1} of {STEPS.length}{current.optional ? " · Optional" : ""}
        </p>
      )}
      <h1 className="font-display text-xl font-bold">{heading.title}</h1>
      <p className="text-sm text-muted-foreground">{heading.hint}</p>
    </div>
  );
  const panelBody = panel === "style" ? customize : panel === "ats" ? <ScorePanel data={exportData} weights={weights} /> : stepForm();
  const backNext = (
    <>
      <Button variant="outline" onClick={() => goStep(step - 1)} disabled={step === 0} className="min-h-[44px] flex-1 sm:flex-none">
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>
      {step < STEPS.length - 1 ? (
        <Button onClick={() => goStep(step + 1)} className="min-h-[44px] flex-1 sm:flex-none">
          Next: {STEPS[step + 1].short} <ArrowRight className="h-4 w-4" />
        </Button>
      ) : (
        <Button variant="outline" onClick={() => setView("ats")} className="min-h-[44px] flex-1 sm:flex-none">
          <Gauge className="h-4 w-4" /> Check ATS estimate
        </Button>
      )}
    </>
  );
  const status = (
    <span className="flex items-center gap-1 whitespace-nowrap text-xs text-muted-foreground" role="status" aria-live="polite" data-testid="save-status">
      {store.status === "saved" && <><Check className="h-3.5 w-3.5 text-success" /> Saved<span className="hidden md:inline">&nbsp;in this browser</span></>}
      {store.status === "saving" && <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</>}
      {store.status === "error" && <><AlertTriangle className="h-3.5 w-3.5 text-destructive" /> <span className="font-medium text-destructive">Not saved</span></>}
    </span>
  );
  const zoomControls = (
    <div className="flex items-center gap-0.5" role="group" aria-label="Preview zoom">
      <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => zoomStep(-1)} aria-label="Zoom out"><ZoomOut className="h-4 w-4" /></Button>
      <span className="w-11 text-center text-xs tabular-nums" aria-live="polite">{zoom === "fit" ? "Fit" : `${Math.round(zoom * 100)}%`}</span>
      <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => zoomStep(1)} aria-label="Zoom in"><ZoomIn className="h-4 w-4" /></Button>
      <Button size="sm" variant="ghost" className="h-9 px-2 text-xs" onClick={() => setZoom("fit")} disabled={zoom === "fit"}>Fit width</Button>
      <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => setFullOpen(true)} aria-label="Full-screen preview"><Maximize2 className="h-4 w-4" /></Button>
    </div>
  );
  const previewMeta = (
    <p className="text-xs text-muted-foreground" data-testid="preview-meta">
      Live preview · {pageCount} page{pageCount > 1 ? "s" : ""} · {templateName} · {(PAGE_SIZES[settings.pageSize] ?? PAGE_SIZES.a4).label}
    </p>
  );
  const nav = (collapsed: boolean) => (
    <BuilderNav
      step={step} view={panel} states={states} completion={completion} atsScore={atsScore} collapsed={collapsed}
      onStep={goStep} onView={(v) => { setView(v); setSectionsOpen(false); }}
    />
  );
  const moreMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="ghost" className="h-9 min-w-9 px-2" aria-label="More options">
          <MoreHorizontal className="h-4 w-4" /><span className="hidden xl:inline">More</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Resume</DropdownMenuLabel>
        <DropdownMenuItem onSelect={afterMenu(() => setImportOpen(true))}><FileUp className="mr-2 h-4 w-4" /> Import a resume (PDF or Word)</DropdownMenuItem>
        <DropdownMenuItem onSelect={afterMenu(() => setGalleryOpen(true))}><LayoutTemplate className="mr-2 h-4 w-4" /> Change template</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Start over</DropdownMenuLabel>
        <DropdownMenuItem onSelect={afterMenu(() => setConfirmStart("blank"))}><FilePlus2 className="mr-2 h-4 w-4" /> Start a blank resume…</DropdownMenuItem>
        <DropdownMenuItem onSelect={afterMenu(() => setConfirmStart("sample"))}><Sparkles className="mr-2 h-4 w-4" /> Load the sample resume…</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={afterMenu(() => setConfirmStart("erase"))} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
          <Trash2 className="mr-2 h-4 w-4" /> Erase everything saved in this browser…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const mobileTab = (id: BuilderView | "sections" | "export", label: string, Icon: typeof Eye, onClick?: () => void) => {
    const active = id === "sections" ? panel === "edit" : id === panel;
    return (
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        className={cn("flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium", active ? "text-primary-strong" : "text-muted-foreground")}
      >
        <Icon className="h-5 w-5" />
        {label}
      </button>
    );
  };

  return (
    <div className="app-shell flex flex-col bg-muted/60 print-root">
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

      {/* Toolbar */}
      <header className="safe-top shrink-0 border-b bg-background">
        <div className="flex h-14 items-center gap-1 px-2 sm:gap-2 sm:px-3">
          {isDesktop && (
            <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => setNavOverride(!navOpen)} aria-label={navOpen ? "Collapse section list" : "Expand section list"} aria-pressed={navOpen}>
              {navOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            </Button>
          )}
          <Link to="/" className="flex shrink-0 items-center gap-2 rounded-md px-1 font-display font-bold" aria-label="Job Resume — home" title="Back to the home page">
            <img src="/app-icon.png" alt="" className="h-7 w-7" />
            <span className="hidden sm:inline">Job Resume</span>
          </Link>
          <Button asChild size="sm" variant="ghost" className="hidden h-9 px-2 xl:inline-flex">
            <Link to="/"><Home className="h-4 w-4" /> Home</Link>
          </Button>
          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <span className="mr-1">{status}</span>
            <Button size="icon" variant="ghost" onClick={undo} disabled={!store.canUndo} aria-label="Undo" title="Undo (Ctrl+Z)" className="h-9 w-9"><Undo2 className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" onClick={redo} disabled={!store.canRedo} aria-label="Redo" title="Redo (Ctrl+Shift+Z)" className="h-9 w-9"><Redo2 className="h-4 w-4" /></Button>
            <span className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden />
            <Button size="sm" variant="outline" className="h-9 min-w-9 px-2 sm:px-3" onClick={() => setGalleryOpen(true)} aria-label={`Change template (now: ${templateName})`}>
              <LayoutTemplate className="h-4 w-4" />
              <span className="hidden md:inline">Change Template</span>
            </Button>
            {isDesktop && (
              <>
                <span className="mx-1 h-6 w-px bg-border" aria-hidden />
                {zoomControls}
                <span className="mx-1 h-6 w-px bg-border" aria-hidden />
                {exportButton("Export")}
              </>
            )}
            {moreMenu}
          </div>
        </div>
      </header>

      {isDesktop ? (
        <div className="flex min-h-0 flex-1">
          <aside className={cn("shrink-0 overflow-y-auto border-r bg-background p-2 scrollbar-thin", navOpen ? "w-56" : "w-14")}>
            {nav(!navOpen)}
          </aside>
          <ResizablePanelGroup direction="horizontal" autoSaveId="builder-panels" className="min-w-0 flex-1">
            <ResizablePanel defaultSize={52} minSize={34}>
              <section className="flex h-full flex-col bg-background" aria-label="Editor">
                <div className="shrink-0 border-b px-5 py-3">{panelHeader}</div>
                <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">{panelBody}</div>
                <div className="flex shrink-0 justify-between gap-2 border-t px-5 py-3">
                  {panel === "edit" ? backNext : (
                    <Button variant="outline" onClick={() => setView("edit")}><PencilLine className="h-4 w-4" /> Back to editing</Button>
                  )}
                </div>
              </section>
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize editor and preview" />
            <ResizablePanel defaultSize={48} minSize={28}>
              <section className="flex h-full flex-col" aria-label="Preview">
                <div className="shrink-0 px-4 pt-3">{previewMeta}</div>
                <div className="min-h-0 flex-1 overflow-auto p-4 scrollbar-thin">
                  <ResumePaper data={data} settings={settings} zoom={zoom} />
                </div>
              </section>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      ) : (
        <>
          <div ref={scroller} className="min-h-0 flex-1 overflow-auto bg-background">
            {(panel === "edit" || panel === "preview") && (
              <div className="sticky left-0 top-0 z-10 flex items-center gap-2 border-b bg-background px-3 py-2">
                <div className="grid flex-1 grid-cols-2 rounded-lg bg-muted p-1" role="group" aria-label="Mode">
                  {(["edit", "preview"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={panel === m}
                      onClick={() => setView(m)}
                      className={cn("flex min-h-[36px] items-center justify-center gap-1.5 rounded-md text-sm font-medium", panel === m ? "bg-background text-primary-strong shadow-sm" : "text-muted-foreground")}
                    >
                      {m === "edit" ? <PencilLine className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {m === "edit" ? "Edit" : "Preview"}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {panel === "preview" ? (
              <div className="bg-muted/60">
                <div className="sticky left-0 flex flex-wrap items-center justify-between gap-x-3 px-3 pt-2">{previewMeta}{zoomControls}</div>
                <div className="p-3"><ResumePaper data={data} settings={settings} zoom={zoom} /></div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-4 p-4">
                {panelHeader}
                {panel === "edit" && (
                  <button type="button" onClick={() => setSectionsOpen(true)} className="flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left" aria-label={`Resume completeness ${completion.percent}%. Open the section list`}>
                    <span className="text-xs font-medium">Resume completeness</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><span className={cn("block h-full rounded-full", completion.percent === 100 ? "bg-success" : "bg-primary")} style={{ width: `${completion.percent}%` }} /></span>
                    <span className="text-sm font-bold tabular-nums">{completion.percent}%</span>
                  </button>
                )}
                {panelBody}
              </div>
            )}
          </div>
          {!keyboardOpen && panel === "edit" && <div className="flex shrink-0 gap-2 border-t bg-background px-3 py-2 sm:justify-between">{backNext}</div>}
          {!keyboardOpen && (
            <nav aria-label="Builder" className="safe-bottom grid shrink-0 grid-cols-5 border-t bg-background">
              {mobileTab("sections", "Sections", List, () => setSectionsOpen(true))}
              {mobileTab("preview", "Preview", Eye, () => setView("preview"))}
              {mobileTab("style", "Style", Palette, () => setView("style"))}
              {mobileTab("ats", "ATS", Gauge, () => setView("ats"))}
              {exportMenu(mobileTab("export", exporting ? "Preparing…" : "Export", exporting ? Loader2 : Download), "top")}
            </nav>
          )}
          <Sheet open={sectionsOpen} onOpenChange={setSectionsOpen}>
            <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-2xl p-4">
              <SheetTitle>Sections</SheetTitle>
              <SheetDescription className="sr-only">Jump to a section of your resume, or open the design and ATS tools.</SheetDescription>
              <div className="pt-3">{nav(false)}</div>
            </SheetContent>
          </Sheet>
        </>
      )}

      {/* Full-screen preview */}
      <Dialog open={fullOpen} onOpenChange={setFullOpen}>
        <DialogContent className="max-w-[min(900px,96vw)] w-[96vw] h-[94dvh] overflow-auto p-4 bg-muted">
          <DialogHeader>
            <DialogTitle className="text-sm">Full-screen preview</DialogTitle>
            <DialogDescription className="sr-only">Your resume at full size, page by page, exactly as it will download.</DialogDescription>
          </DialogHeader>
          <ResumePaper data={data} settings={settings} />
        </DialogContent>
      </Dialog>

      {/* Change template */}
      <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
        <DialogContent className="max-h-[92dvh] w-[calc(100vw-1rem)] max-w-6xl overflow-y-auto p-4 sm:p-6">
          <DialogHeader className="text-left">
            <DialogTitle>Change template</DialogTitle>
            <DialogDescription>Each card shows your own resume. Switching only changes the look — nothing you wrote is touched.</DialogDescription>
          </DialogHeader>
          {galleryOpen && <TemplateGallery data={exportData} settings={settings} selected={settings.template} onUse={chooseTemplate} />}
        </DialogContent>
      </Dialog>

      <UploadResumeDialog open={importOpen} onOpenChange={setImportOpen} onImport={onImport} />

      {/* First visit: how to begin */}
      <Dialog open={welcomeOpen} onOpenChange={(o) => !o && closeWelcome("sample")}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-md">
          <DialogHeader>
            <DialogTitle>How would you like to start?</DialogTitle>
            <DialogDescription>You can change your mind later from the More menu.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Button className="h-auto min-h-[52px] justify-start py-2 text-left" onClick={() => closeWelcome("blank")}>
              <FilePlus2 className="h-5 w-5" /><span><span className="block font-semibold">Start Blank Resume</span><span className="block text-xs font-normal opacity-90">Empty fields, ready for your details</span></span>
            </Button>
            <Button variant="outline" className="h-auto min-h-[52px] justify-start py-2 text-left" onClick={() => closeWelcome("sample")}>
              <Eye className="h-5 w-5" /><span><span className="block font-semibold">Try Sample Resume</span><span className="block text-xs font-normal text-muted-foreground">Explore with an example you can edit</span></span>
            </Button>
            <Button variant="outline" className="h-auto min-h-[52px] justify-start py-2 text-left" onClick={() => closeWelcome("upload")}>
              <FileUp className="h-5 w-5" /><span><span className="block font-semibold">Upload Existing Resume</span><span className="block text-xs font-normal text-muted-foreground">Read your details from a PDF or Word file</span></span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Start over: always confirmed */}
      <Dialog open={!!confirmStart} onOpenChange={(o) => !o && setConfirmStart(null)}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-md">
          {confirmStart && (
            <>
              <DialogHeader>
                <DialogTitle>{START_TEXT[confirmStart].title}</DialogTitle>
                <DialogDescription>{START_TEXT[confirmStart].body}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-2">
                <Button variant="outline" onClick={saveBackup}><Save className="h-4 w-4" /> Save a backup first</Button>
                <Button variant={confirmStart === "erase" ? "destructive" : "default"} onClick={() => startOver(confirmStart)}>{START_TEXT[confirmStart].action}</Button>
                <Button variant="ghost" onClick={() => setConfirmStart(null)}>Cancel</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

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
            <Button onClick={restoreBackup}>Restore backup</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Off-screen export copy — the exact pages the PDF and the printout are made from */}
      <div className="resume-export-wrapper fixed -left-[9999px] top-0" aria-hidden>
        <div id="resume-export">
          <ResumePaper data={exportData} settings={exportSettings} exportMode onPageCount={onPageCount} />
        </div>
      </div>
    </div>
  );
}
