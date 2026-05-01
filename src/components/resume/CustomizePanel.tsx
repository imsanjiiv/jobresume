import { ResumeSettings, TEMPLATES, FONT_LABELS, FontKey, TemplateId } from "@/types/resume";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Props {
  settings: ResumeSettings;
  setSettings: (updater: (s: ResumeSettings) => ResumeSettings) => void;
}

const PRESET_COLORS = ["#2563eb", "#7c3aed", "#0ea5e9", "#10b981", "#ef4444", "#f59e0b", "#ec4899", "#0f172a"];

export function CustomizePanel({ settings, setSettings }: Props) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Template</Label>
        <Select value={settings.template} onValueChange={(v) => setSettings((s) => ({ ...s, template: v as TemplateId }))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {TEMPLATES.map((t) => <SelectItem key={t.id} value={t.id}>{t.name} · {t.category}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Font</Label>
        <Select value={settings.fontFamily} onValueChange={(v) => setSettings((s) => ({ ...s, fontFamily: v as FontKey }))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(FONT_LABELS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Spacing</Label>
        <Select value={settings.spacing} onValueChange={(v) => setSettings((s) => ({ ...s, spacing: v as ResumeSettings["spacing"] }))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="compact">Compact</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="relaxed">Relaxed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Accent Color</Label>
        <div className="flex flex-wrap gap-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setSettings((s) => ({ ...s, accentColor: c }))}
              className={`w-7 h-7 rounded-full border-2 transition-smooth hover:scale-110 ${settings.accentColor === c ? "border-foreground" : "border-transparent"}`}
              style={{ background: c }}
              aria-label={c}
            />
          ))}
          <input
            type="color"
            value={settings.accentColor}
            onChange={(e) => setSettings((s) => ({ ...s, accentColor: e.target.value }))}
            className="w-7 h-7 rounded-full border cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
