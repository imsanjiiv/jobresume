import { ResumeData, ResumeSettings, TEMPLATES, FONT_LABELS, FontKey, TemplateId, PAGE_SIZES, PageSize } from "@/types/resume";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronDown, ChevronUp, Eye, EyeOff, RotateCcw } from "lucide-react";
import { SECTION_LABELS, customKey, resolveSectionOrder } from "@/lib/resumeFormat";
import { TEMPLATE_CONFIG } from "./templates";

interface Props {
  data: ResumeData;
  settings: ResumeSettings;
  setSettings: (updater: (s: ResumeSettings) => ResumeSettings) => void;
  onResetFormatting: () => void;
}

const PRESET_COLORS = ["#2563eb", "#7c3aed", "#0ea5e9", "#10b981", "#ef4444", "#f59e0b", "#ec4899", "#0f172a"];
const L = "text-xs font-medium text-muted-foreground";

export function CustomizePanel({ data, settings, setSettings, onResetFormatting }: Props) {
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

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label className={L}>Template</Label>
        <Select value={settings.template} onValueChange={(v) => set("template", v as TemplateId)}>
          <SelectTrigger aria-label="Template"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TEMPLATES.map((t) => <SelectItem key={t.id} value={t.id}>{t.name} · {t.ats ? "ATS-friendly" : t.columns === 2 ? "Two-column" : t.category}</SelectItem>)}
          </SelectContent>
        </Select>
        {info && <p className="text-xs text-muted-foreground">Best for: {info.bestFor}. Your content stays the same when you switch.</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className={L}>Font</Label>
          <Select value={settings.fontFamily} onValueChange={(v) => set("fontFamily", v as FontKey)}>
            <SelectTrigger aria-label="Font"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(FONT_LABELS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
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

      <div className="space-y-2">
        <div className="flex justify-between"><Label className={L}>Text size</Label><span className="text-xs tabular-nums">{Math.round(settings.fontScale * 100)}%</span></div>
        <Slider aria-label="Text size" min={0.85} max={1.2} step={0.05} value={[settings.fontScale]} onValueChange={([v]) => set("fontScale", v)} />
      </div>
      <div className="space-y-2">
        <div className="flex justify-between"><Label className={L}>Line height</Label><span className="text-xs tabular-nums">{settings.lineHeight.toFixed(2)}</span></div>
        <Slider aria-label="Line height" min={1.2} max={1.9} step={0.05} value={[settings.lineHeight]} onValueChange={([v]) => set("lineHeight", v)} />
      </div>

      <div className="space-y-1.5">
        <Label className={L}>Accent color</Label>
        <div className="flex flex-wrap gap-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => set("accentColor", c)}
              className={`w-7 h-7 rounded-full border-2 transition-smooth hover:scale-110 ${settings.accentColor === c ? "border-foreground" : "border-transparent"}`}
              style={{ background: c }}
              aria-label={`Accent color ${c}`}
            />
          ))}
          <input type="color" aria-label="Custom accent color" value={settings.accentColor} onChange={(e) => set("accentColor", e.target.value)} className="w-7 h-7 rounded-full border cursor-pointer" />
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center justify-between text-sm">Show page numbers<Switch checked={settings.showPageNumbers} onCheckedChange={(v) => set("showPageNumbers", v)} /></label>
        <label className="flex items-center justify-between text-sm">Show my photo<Switch checked={settings.showPhoto} onCheckedChange={(v) => set("showPhoto", v)} /></label>
      </div>

      <div className="space-y-2">
        <Label className={L}>Sections — reorder, hide or rename</Label>
        <ul className="space-y-1.5">
          {order.map((key, i) => (
            <li key={key} className="flex items-center gap-1 rounded-lg border bg-background px-1.5 py-1">
              <Button size="icon" variant="ghost" className="h-7 w-7" disabled={i === 0} onClick={() => move(key, -1)} aria-label={`Move ${nameOf(key)} up`}><ChevronUp className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" className="h-7 w-7" disabled={i === order.length - 1} onClick={() => move(key, 1)} aria-label={`Move ${nameOf(key)} down`}><ChevronDown className="w-4 h-4" /></Button>
              {key.startsWith("custom:") ? (
                <span className="flex-1 text-sm px-2 truncate">{nameOf(key)}</span>
              ) : (
                <Input
                  aria-label={`Heading for ${SECTION_LABELS[key]}`}
                  className="h-7 flex-1 text-sm"
                  value={settings.sectionTitles[key] ?? ""}
                  placeholder={nameOf(key)}
                  onChange={(e) => set("sectionTitles", { ...settings.sectionTitles, [key]: e.target.value })}
                />
              )}
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => toggle(key)} aria-label={`${hidden.has(key) ? "Show" : "Hide"} ${nameOf(key)}`} aria-pressed={!hidden.has(key)}>
                {hidden.has(key) ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4" />}
              </Button>
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-muted-foreground">Empty sections are left out automatically. In two-column designs, the side column keeps its own sections.</p>
      </div>

      <Button variant="outline" size="sm" className="w-full" onClick={onResetFormatting}>
        <RotateCcw className="w-4 h-4" /> Reset formatting (keeps your content)
      </Button>
    </div>
  );
}
