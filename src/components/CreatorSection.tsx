import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Github, Globe, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CREATOR } from "@/lib/creator";
import { cn } from "@/lib/utils";

const ICONS = { linkedin: Linkedin, github: Github, instagram: Instagram, youtube: Youtube, x: Twitter } as const;

/** The creator's social profiles as round icon links. */
export function CreatorSocials({ className = "" }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Social links">
      {CREATOR.socials.map((s) => {
        const Icon = ICONS[s.id];
        return (
          <li key={s.id}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              title={s.label}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:border-primary-strong hover:text-primary-strong"
            >
              <Icon className="h-5 w-5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** The creator's other projects as link cards. */
export function CreatorProjects({ className = "" }: { className?: string }) {
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {CREATOR.projects.map((p) => (
        <li key={p.name}>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="panel group flex h-full items-start justify-between gap-3 p-4 transition-colors hover:border-primary-strong"
          >
            <span className="min-w-0">
              <span className="block text-sm font-medium">{p.name}</span>
              <span className="field-hint mt-0.5 block">{p.about}</span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary-strong" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** "Meet the creator" for the home page: compact, with the full story one tap away on the About page. */
export function CreatorSection({ className = "" }: { className?: string }) {
  return (
    <section id="creator" aria-labelledby="creator-heading" className={className}>
      <div className="panel p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <img
            src={CREATOR.photo}
            alt={`Portrait of ${CREATOR.name}`}
            width={96}
            height={96}
            loading="lazy"
            className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-primary/40 ring-offset-2 ring-offset-background sm:h-24 sm:w-24"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-strong">Meet the creator</p>
            <h2 id="creator-heading" className="mt-1 font-display text-xl font-bold sm:text-2xl">{CREATOR.name}</h2>
            <p className="text-sm text-muted-foreground">{CREATOR.role}</p>
            <p className="mt-3 max-w-3xl text-sm text-muted-foreground">{CREATOR.bio}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button asChild size="sm">
                <Link to="/about">About the creator <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href={CREATOR.portfolio} target="_blank" rel="noopener noreferrer"><Globe className="h-4 w-4" /> Portfolio</a>
              </Button>
              <CreatorSocials className="sm:ml-2" />
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Other projects: </span>
              {CREATOR.projects.map((p, i) => (
                <span key={p.name}>
                  {i > 0 && " · "}
                  <a href={p.url} target="_blank" rel="noopener noreferrer" title={p.about} className="font-medium text-primary-strong underline-offset-4 hover:underline">
                    {p.name}
                  </a>
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
