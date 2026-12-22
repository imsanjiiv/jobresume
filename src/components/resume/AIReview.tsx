import { useCallback, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, RefreshCw, Check } from "lucide-react";

interface Job {
  title: string;
  hint?: string;
  /** Label of the confirm button, e.g. "Replace my summary". */
  acceptLabel?: string;
  run: () => Promise<string>;
  apply: (text: string) => void;
}

/**
 * AI suggestions never change the resume on their own: they open here first,
 * where the user can edit, accept, regenerate or discard them.
 */
export function useAIReview() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [job, setJob] = useState<Job | null>(null);
  const ticket = useRef(0);

  const execute = useCallback(async (j: Job) => {
    const id = ++ticket.current;
    setLoading(true);
    setError("");
    try {
      const result = await j.run();
      if (ticket.current !== id) return; // dialog closed or a newer request started
      setText(result);
    } catch (e) {
      if (ticket.current !== id) return;
      setError((e as Error).message || "AI help is unavailable right now.");
    } finally {
      if (ticket.current === id) setLoading(false);
    }
  }, []);

  const start = useCallback((j: Job) => {
    if (loading) return; // ignore repeated clicks
    setJob(j);
    setText("");
    setOpen(true);
    void execute(j);
  }, [execute, loading]);

  const close = () => {
    ticket.current++; // a late answer is ignored
    setLoading(false);
    setOpen(false);
  };

  const dialog = (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-xl w-[calc(100vw-1rem)]">
        <DialogHeader>
          <DialogTitle>{job?.title || "AI suggestion"}</DialogTitle>
          <DialogDescription>
            {job?.hint || "Review the suggestion and edit it if needed. Nothing changes in your resume until you accept it."}
          </DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="py-10 text-center text-sm text-muted-foreground" role="status">
            <Loader2 className="w-6 h-6 mx-auto animate-spin text-primary-strong mb-2" />
            Writing a suggestion…
          </div>
        ) : error ? (
          <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive" role="alert">{error}</p>
        ) : (
          <Textarea aria-label="AI suggestion" rows={9} value={text} onChange={(e) => setText(e.target.value)} />
        )}
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={close}>{loading ? "Cancel" : "Discard"}</Button>
          <Button variant="outline" disabled={loading || !job} onClick={() => job && execute(job)}>
            <RefreshCw className="w-4 h-4" /> Try again
          </Button>
          <Button
            disabled={loading || !!error || !text.trim()}
            onClick={() => { job?.apply(text.trim()); close(); }}
            className="gradient-hero text-primary-foreground"
          >
            <Check className="w-4 h-4" /> {job?.acceptLabel || "Use this"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return { start, dialog, busy: loading };
}
