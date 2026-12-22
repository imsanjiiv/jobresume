import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, FileDown, Sparkles, type LucideIcon } from "lucide-react";
import { ResumeThumb } from "@/components/resume/ResumePaper";
import { DEFAULT_RESUME, DEFAULT_SETTINGS, TEMPLATES, type TemplateId } from "@/types/resume";

/** [front, back] template pairs shown in turn; the first pair is what loads. */
const PAIRS: [TemplateId, TemplateId][] = [
  ["modern", "twoColumn"],
  ["professional", "sidebar"],
  ["creative", "minimal"],
];
const ROTATE_MS = 6000;

const nameOf = (id: TemplateId) => TEMPLATES.find((t) => t.id === id)?.name ?? id;

function FloatCard({ icon: Icon, label, tone, className, delay, still }: {
  icon: LucideIcon; label: string; tone: string; className: string; delay: number; still: boolean;
}) {
  return (
    <motion.div
      className={`absolute z-20 flex items-center gap-2 rounded-xl border bg-card/95 px-2.5 py-2 shadow-lg backdrop-blur sm:gap-2.5 sm:px-3 sm:py-2.5 ${className}`}
      animate={still ? undefined : { y: [0, -6, 0] }}
      transition={still ? undefined : { duration: 5, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8 ${tone}`}>
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <span className="whitespace-nowrap text-[11px] font-semibold leading-tight text-foreground sm:text-xs">{label}</span>
    </motion.div>
  );
}

/** Two real template previews, layered, with three feature labels around them. */
export function HeroShowcase() {
  const still = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (still) return;
    const id = window.setInterval(() => {
      // Don't swap templates in a background tab.
      if (!document.hidden) setIndex((i) => (i + 1) % PAIRS.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [still]);

  const [front, back] = PAIRS[index];
  const frontSettings = useMemo(() => ({ ...DEFAULT_SETTINGS, template: front }), [front]);
  const backSettings = useMemo(() => ({ ...DEFAULT_SETTINGS, template: back }), [back]);

  return (
    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[460px]" data-testid="hero-showcase">
      <p className="sr-only">
        Sample resumes in the {nameOf(front)} and {nameOf(back)} templates.
      </p>
      <div className="relative aspect-[10/11]">
        <div className="absolute inset-[8%] rounded-full bg-primary/15 blur-3xl" aria-hidden />

        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute right-[7%] top-[2%] w-[62%]"
              animate={still ? undefined : { y: [0, -8, 0] }}
              transition={still ? undefined : { duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            >
              <div className="rotate-[6deg] overflow-hidden rounded-lg border bg-white shadow-md" data-template={back}>
                <ResumeThumb data={DEFAULT_RESUME} settings={backSettings} />
              </div>
            </motion.div>
            <motion.div
              className="absolute left-[9%] top-[8%] w-[68%]"
              animate={still ? undefined : { y: [0, -10, 0] }}
              transition={still ? undefined : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="-rotate-[3deg] overflow-hidden rounded-lg border bg-white shadow-lg ring-1 ring-foreground/5" data-template={front}>
                <ResumeThumb data={DEFAULT_RESUME} settings={frontSettings} />
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <FloatCard icon={CheckCircle2} label="ATS-Friendly Templates" tone="bg-success/15 text-success" className="right-0 top-[4%]" delay={0.3} still={still} />
        <FloatCard icon={Sparkles} label="AI Writing Assistance" tone="bg-primary/15 text-primary-strong" className="-left-[5%] top-[60%]" delay={1.1} still={still} />
        <FloatCard icon={FileDown} label="PDF & DOCX Export" tone="bg-primary/15 text-primary-strong" className="bottom-[3%] right-0" delay={1.9} still={still} />
      </div>
    </div>
  );
}
