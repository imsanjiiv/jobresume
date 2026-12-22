import { CategoryWeights, DEFAULT_WEIGHTS } from "@/lib/resumeScore";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { RotateCcw, Sliders } from "lucide-react";

const CATS: { key: keyof CategoryWeights; label: string; hint: string }[] = [
  { key: "skills", label: "Skills", hint: "Technical + soft skill coverage" },
  { key: "experience", label: "Experience", hint: "Jobs, projects, internships, action verbs" },
  { key: "education", label: "Education", hint: "Degrees, certificates, projects" },
  { key: "keywords", label: "Content & Keywords", hint: "Summary, contact, links, filler" },
];

export function WeightsEditor({
  value,
  onChange,
}: {
  value: CategoryWeights;
  onChange: (w: CategoryWeights) => void;
}) {
  const total = CATS.reduce((a, c) => a + (value[c.key] || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-primary-strong" />
          <p className="text-sm font-semibold">Scoring weights</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs ${total === 100 ? "text-muted-foreground" : "text-warning"}`}>
            Total: {total}%{total !== 100 && " (normalized)"}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2"
            onClick={() => onChange(DEFAULT_WEIGHTS)}
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </Button>
        </div>
      </div>
      <div className="space-y-4">
        {CATS.map((c) => (
          <div key={c.key} className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-sm font-medium">{c.label}</p>
                <p className="text-[11px] text-muted-foreground">{c.hint}</p>
              </div>
              <span className="text-sm font-semibold tabular-nums w-10 text-right">
                {value[c.key]}%
              </span>
            </div>
            <Slider
              value={[value[c.key]]}
              min={0}
              max={100}
              step={5}
              onValueChange={([v]) => onChange({ ...value, [c.key]: v })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
