import { Check, CircleDashed, Gauge, Palette } from "lucide-react";
import { STEPS } from "./steps";
import type { CompletionItem, StepId, StepState } from "@/lib/resumeCompletion";
import { scoreTone } from "@/components/resume/ScorePanel";
import { cn } from "@/lib/utils";

export type BuilderView = "edit" | "style" | "ats" | "preview";

interface Props {
  step: number;
  view: BuilderView;
  states: Record<StepId, StepState>;
  completion: { percent: number; done: number; total: number; items: CompletionItem[] };
  atsScore: number;
  /** Icons only (narrow desktop). */
  collapsed?: boolean;
  onStep: (index: number) => void;
  onView: (view: BuilderView) => void;
}

/** The builder's section list: real completeness, the eight sections, and the Design and ATS tools. */
export function BuilderNav({ step, view, states, completion, atsScore, collapsed = false, onStep, onView }: Props) {
  const next = completion.items.find((i) => !i.done);
  const item = (active: boolean) =>
    cn(
      "flex w-full items-center gap-2.5 rounded-lg text-left text-sm transition-colors min-h-[44px]",
      collapsed ? "justify-center px-0" : "px-2.5",
      active ? "bg-secondary font-semibold text-primary-strong" : "text-foreground hover:bg-accent",
    );

  return (
    <div className="flex flex-col gap-4">
      <div className={cn("rounded-lg border bg-background", collapsed ? "p-1.5 text-center" : "p-3")} data-testid="completion">
        {collapsed ? (
          <p className="text-xs font-bold tabular-nums" title={`Resume completeness: ${completion.percent}%`} aria-label={`Resume completeness: ${completion.percent}%`}>
            {completion.percent}%
          </p>
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs font-semibold">Resume completeness</p>
              <p className="text-sm font-bold tabular-nums" data-testid="completion-percent">{completion.percent}%</p>
            </div>
            <div
              role="progressbar"
              aria-label="Resume completeness"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion.percent}
              className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className={cn("h-full rounded-full transition-all", completion.percent === 100 ? "bg-success" : "bg-primary")} style={{ width: `${completion.percent}%` }} />
            </div>
            <p className="field-hint mt-2">{completion.done} of {completion.total} essentials added</p>
            {next ? (
              <button
                type="button"
                className="mt-1 text-left text-xs font-medium text-primary-strong underline-offset-2 hover:underline"
                onClick={() => onStep(STEPS.findIndex((s) => s.id === next.step))}
              >
                Next: {next.hint}
              </button>
            ) : (
              <p className="mt-1 text-xs font-medium text-success">All essentials are in. Optional sections are up to you.</p>
            )}
          </>
        )}
      </div>

      <nav aria-label="Resume sections">
        {!collapsed && <p className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Sections</p>}
        <ol className="space-y-0.5">
          {STEPS.map((s, i) => {
            const active = view === "edit" && i === step;
            const st = states[s.id];
            const status = st === "done" ? "added" : st === "started" ? "started" : s.optional ? "optional, empty" : "empty";
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onStep(i)}
                  aria-current={active ? "step" : undefined}
                  aria-label={`${s.label} (${status})`}
                  title={collapsed ? s.label : undefined}
                  className={item(active)}
                >
                  <span className="relative shrink-0">
                    <s.icon className="h-4 w-4" />
                    {collapsed && st === "done" && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-success" />}
                  </span>
                  {!collapsed && (
                    <>
                      <span className="min-w-0 flex-1 truncate">{s.label}</span>
                      {st === "done" ? (
                        <Check className="h-4 w-4 shrink-0 text-success" />
                      ) : st === "started" ? (
                        <CircleDashed className="h-4 w-4 shrink-0 text-warning" />
                      ) : s.optional ? (
                        <span className="shrink-0 text-[10px] font-normal text-muted-foreground">Optional</span>
                      ) : (
                        <CircleDashed className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <nav aria-label="Resume tools">
        {!collapsed && <p className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Tools</p>}
        <ul className="space-y-0.5">
          <li>
            <button type="button" onClick={() => onView("style")} aria-current={view === "style" ? "page" : undefined} aria-label="Design" title={collapsed ? "Design" : undefined} className={item(view === "style")}>
              <Palette className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="flex-1">Design</span>}
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onView("ats")}
              aria-current={view === "ats" ? "page" : undefined}
              aria-label={`ATS check (estimate ${atsScore} out of 100)`}
              title={collapsed ? `ATS check — estimate ${atsScore}/100` : undefined}
              className={item(view === "ats")}
            >
              <Gauge className="h-4 w-4 shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1">ATS check</span>
                  <span className={cn("shrink-0 text-xs font-bold tabular-nums", scoreTone(atsScore).text)} data-testid="ats-estimate">{atsScore}</span>
                </>
              )}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
