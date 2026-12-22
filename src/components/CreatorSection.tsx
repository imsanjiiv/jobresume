import { Github, Globe, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { CREATOR } from "@/lib/creator";
import { cn } from "@/lib/utils";

const ICONS = { linkedin: Linkedin, github: Github, instagram: Instagram, youtube: Youtube, x: Twitter } as const;

const iconLink =
  "inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-primary-strong";

/** Compact "Built by" attribution for the home page: who made the app, where to find them, and their other projects. */
export function CreatorSection({ className = "" }: { className?: string }) {
  return (
    <section
      id="creator"
      aria-labelledby="creator-heading"
      className={cn("rounded-2xl border bg-muted/40 px-4 py-4 sm:px-6 sm:py-5", className)}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <img
            src={CREATOR.photo}
            alt={`Portrait of ${CREATOR.name}`}
            width={72}
            height={72}
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.src.endsWith(CREATOR.photoFallback)) img.src = CREATOR.photoFallback;
            }}
            className="h-[72px] w-[72px] shrink-0 rounded-full border object-cover"
          />
          <div className="min-w-0">
            <h2 id="creator-heading" className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Built by</h2>
            <p className="font-display text-base font-semibold text-foreground sm:text-lg">{CREATOR.name}</p>
            <p className="text-sm text-muted-foreground">{CREATOR.role}</p>
          </div>
        </div>

        <ul className="-mx-2.5 flex flex-wrap sm:mx-0 sm:shrink-0" aria-label="Portfolio and social links">
          <li>
            <a href={CREATOR.portfolio} target="_blank" rel="noopener noreferrer" aria-label="Portfolio (opens in a new tab)" title="Portfolio" className={iconLink}>
              <Globe className="h-5 w-5" aria-hidden="true" />
            </a>
          </li>
          {CREATOR.socials.map((s) => {
            const Icon = ICONS[s.id];
            return (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`} title={s.label} className={iconLink}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{CREATOR.bio}</p>

      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-0 border-t pt-3 sm:gap-x-2 text-sm text-muted-foreground">
        <span className="w-full font-medium text-foreground sm:w-auto">Other projects:</span>
        {CREATOR.projects.map((p, i) => (
          <span key={p.name} className="inline-flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="hidden sm:inline">·</span>}
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.name} (opens in a new tab)`}
              className="inline-flex min-h-[44px] items-center font-medium text-primary-strong underline-offset-4 hover:underline sm:min-h-0"
            >
              {p.name}
            </a>
          </span>
        ))}
      </p>
    </section>
  );
}
