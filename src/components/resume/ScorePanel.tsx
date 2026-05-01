import { useMemo, useState } from "react";
import { ResumeData } from "@/types/resume";
import { computeScore, keywordMatch } from "@/lib/resumeScore";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle } from "lucide-react";

export function ScorePanel({ data }: { data: ResumeData }) {
  const score = useMemo(() => computeScore(data), [data]);
  const [jd, setJd] = useState("");
  const km = useMemo(() => keywordMatch(data, jd), [data, jd]);

  const color = score.score >= 80 ? "text-success" : score.score >= 50 ? "text-warning" : "text-destructive";

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-baseline justify-between mb-2">
          <p className="text-sm font-medium">Resume Score</p>
          <p className={`text-2xl font-bold ${color}`}>{score.score}<span className="text-sm text-muted-foreground">/100</span></p>
        </div>
        <Progress value={score.score} />
      </div>
      <div className="space-y-1.5">
        {score.breakdown.map((c) => (
          <div key={c.label} className="flex items-start gap-2 text-sm">
            {c.pass ? <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />}
            <div>
              <p className={c.pass ? "" : "text-muted-foreground"}>{c.label}</p>
              {!c.pass && c.tip && <p className="text-xs text-muted-foreground">{c.tip}</p>}
            </div>
          </div>
        ))}
      </div>
      <div className="pt-3 border-t space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">ATS Keyword Check (paste job description)</Label>
        <Textarea rows={4} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste a job description to compare keywords…" />
        {jd && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm"><span>Coverage</span><span className="font-semibold">{km.coverage}%</span></div>
            <Progress value={km.coverage} />
            {km.matched.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Matched ({km.matched.length})</p>
                <div className="flex flex-wrap gap-1">{km.matched.map((w) => <span key={w} className="text-[11px] px-2 py-0.5 rounded bg-success/15 text-success">{w}</span>)}</div>
              </div>
            )}
            {km.missing.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Missing ({km.missing.length})</p>
                <div className="flex flex-wrap gap-1">{km.missing.map((w) => <span key={w} className="text-[11px] px-2 py-0.5 rounded bg-muted text-muted-foreground">{w}</span>)}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
