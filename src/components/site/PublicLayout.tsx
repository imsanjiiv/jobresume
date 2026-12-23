import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, Globe, Menu } from "lucide-react";
import { FaEnvelope, FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CREATOR } from "@/lib/creator";
import { loadOwnDraft } from "@/lib/draft";
import { cn } from "@/lib/utils";

const ICONS = { linkedin: FaLinkedinIn, github: FaGithub, instagram: FaInstagram, youtube: FaYoutube, x: FaXTwitter } as const;

const iconLink =
  "relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-foreground/20 bg-foreground text-background transition-colors before:absolute before:-inset-1 before:content-[''] hover:border-primary-strong hover:text-primary-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const NAV = [
  { label: "Templates", to: "/#templates" },
  { label: "Features", to: "/#features" },
  { label: "ATS Score", to: "/ats-score" },
  { label: "How it works", to: "/#how" },
  { label: "About", to: "/#creator" },
  { label: "FAQ", to: "/#faq" },
];

const FOOTER_LINKS = [
  { label: "Resume builder", to: "/builder" },
  { label: "Templates", to: "/#templates" },
  { label: "ATS score", to: "/ats-score" },
  { label: "How it works", to: "/#how" },
  { label: "About", to: "/#creator" },
  { label: "FAQ", to: "/#faq" },
];

/** Header, page and footer shared by the public pages (home, ATS score). */
export default function PublicLayout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const afterMenu = useRef(false);
  // Re-checked on every navigation, so the button says "Continue" as soon as a resume exists.
  const hasDraft = useMemo(() => !!loadOwnDraft(), [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  // A link to a section (/#templates) scrolls there; any other navigation starts at the top.
  // After the phone menu closes the page is still scroll-locked for a moment, so wait for it.
  useEffect(() => {
    const delay = afterMenu.current ? 350 : 0;
    afterMenu.current = false;
    if (!location.hash) {
      // Twice: a smooth scroll still running from the previous page would otherwise carry on.
      const toTop = () => window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      toTop();
      const frame = requestAnimationFrame(toTop);
      return () => cancelAnimationFrame(frame);
    }
    let tries = 0;
    let timer = window.setTimeout(function go() {
      const el = document.querySelector(location.hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (tries++ < 20) timer = window.setTimeout(go, 50);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [location.key, location.hash, location.pathname]);

  const current = (to: string) => (to === location.pathname ? ("page" as const) : undefined);
  const cta = hasDraft ? "Continue Resume" : "Build Resume";
  const closeMenu = () => {
    afterMenu.current = true;
    setMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:shadow-md">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between gap-2">
          <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-lg font-bold">
            <img src="/app-icon.png" alt="" className="h-8 w-8" />
            Job Resume
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                aria-current={current(n.to)}
                className={cn("transition-colors hover:text-foreground", current(n.to) ? "font-semibold text-foreground" : "text-muted-foreground")}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <Button asChild className="hidden shadow-glow sm:inline-flex">
              <Link to="/builder">
                {cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button size="icon" variant="ghost" className="h-11 w-11 lg:hidden" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">Links to the sections and pages of Job Resume.</SheetDescription>
                <nav aria-label="Main" className="flex flex-col gap-1 pt-8 text-base">
                  {NAV.map((n) => (
                    <Link key={n.to} to={n.to} onClick={closeMenu} aria-current={current(n.to)} className="rounded-lg px-3 py-3 hover:bg-accent">
                      {n.label}
                    </Link>
                  ))}
                  <Button asChild className="mt-3 h-11">
                    <Link to="/builder" onClick={closeMenu}>{cta}</Link>
                  </Button>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="dark border-t border-border bg-background text-foreground">
        <div className="container py-6 sm:py-8">
          <div className="flex flex-col items-center gap-5 text-center lg:flex-row lg:justify-between lg:text-left">
            <div>
              <Link to="/" className="inline-flex items-center gap-2 font-display text-base font-bold">
                <img src="/app-icon.png" alt="" className="h-7 w-7" />
                Job Resume
              </Link>
              <p className="mt-1.5 font-display text-sm font-bold text-primary-strong" data-testid="footer-tagline">
                Your Career. Your Resume. Your Future.
              </p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Free resume builder with templates, AI writing help and an ATS score check.
              </p>
        <ul className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start" aria-label="Portfolio and social links">
          {CREATOR.socials.map((s) => {
            const Icon = ICONS[s.id];
            return (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`} title={s.label} className={iconLink}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            );
          })}
          <li>
            <a href={`mailto:${CREATOR.email}`} aria-label="Email Sanjeev Kumar" title="Email" className={iconLink}>
              <FaEnvelope className="h-4 w-4" aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href={CREATOR.portfolio} target="_blank" rel="noopener noreferrer" aria-label="Portfolio (opens in a new tab)" title="Portfolio" className={iconLink}>
              <Globe className="h-4 w-4" aria-hidden="true" />
            </a>
          </li>
        </ul>
            </div>
            <nav aria-label="Footer">
              <ul className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0 text-sm text-muted-foreground">
                {FOOTER_LINKS.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="inline-flex min-h-[44px] items-center rounded-md px-3 transition-colors hover:text-primary-strong"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="mt-5 flex flex-col items-center justify-between gap-1.5 border-t pt-4 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
            <p>
              © {new Date().getFullYear()} Job Resume. Built by{" "}
              <a href={CREATOR.portfolio} target="_blank" rel="noopener noreferrer" className="font-bold text-foreground transition-colors hover:text-primary-strong">{CREATOR.name}</a>.
            </p>
            <p>Your resume is saved in this browser, not in an account.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
