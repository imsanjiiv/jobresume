import { MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Github, Globe, Instagram, Linkedin, MapPin, Twitter, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CREATOR } from "@/lib/creator";
import { cn } from "@/lib/utils";

const ICONS = { linkedin: Linkedin, github: Github, instagram: Instagram, youtube: Youtube, x: Twitter } as const;

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
} as const;
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } } as const;
const inView = { once: true, amount: 0.15 } as const;

/** The creator's social profiles as a row of round icon links with tooltips. */
export function CreatorSocials({ className = "" }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Social links">
      {CREATOR.socials.map((s) => {
        const Icon = ICONS[s.id];
        return (
          <li key={s.id}>
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} (opens in a new tab)`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-strong hover:text-primary-strong hover:shadow-md motion-reduce:transform-none"
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              </TooltipTrigger>
              <TooltipContent>{s.label}</TooltipContent>
            </Tooltip>
          </li>
        );
      })}
    </ul>
  );
}

/** "Meet the creator" for the home page: profile, skills, portfolio, socials and other projects. */
export function CreatorSection({ className = "" }: { className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        id="creator"
        aria-labelledby="creator-heading"
        className={cn(
          "relative isolate overflow-hidden rounded-3xl border bg-gradient-to-br from-secondary via-background to-background p-5 shadow-sm sm:p-8 lg:p-10",
          className,
        )}
      >
        {/* Profile */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={inView}
          className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12"
        >
          <div className="min-w-0">
            <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-primary-strong">
              Meet the creator
            </motion.p>
            <motion.h2 variants={fadeUp} id="creator-heading" className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Hi, I'm <span className="text-primary-strong">{CREATOR.name}</span>.
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-2 font-medium text-foreground">{CREATOR.role}</motion.p>
            <motion.p variants={fadeUp} className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-primary-strong" aria-hidden="true" /> {CREATOR.location}
            </motion.p>

            <motion.div variants={fadeUp} className="mt-4 max-w-2xl space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {CREATOR.bio.map((p) => <p key={p}>{p}</p>)}
            </motion.div>

            <motion.ul variants={fadeUp} aria-label="Technical skills" className="mt-5 flex flex-wrap gap-2">
              {CREATOR.skills.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-primary/30 bg-secondary px-3 py-1 text-xs font-medium text-accent-foreground"
                >
                  {s}
                </li>
              ))}
            </motion.ul>

            <motion.div variants={fadeUp} className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="shadow-glow">
                <a href={CREATOR.portfolio} target="_blank" rel="noopener noreferrer">
                  <Globe className="h-4 w-4" aria-hidden="true" /> Visit My Portfolio <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              <CreatorSocials />
            </motion.div>
          </div>

          <motion.div variants={fadeUp} className="relative mx-auto w-56 sm:w-64 lg:order-last lg:w-80">
            <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary/25 blur-2xl" />
            <img
              src={CREATOR.photo}
              alt={`Portrait of ${CREATOR.name}`}
              width={640}
              height={640}
              loading="lazy"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.src.endsWith(CREATOR.photoFallback)) img.src = CREATOR.photoFallback;
              }}
              className="aspect-square w-full rounded-3xl border-4 border-background object-cover shadow-elegant"
            />
          </motion.div>
        </motion.div>

        {/* Other projects */}
        <div className="mt-8 border-t pt-6 sm:mt-10 sm:pt-8">
          <h3 className="font-display text-lg font-bold sm:text-xl">Other projects</h3>
          <motion.ul
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={inView}
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {CREATOR.projects.map((p) => (
              <motion.li key={p.name} variants={fadeUp}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${p.name}: ${p.about} Explore project (opens in a new tab)`}
                  className="group flex h-full flex-col rounded-2xl border bg-card p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md motion-reduce:transform-none"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-secondary">
                      <img
                        src={p.logo}
                        alt=""
                        width={28}
                        height={28}
                        loading="lazy"
                        className="h-7 w-7 object-contain"
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                      />
                    </span>
                    <span className="font-display text-base font-semibold text-foreground">{p.name}</span>
                  </span>
                  <span className="mt-3 flex-1 text-sm text-muted-foreground">{p.about}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-strong">
                    Explore Project
                    <ExternalLink className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
                  </span>
                </a>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </section>
    </MotionConfig>
  );
}
