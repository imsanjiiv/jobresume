import { useState } from "react";
import { ResumeData } from "@/types/resume";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Wand2 } from "lucide-react";
import { callAI } from "@/lib/ai";
import { toast } from "sonner";

interface Props {
  data: ResumeData;
  setData: (updater: (d: ResumeData) => ResumeData) => void;
}

export function SummaryStep({ data, setData }: Props) {
  const [loading, setLoading] = useState<"gen" | "improve" | null>(null);

  const generate = async () => {
    setLoading("gen");
    try {
      const content = await callAI({
        mode: "summary",
        jobTitle: data.personal.jobTitle,
        experience: data.experience.map((e) => `${e.title} at ${e.company}`).join("; "),
      });
      setData((d) => ({ ...d, summary: content.trim() }));
      toast.success("Summary generated");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(null);
    }
  };

  const improve = async () => {
    if (!data.summary) {
      toast.error("Write a draft first");
      return;
    }
    setLoading("improve");
    try {
      const content = await callAI({ mode: "improve", summary: data.summary });
      setData((d) => ({ ...d, summary: content.trim() }));
      toast.success("Summary improved");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">3–4 sentences highlighting impact and expertise.</p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={improve} disabled={!!loading}>
            {loading === "improve" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            Improve
          </Button>
          <Button size="sm" onClick={generate} disabled={!!loading} className="gradient-hero text-primary-foreground">
            {loading === "gen" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            AI Generate
          </Button>
        </div>
      </div>
      <Textarea
        rows={8}
        value={data.summary}
        onChange={(e) => setData((d) => ({ ...d, summary: e.target.value }))}
        placeholder="Senior product designer with 8+ years..."
        className="resize-none"
      />
    </div>
  );
}
