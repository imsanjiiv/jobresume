import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CREATOR } from "@/lib/creator";
import { loadOwnDraft } from "@/lib/draft";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Templates", to: "/#templates" },
  { label: "Features", to: "/#features" },
  { label: "ATS Score", to: "/ats-score" },
  { label: "How it works", to: "/#how" },
  { label: "FAQ", to: "/#faq" },
  { label: "About", to: "/#creator" },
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
            <Button asChild className="shadow-glow">
              <Link to="/builder">
                <span className="sm:hidden">{hasDraft ? "Continue" : "Build"}</span>
                <span className="hidden sm:inline">{cta}</span>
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

      <footer className="border-t bg-muted/50">
        <div className="container grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
              <img src="/app-icon.png" alt="" className="h-8 w-8" />
              Job Resume
            </Link>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              A free resume builder with 17 templates, AI writing help and an ATS score check. No account needed.
            </p>
          </div>
          <nav aria-label="Product">
            <h2 className="text-sm font-semibold">Product</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/builder" className="hover:text-foreground">Resume builder</Link></li>
              <li><Link to="/#templates" className="hover:text-foreground">17 templates</Link></li>
              <li><Link to="/ats-score" className="hover:text-foreground">ATS score checker</Link></li>
              <li><Link to="/#features" className="hover:text-foreground">PDF and Word export</Link></li>
            </ul>
          </nav>
          <nav aria-label="More">
            <h2 className="text-sm font-semibold">More</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/#how" className="hover:text-foreground">How it works</Link></li>
              <li><Link to="/#faq" className="hover:text-foreground">FAQs</Link></li>
              <li><Link to="/#privacy" className="hover:text-foreground">Privacy</Link></li>
              <li><Link to="/#creator" className="hover:text-foreground">About the creator</Link></li>
              <li><a href={CREATOR.portfolio} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">Creator's portfolio</a></li>
            </ul>
          </nav>
        </div>
        <div className="border-t">
          <div className="container flex flex-col items-center justify-between gap-2 py-4 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
            <p>
              © {new Date().getFullYear()} Job Resume. Built by{" "}
              <a href={CREATOR.portfolio} target="_blank" rel="noopener noreferrer" className="font-bold text-foreground hover:text-primary-strong">{CREATOR.name}</a>.
            </p>
            <p>Your resume is saved in this browser, not in an account. <Link to="/#privacy" className="underline underline-offset-2 hover:text-foreground">Privacy</Link></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
