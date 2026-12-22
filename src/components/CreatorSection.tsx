import { ArrowUpRight, Github, Globe, Instagram, Linkedin, Mail, Twitter, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CREATOR } from "@/lib/creator";

const ICONS = { linkedin: Linkedin, github: Github, instagram: Instagram, youtube: Youtube, x: Twitter } as const;

/** "Meet the creator": photo, short bio, social links and other projects. */
export function CreatorSection({ className = "" }: { className?: string }) {
  return (
    <section id="creator" aria-labelledby="creator-heading" className={className}>
      <div className="rounded-2xl border bg-card p-6 sm:p-8 md:p-10 shadow-sm">
        <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-start">
          <div className="flex flex-col items-center gap-4 text-center">
            <img
              src={CREATOR.photo}
              alt={`Portrait of ${CREATOR.name}`}
              width={176}
              height={176}
              loading="lazy"
              className="w-36 h-36 sm:w-44 sm:h-44 rounded-full object-cover ring-4 ring-primary/30 ring-offset-4 ring-offset-background"
            />
            <ul className="flex flex-wrap justify-center gap-2" aria-label="Social links">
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
                      className="tap-44 inline-flex items-center justify-center w-11 h-11 rounded-full border text-muted-foreground hover:text-primary hover:border-primary transition-smooth"
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="min-w-0 text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Meet the creator</p>
            <h2 id="creator-heading" className="font-display text-2xl sm:text-3xl font-bold mt-1">{CREATOR.name}</h2>
            <p className="text-sm text-muted-foreground mt-1">{CREATOR.role}</p>
            <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto md:mx-0">{CREATOR.bio}</p>
            <div className="mt-5 flex flex-wrap justify-center md:justify-start gap-3">
              <Button asChild className="gradient-hero text-primary-foreground">
                <a href={CREATOR.portfolio} target="_blank" rel="noopener noreferrer"><Globe className="w-4 h-4" /> View my portfolio</a>
              </Button>
              <Button asChild variant="outline">
                <a href={`mailto:${CREATOR.email}`}><Mail className="w-4 h-4" /> Email me</a>
              </Button>
            </div>

            <h3 className="mt-8 text-sm font-semibold">My other projects</h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 text-left">
              {CREATOR.projects.map((p) => (
                <li key={p.name}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full items-start justify-between gap-3 rounded-xl border bg-background p-4 hover:border-primary transition-smooth"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium text-sm">{p.name}</span>
                      <span className="block text-xs text-muted-foreground mt-0.5">{p.about}</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
