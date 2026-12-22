import { ResumeData, ResumeSettings, TEMPLATES, FONT_LABELS, FontKey, TemplateId, PAGE_SIZES, PageSize } from "@/types/resume";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Check, ChevronDown, ChevronUp, Eye, EyeOff, ImageIcon, LayoutGrid, LayoutTemplate, ListOrdered, Palette, RotateCcw, Settings2, Type,
} from "lucide-react";
import { SECTION_LABELS, customKey, resolveSectionOrder } from "@/lib/resumeFormat";
import { TEMPLATE_CONFIG } from "./templates";
import { TemplateGallery } from "./TemplateGallery";

interface Props {
  data: ResumeData;
  settings: ResumeSettings;
  setSettings: (updater: (s: ResumeSettings) => ResumeSettings) => void;
  onResetFormatting: () => void;
  /** Opens the full template gallery (filters and full-size previews). */
  onBrowseTemplates?: () => void;
}

const PRESET_COLORS = [
  { hex: "#2563eb", name: "Blue" }, { hex: "#7c3aed", name: "Violet" }, { hex: "#0ea5e9", name: "Sky" }, { hex: "#10b981", name: "Green" },
  { hex: "#ef4444", name: "Red" }, { hex: "#f59e0b", name: "Amber" }, { hex: "#ec4899", name: "Pink" }, { hex: "#0f172a", name: "Black" },
];
const L = "field-label";

export function CustomizePanel({ data, settings, setSettings, onResetFormatting, onBrowseTemplates }: Props) {
  const set = <K extends keyof ResumeSettings>(k: K, v: ResumeSettings[K]) => setSettings((s) => ({ ...s, [k]: v }));
  const cfg = TEMPLATE_CONFIG[settings.template];
  const order = resolveSectionOrder(data, settings, cfg?.order);
  const hidden = new Set(settings.hiddenSections);
  const nameOf = (key: string) =>
    data.customSections.find((c) => customKey(c.id) === key)?.title || cfg?.labels?.[key] || SECTION_LABELS[key] || "Section";
  const info = TEMPLATES.find((t) => t.id === settings.template);

  const move = (key: string, dir: -1 | 1) => {
    const i = order.indexOf(key);
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    set("sectionOrder", next);
  };
  const toggle = (key: string) =>
    set("hiddenSections", hidden.has(key) ? settings.hiddenSections.filter((k) => k !== key) : [...settings.hiddenSections, key]);

  const isPreset = PRESET_COLORS.some((c) => c.hex === settings.accentColor.toLowerCase());
  const group = (icon: React.ReactNode, title: string, note?: string) => (
    <AccordionTrigger className="py-3 text-left hover:no-underline">
      <span className="flex min-w-0 items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-secondary text-primary-strong">{icon}</span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold">{title}</span>
          {note && <span className="field-hint block truncate font-normal">{note}</span>}
        </span>
      </span>
    </AccordionTrigger>
  );

  return (
    <Accordion type="multiple" defaultValue={["template", "color"]} className="w-full">
      <AccordionItem value="template">
        {group(<LayoutTemplate className="h-4 w-4" />, "Template", info ? `${info.name} · best for ${info.bestFor.toLowerCase()}` : undefined)}
        <AccordionContent className="space-y-3">
          <TemplateGallery compact data={data} settings={settings} selected={settings.template} onUse={(id) => set("template", id)} />
          <div className="space-y-1.5">
            <Label className={L}>Or pick by name</Label>
            <Select value={settings.template} onValueChange={(v) => set("template", v as TemplateId)}>
              <SelectTrigger aria-label="Template"><SelectValue /></SelectTrigger>
              <SelectContent>
                {TEMPLATES.map((t) => <SelectItem key={t.id} value={t.id}>{t.name} · {t.ats ? "ATS-friendly" : t.columns === 2 ? "Two-column" : t.category}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {onBrowseTemplates && (
            <Button variant="outline" size="sm" className="w-full" onClick={onBrowseTemplates}>
              <LayoutGrid className="h-4 w-4" /> Compare all templates
            </Button>
          )}
          <p className="field-hint">Your content stays the same when you switch.</p>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="typography">
        {group(<Type className="h-4 w-4" />, "Typography", `${FONT_LABELS[settings.fontFamily]} · ${Math.round(settings.fontScale * 100)}%`)}
        <AccordionContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className={L}>Font</Label>
            <Select value={settings.fontFamily} onValueChange={(v) => set("fontFamily", v as FontKey)}>
              <SelectTrigger aria-label="Font"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(FONT_LABELS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between"><Label className={L}>Text size</Label><span className="text-sm tabular-nums">{Math.round(settings.fontScale * 100)}%</span></div>
            <Slider aria-label="Text size" min={0.85} max={1.2} step={0.05} value={[settings.fontScale]} onValueChange={([v]) => set("fontScale", v)} />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between"><Label className={L}>Line height</Label><span className="text-sm tabular-nums">{settings.lineHeight.toFixed(2)}</span></div>
            <Slider aria-label="Line height" min={1.2} max={1.9} step={0.05} value={[settings.lineHeight]} onValueChange={([v]) => set("lineHeight", v)} />
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="color">
        {group(<Palette className="h-4 w-4" />, "Color", "Accent colour of headings and lines")}
        <AccordionContent className="space-y-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Accent color">
            {PRESET_COLORS.map((c) => {
              const on = settings.accentColor.toLowerCase() === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => set("accentColor", c.hex)}
                  aria-pressed={on}
                  aria-label={`Accent color ${c.hex}`}
                  title={c.name}
                  className={`flex h-9 w-9 items-center justify-center rounded-full ring-offset-2 ring-offset-background transition-shadow ${on ? "ring-2 ring-foreground" : "hover:ring-2 hover:ring-border"}`}
                  style={{ background: c.hex }}
                >
                  {on && <Check className="h-4 w-4 text-white" />}
                </button>
              );
            })}
            <label
              title="Custom colour"
              className={`relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border ring-offset-2 ring-offset-background ${isPreset ? "" : "ring-2 ring-foreground"}`}
              style={{ background: isPreset ? undefined : settings.accentColor }}
            >
              {isPreset ? <Palette className="h-4 w-4 text-muted-foreground" /> : <Check className="h-4 w-4 text-white mix-blend-difference" />}
              <input type="color" aria-label="Custom accent color" value={settings.accentColor} onChange={(e) => set("accentColor", e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            </label>
          </div>
          <p className="field-hint">Selected: <span className="font-medium text-foreground">{PRESET_COLORS.find((c) => c.hex === settings.accentColor.toLowerCase())?.name ?? "Custom"}</span> ({settings.accentColor.toUpperCase()})</p>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="layout">
        {group(<LayoutGrid className="h-4 w-4" />, "Page Layout", `${PAGE_SIZES[settings.pageSize]?.label ?? "A4"} · ${settings.margins} margins`)}
        <AccordionContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className={L}>Page size</Label>
              <Select value={settings.pageSize} onValueChange={(v) => set("pageSize", v as PageSize)}>
                <SelectTrigger aria-label="Page size"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PAGE_SIZES).map(([k, p]) => <SelectItem key={k} value={k}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className={L}>Margins</Label>
              <Select value={settings.margins} onValueChange={(v) => set("margins", v as ResumeSettings["margins"])}>
                <SelectTrigger aria-label="Margins"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="narrow">Narrow</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="wide">Wide</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className={L}>Section spacing</Label>
            <Select value={settings.spacing} onValueChange={(v) => set("spacing", v as ResumeSettings["spacing"])}>
              <SelectTrigger aria-label="Section spacing"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="compact">Compact</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="relaxed">Relaxed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <label className="flex min-h-[44px] items-center justify-between gap-3 text-sm font-medium">Show page numbers<Switch checked={settings.showPageNumbers} onCheckedChange={(v) => set("showPageNumbers", v)} /></label>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="photo">
        {group(<ImageIcon className="h-4 w-4" />, "Photo", data.personal.photo ? (settings.showPhoto ? "Shown on the resume" : "Hidden") : "No photo added")}
        <AccordionContent className="space-y-2">
          <label className="flex min-h-[44px] items-center justify-between gap-3 text-sm font-medium">Show my photo<Switch checked={settings.showPhoto} onCheckedChange={(v) => set("showPhoto", v)} /></label>
          <p className="field-hint">
            {data.personal.photo ? "Turn this off to keep your photo saved but leave it off the resume." : "You haven't added a photo. Add one under Personal Details."}
          </p>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="sections">
        {group(<ListOrdered className="h-4 w-4" />, "Section Management", "Reorder, hide or rename sections")}
        <AccordionContent className="space-y-2">
          <ul className="space-y-1.5">
            {order.map((key, i) => (
              <li key={key} className="flex items-center gap-1 rounded-lg border bg-background px-1.5 py-1">
                <Button size="icon" variant="ghost" className="h-8 w-8" disabled={i === 0} onClick={() => move(key, -1)} aria-label={`Move ${nameOf(key)} up`}><ChevronUp className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" className="h-8 w-8" disabled={i === order.length - 1} onClick={() => move(key, 1)} aria-label={`Move ${nameOf(key)} down`}><ChevronDown className="w-4 h-4" /></Button>
                {key.startsWith("custom:") ? (
                  <span className="flex-1 text-sm px-2 truncate">{nameOf(key)}</span>
                ) : (
                  <Input
                    aria-label={`Heading for ${SECTION_LABELS[key]}`}
                    className="h-8 flex-1 text-sm"
                    value={settings.sectionTitles[key] ?? ""}
                    placeholder={nameOf(key)}
                    onChange={(e) => set("sectionTitles", { ...settings.sectionTitles, [key]: e.target.value })}
                  />
                )}
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => toggle(key)} aria-label={`${hidden.has(key) ? "Show" : "Hide"} ${nameOf(key)}`} aria-pressed={!hidden.has(key)}>
                  {hidden.has(key) ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4" />}
                </Button>
              </li>
            ))}
          </ul>
          <p className="field-hint">Type a new heading to rename a section. Empty sections are left out automatically. In two-column designs, the side column keeps its own sections.</p>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="advanced" className="border-b-0">
        {group(<Settings2 className="h-4 w-4" />, "Advanced Formatting", "Reset the look to its defaults")}
        <AccordionContent className="space-y-2">
          <p className="field-hint">Puts fonts, colour, spacing, margins, section order and headings back to their defaults. Your template and everything you wrote stay as they are.</p>
          <Button variant="outline" size="sm" className="w-full" onClick={onResetFormatting}>
            <RotateCcw className="w-4 h-4" /> Reset formatting (keeps your content)
          </Button>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
