import { ResumeData } from "@/types/resume";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles, Wand2, Target } from "lucide-react";
import { callAI, resumeFacts } from "@/lib/ai";
import { useAIReview } from "../AIReview";
import { SetData } from "./Field";

interface Props {
  data: ResumeData;
  setData: SetData;
}

export function SummaryStep({ data, setData }: Props) {
  const ai = useAIReview();
  const apply = (text: string) => setData((d) => ({ ...d, summary: text }));
  const acceptLabel = data.summary.trim() ? "Replace my text" : "Use this";

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">3–4 sentences on your experience and strengths. New to work? Write a career objective instead.</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={ai.busy || !data.summary.trim()}
            onClick={() => ai.start({ title: "Improved wording", acceptLabel, run: () => callAI({ mode: "improve", summary: data.summary }), apply })}>
            <Wand2 className="w-4 h-4" /> Improve
          </Button>
          <Button size="sm" variant="outline" disabled={ai.busy}
            onClick={() => ai.start({ title: "Career objective", acceptLabel, run: () => callAI({ mode: "objective", jobTitle: data.personal.jobTitle, experience: resumeFacts(data) }), apply })}>
            <Target className="w-4 h-4" /> AI Objective
          </Button>
          <Button size="sm" disabled={ai.busy} className="gradient-hero text-primary-foreground"
            onClick={() => ai.start({ title: "Professional summary", acceptLabel, run: () => callAI({ mode: "summary", jobTitle: data.personal.jobTitle, experience: resumeFacts(data) }), apply })}>
            <Sparkles className="w-4 h-4" /> AI Summary
          </Button>
        </div>
      </div>
      <Textarea
        aria-label="Summary"
        rows={8}
        value={data.summary}
        onChange={(e) => setData((d) => ({ ...d, summary: e.target.value }))}
        placeholder="Senior product designer with 8+ years..."
        className="resize-none"
      />
      <p className="text-xs text-muted-foreground">AI writes only from the details you have entered. To call this section "Career Objective", rename it under Style → Sections.</p>
      {ai.dialog}
    </div>
  );
}
