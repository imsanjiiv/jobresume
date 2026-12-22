import { useMemo, useState } from "react";
import { DEFAULT_SETTINGS, ResumeData, ResumeSettings, TEMPLATES, TemplateId, TemplateInfo } from "@/types/resume";
import { ResumePaper, ResumeThumb } from "@/components/resume/ResumePaper";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Check, ChevronDown, ChevronUp, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  /** The resume drawn in every thumbnail: the person's own, or the sample. */
  data: ResumeData;
  /** Colour, font and page settings used for the thumbnails; only the template differs per card. */
  settings?: ResumeSettings;
  selected?: TemplateId;
  onUse: (id: TemplateId) => void;
  /** Label of the main action on a card and in the preview. */
  useLabel?: string;
  /** Small picker: thumbnails only, one tap selects. Used inside the design panel. */
  compact?: boolean;
  /** Show only these templates at first, with a button that reveals the full gallery and its filters. */
  featured?: TemplateId[];
  /** True when `data` is the built-in sample rather than the person's own resume. */
  sampleContent?: boolean;
  /** Tailwind grid columns for the cards. */
  gridClassName?: string;
  className?: string;
}

type Layout = "all" | "ats" | "one" | "two";
const LAYOUTS: { id: Layout; label: string; test: (t: TemplateInfo) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  { id: "ats", label: "ATS-friendly", test: (t) => t.ats },
  { id: "one", label: "Single column", test: (t) => t.columns === 1 },
  { id: "two", label: "Two column", test: (t) => t.columns === 2 },
];
const CATEGORIES = Array.from(new Set(TEMPLATES.map((t) => t.category)));
const matches = (t: TemplateInfo, layout: Layout, category: string) =>
  LAYOUTS.find((l) => l.id === layout)!.test(t) && (category === "all" || t.category === category);

/** One filter as a single bar of equal-width options, so both filters line up edge to edge at every screen width. */
function FilterRow({ label, options, value, onPick }: {
  label: string; options: { id: string; label: string }[]; value: string; onPick: (id: string) => void;
}) {
  return (
    <div className="grid items-center gap-1 sm:grid-cols-[3.5rem_1fr] sm:gap-3" role="group" aria-label={label}>
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <div className="flex gap-1 overflow-x-auto rounded-xl border bg-muted/60 p-1">
        {options.map((o) => {
          const on = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(o.id)}
              className={cn(
                "min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm",
                on ? "bg-primary-strong text-primary-foreground shadow-sm" : "text-foreground hover:bg-background",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tags({ t }: { t: TemplateInfo }) {
  const tag = "rounded-full border px-2 py-0.5 text-[11px] font-medium";
  return (
    <div className="flex flex-wrap gap-1">
      {t.ats && <span className={cn(tag, "border-success/40 bg-success/10 text-success")}>ATS-friendly</span>}
      <span className={cn(tag, "text-muted-foreground")}>{t.columns === 2 ? "Two column" : "Single column"}</span>
      <span className={cn(tag, "text-muted-foreground")}>{t.category}</span>
    </div>
  );
}

/** Every template as a card with filters, a full-size preview and a "use" action. One gallery for the whole app. */
export function TemplateGallery({
  data, settings = DEFAULT_SETTINGS, selected, onUse, useLabel = "Use template", compact = false, featured, sampleContent = false, gridClassName, className,
}: Props) {
  const [expanded, setExpanded] = useState(!featured);
  const collapsed = !!featured && !expanded;
  const [layout, setLayout] = useState<Layout>("all");
  const [category, setCategory] = useState("all");
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);
  const shown = useMemo(
    () => (collapsed
      ? featured!.map((id) => TEMPLATES.find((t) => t.id === id)).filter(Boolean) as TemplateInfo[]
      : TEMPLATES.filter((t) => matches(t, layout, category))),
    [layout, category, collapsed, featured],
  );
  // Picking a filter never leaves an empty list: when the other filter has nothing in common, it goes back to "all".
  const pickLayout = (l: Layout) => {
    setLayout(l);
    if (!TEMPLATES.some((t) => matches(t, l, category))) setCategory("all");
  };
  const pickCategory = (c: string) => {
    setCategory(c);
    if (!TEMPLATES.some((t) => matches(t, layout, c))) setLayout("all");
  };
  const preview = TEMPLATES.find((t) => t.id === previewId);
  const look = (id: TemplateId): ResumeSettings => ({ ...settings, template: id });

  if (compact) {
    return (
      <ul className={cn("grid grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-2", gridClassName, className)} aria-label="Templates">
        {TEMPLATES.map((t) => {
          const active = selected === t.id;
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onUse(t.id)}
                aria-pressed={active}
                aria-label={`${t.name} template`}
                title={`${t.name} — best for: ${t.bestFor}`}
                className={cn(
                  "relative block w-full overflow-hidden rounded-lg border bg-card text-left transition-colors",
                  active ? "border-primary-strong ring-2 ring-primary-strong" : "hover:border-primary-strong",
                )}
              >
                <ResumeThumb data={data} settings={look(t.id)} />
                <span className="block truncate border-t px-1.5 py-1 text-[11px] font-medium">{t.name}</span>
                {active && (
                  <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-strong text-primary-foreground">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className={className}>
      {!collapsed && (
        <div className="mx-auto max-w-2xl space-y-2" role="group" aria-label="Filter templates">
          <FilterRow label="Layout" options={LAYOUTS.map((l) => ({ id: l.id, label: l.label }))} value={layout} onPick={(id) => pickLayout(id as Layout)} />
          <FilterRow label="Style" options={["all", ...CATEGORIES].map((c) => ({ id: c, label: c === "all" ? "All" : c }))} value={category} onPick={pickCategory} />
          <p className="field-hint pt-1 text-center" role="status">
            Showing {shown.length} of {TEMPLATES.length} templates. Your content stays the same whichever you pick.
          </p>
        </div>
      )}

      {shown.length === 0 ? (
        <div className="empty-state mt-4">
          <p className="font-medium">No template matches both filters.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => { setLayout("all"); setCategory("all"); }}>Show all templates</Button>
        </div>
      ) : (
        <ul className={cn("grid gap-3 sm:gap-4", !collapsed && "mt-4", (collapsed || !featured ? gridClassName : undefined) ?? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4")}>
          {shown.map((t) => {
            const active = selected === t.id;
            return (
              <li
                key={t.id}
                data-template={t.id}
                className={cn("panel flex flex-col overflow-hidden", active && "border-primary-strong ring-2 ring-primary-strong")}
              >
                <button
                  type="button"
                  onClick={() => setPreviewId(t.id)}
                  aria-label={`Preview the ${t.name} template at full size`}
                  className="group relative block w-full"
                >
                  <ResumeThumb data={data} settings={look(t.id)} />
                  <span className="absolute inset-0 hidden items-center justify-center bg-foreground/40 text-sm font-medium text-background group-hover:flex group-focus-visible:flex">
                    <Eye className="mr-1.5 h-4 w-4" /> Preview
                  </span>
                </button>
                <div className="flex flex-1 flex-col gap-2 border-t p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold">{t.name}</h3>
                    {active && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-strong px-2 py-0.5 text-[11px] font-medium text-primary-foreground">
                        <Check className="h-3 w-3" /> Selected
                      </span>
                    )}
                  </div>
                  <p className="field-hint line-clamp-2 min-h-[2rem]">Best for: {t.bestFor}</p>
                  <Tags t={t} />
                  <div className="mt-auto flex flex-wrap gap-2 pt-1 [&>*]:flex-1">
                    <Button type="button" size="sm" variant="outline" onClick={() => setPreviewId(t.id)} aria-label={`Preview ${t.name}`}>
                      Preview
                    </Button>
                    <Button type="button" size="sm" onClick={() => onUse(t.id)} aria-label={`${useLabel}: ${t.name}`} disabled={active}>
                      {active ? "In use" : useLabel}
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {featured && (
        <div className="mt-6 text-center">
          {collapsed ? (
            <Button size="lg" variant="outline" onClick={() => setExpanded(true)}>
              View All {TEMPLATES.length} Templates <ChevronDown className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => { setExpanded(false); setLayout("all"); setCategory("all"); }}>
              Show fewer templates <ChevronUp className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreviewId(null)}>
        <DialogContent className="flex max-h-[94dvh] w-[calc(100vw-1rem)] max-w-[min(880px,96vw)] flex-col gap-3 p-4 sm:p-5">
          {preview && (
            <>
              <DialogHeader className="pr-8 text-left">
                <DialogTitle>{preview.name} template</DialogTitle>
                <DialogDescription>Best for: {preview.bestFor}. Shown at full size with {sampleContent ? "sample content, not your own details" : "your own resume content"}.</DialogDescription>
                <Tags t={preview} />
              </DialogHeader>
              <div className="min-h-0 flex-1 overflow-auto rounded-lg bg-muted p-2 sm:p-4">
                <ResumePaper data={data} settings={look(preview.id)} />
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" onClick={() => setPreviewId(null)}>Close</Button>
                <Button onClick={() => { onUse(preview.id); setPreviewId(null); }} disabled={selected === preview.id}>
                  {selected === preview.id ? "In use" : useLabel}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
