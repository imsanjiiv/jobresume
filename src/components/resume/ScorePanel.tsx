import { useMemo, useState } from "react";
import { ResumeData } from "@/types/resume";
import { CategoryWeights, DEFAULT_WEIGHTS, computeScore, keywordMatch } from "@/lib/resumeScore";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CheckCircle2, CircleAlert, Loader2, Sparkles, Target } from "lucide-react";
import { callAI, resumeText } from "@/lib/ai";
import { cn } from "@/lib/utils";

/** Green from 80, amber from 50, red below — the same meaning everywhere a score is shown. */
export const scoreTone = (pct: number) =>
  pct >= 80
    ? { text: "text-success", bar: "bg-success", word: "Strong" }
    : pct >= 50
      ? { text: "text-warning", bar: "bg-warning", word: "Getting there" }
      : { text: "text-destructive", bar: "bg-destructive", word: "Needs work" };

function Bar({ value, label, className }: { value: number; label: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className={cn("h-2 overflow-hidden rounded-full bg-muted", className)}>
      <div className={cn("h-full rounded-full transition-all", scoreTone(value).bar)} style={{ width: `${value}%` }} />
    </div>
  );
}

const SHORT: Record<string, string> = { skills: "Skills", experience: "Experience", education: "Education", keywords: "Content & keywords" };

interface Props {
  data: ResumeData;
  weights?: CategoryWeights;
  /** Dashboard layout for the ATS Score page; the default stacks everything for a narrow panel. */
  wide?: boolean;
}

export function ScorePanel({ data, weights = DEFAULT_WEIGHTS, wide = false }: Props) {
  const score = useMemo(() => computeScore(data, weights), [data, weights]);
  const [jd, setJd] = useState("");
  const km = useMemo(() => keywordMatch(data, jd), [data, jd]);
  const [tips, setTips] = useState<{ loading: boolean; lines: string[]; error: string }>({ loading: false, lines: [], error: "" });
  const askTips = async () => {
    if (tips.loading) return;
    setTips({ loading: true, lines: [], error: "" });
    try {
      const text = await callAI({ mode: "tailor", resume: resumeText(data), jobDescription: jd });
      setTips({ loading: false, lines: text.split("\n").map((l) => l.replace(/^[-•*\d.\s]+/, "").trim()).filter(Boolean), error: "" });
    } catch (e) {
      setTips({ loading: false, lines: [], error: (e as Error).message });
    }
  };

  const tone = scoreTone(score.score);
  const passed = score.breakdown.filter((c) => c.pass);
  const todo = score.breakdown.filter((c) => !c.pass);
  const card = wide ? "panel p-4 sm:p-5" : "";

  // Job description matching: first on the ATS Score page, right after the score in the builder's narrow panel.
  const jdSection = (
      <section aria-labelledby="jd-heading" className={cn(card, wide && "lg:col-span-2")}>
        <h2 id="jd-heading" className="flex items-center gap-2 text-sm font-semibold"><Target className="h-4 w-4 text-primary-strong" /> Match a job description</h2>
        <Label htmlFor="jd-text" className="field-hint mt-1 block font-normal">Paste the advert for the job you want to see which of its key words your resume already uses.</Label>
        <Textarea id="jd-text" rows={wide ? 5 : 4} className="mt-2" value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste a job description here…" />
        {jd.trim() && (
          <div className="mt-3 space-y-3">
            <div>
              <div className="flex justify-between text-sm"><span className="font-medium">Keyword coverage</span><span className={cn("font-semibold tabular-nums", scoreTone(km.coverage).text)}>{km.coverage}%</span></div>
              <Bar value={km.coverage} label="Keyword coverage" className="mt-1.5" />
            </div>
            <div className={wide ? "grid gap-4 sm:grid-cols-2" : "space-y-3"}>
              <div>
                <h3 className="text-sm font-medium">In your resume ({km.matched.length})</h3>
                {km.matched.length ? (
                  <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Matched keywords">{km.matched.map((w) => <li key={w} className="rounded-md border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">{w}</li>)}</ul>
                ) : <p className="field-hint mt-1">None of the main words yet.</p>}
              </div>
              <div>
                <h3 className="text-sm font-medium">Missing ({km.missing.length})</h3>
                {km.missing.length ? (
                  <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Missing keywords">{km.missing.map((w) => <li key={w} className="rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">{w}</li>)}</ul>
                ) : <p className="field-hint mt-1">Nothing missing.</p>}
              </div>
            </div>
            <p className="field-hint">Only add a missing word if it is true for you.</p>
            <Button size="sm" variant="outline" onClick={askTips} disabled={tips.loading} className="w-full sm:w-auto">
              {tips.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} {tips.loading ? "Getting tips…" : "AI tips for this job"}
            </Button>
            {tips.error && <p className="text-sm font-medium text-destructive" role="alert">{tips.error}</p>}
            {tips.lines.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {tips.lines.map((l, i) => <li key={i}>{l}</li>)}
              </ul>
            )}
          </div>
        )}
      </section>
  );

  return (
    <div className={wide ? "grid gap-4 lg:grid-cols-2" : "space-y-6"}>
      {wide && jdSection}
      {/* Overall estimate */}
      <section aria-labelledby="score-heading" className={card}>
        <h2 id="score-heading" className="text-sm font-semibold">Estimated resume score</h2>
        <div className="mt-2 flex items-end justify-between gap-3">
          <p className={cn("font-display text-5xl font-extrabold leading-none tabular-nums", tone.text)}>
            <span data-testid="ats-score">{score.score}</span>
            <span className="text-lg font-semibold text-muted-foreground">/100</span>
          </p>
          <p className={cn("text-sm font-semibold", tone.text)}>{tone.word}</p>
        </div>
        <Bar value={score.score} label="Estimated resume score" className="mt-3 h-2.5" />
        <p className="field-hint mt-3">
          This is an estimate from the checks listed here. Hiring systems and recruiters differ, so a high score does not guarantee an interview or a job.
        </p>
      </section>

      {!wide && jdSection}

      {/* Category scores */}
      <section aria-label="Score by category" className={card}>
        <h2 className="text-sm font-semibold">Score by category</h2>
        <ul className="mt-3 space-y-3">
          {score.categories.map((cat) => {
            const pct = Math.round(cat.ratio * 100);
            return (
              <li key={cat.category} data-category={cat.category}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium">{SHORT[cat.category]} <span className="field-hint font-normal">· counts {cat.weight}%</span></span>
                  <span className={cn("font-semibold tabular-nums", scoreTone(pct).text)}>{pct}%</span>
                </div>
                <Bar value={pct} label={`${SHORT[cat.category]} score`} className="mt-1.5" />
              </li>
            );
          })}
        </ul>
      </section>

      {/* Checks */}
      <section aria-labelledby="todo-heading" className={card}>
        <h2 id="todo-heading" className="text-sm font-semibold">Improvement opportunities ({todo.length})</h2>
        {todo.length ? (
          <ul className="mt-3 space-y-2.5">
            {todo.map((c) => (
              <li key={c.label} className="flex gap-2 text-sm">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                <span><span className="font-medium">{c.label}</span>{c.tip && <span className="field-hint block">{c.tip}</span>}</span>
              </li>
            ))}
          </ul>
        ) : <p className="field-hint mt-2">Every check passed.</p>}
      </section>
      <section aria-labelledby="passed-heading" className={card}>
        <h2 id="passed-heading" className="text-sm font-semibold">Passed checks ({passed.length})</h2>
        {passed.length ? (
          <ul className="mt-3 space-y-2">
            {passed.map((c) => (
              <li key={c.label} className="flex gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {c.label}</li>
            ))}
          </ul>
        ) : <p className="field-hint mt-2">Nothing passed yet — start with the list of opportunities.</p>}
      </section>
    </div>
  );
}
