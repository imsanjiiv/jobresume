# About Me Page

Add a new static `/about` route featuring Sanjeev Kumar as an introduction page, using the existing sky-blue design system, shadcn cards/buttons, Framer Motion animations, and the existing `SEO` component.

## Files

**New: `src/pages/About.tsx`**
Single page component with these sections (all content hardcoded per spec):

1. **Hero** — "Hi, I'm Sanjeev Kumar", role tagline, short intro paragraph, two buttons:
   - `View Resume` → navigates to `/builder`
   - `Contact Me` → `mailto:` link (uses existing contact from resume store if available, else generic anchor to Contact CTA section)
2. **Quick Information** — grid of shadcn `Card`s: Name, Profession, Experience (2+ Years), Location (India), Specialization (badges: Windows Server, Networking, Cloud, System Administration). Each with a Lucide icon (User, Briefcase, Clock, MapPin, Sparkles).
3. **Core Skills** — animated `Badge` grid with all 16 skills; stagger fade-in via Framer Motion.
4. **What I Do** — 4-card grid (System Administration, Networking, Cloud Technologies, IT Support) with icons (ServerCog, Network, Cloud, Headphones) and hover elevate.
5. **My Approach** — single centered card with philosophy text and icon (Lightbulb).
6. **Know More** — highlighted gradient-bordered card with `Know More →` button opening `https://isanjiiv.github.io/` in a new tab (`target="_blank" rel="noopener noreferrer"`).
7. **Let's Connect** — CTA section with `Contact Me` (mailto) and `Download Resume` (links to `/builder`).

Uses:
- `motion` from `framer-motion` for fade+slide entrance and stagger. Framer Motion is already available (used elsewhere); if not present, install `framer-motion`.
- Existing Tailwind semantic tokens (`bg-background`, `text-foreground`, `bg-primary`, `text-primary`, `border-border`, `bg-card`) — no hardcoded colors.
- Existing hover utility patterns (`hover-scale`, subtle `hover:-translate-y-1 transition`) consistent with Landing.
- Lucide icons throughout.
- Breadcrumb using shadcn `Breadcrumb` component: Home / About.
- `<SEO>` component with title "About — Sanjeev Kumar | Job Resume" and matching description.

**Edit: `src/App.tsx`**
- Register `/about` route pointing to lazy-loaded `About` page (match existing lazy pattern used for other routes).

**Edit: `src/pages/Landing.tsx`**
- Add "About" link to desktop nav and the mobile Sheet menu, linking to `/about`.

**Edit: `public/sitemap.xml`**
- Add `<url>` entry for `https://jobresume.lovable.app/about`.

## Design details

- Section spacing: `py-16 md:py-24`, container `max-w-5xl mx-auto px-4`.
- Cards: `rounded-2xl border bg-card shadow-sm hover:shadow-md hover:-translate-y-1 transition-all`.
- Skill badges: `Badge` variant secondary, wrap in flex-wrap with gap; each animated with `motion.div` stagger (delay by index * 0.03s).
- Know More card: `border-primary/40 bg-primary/5` with primary CTA button.
- Fully responsive: 1 col mobile → 2 col tablet → 3–4 col desktop where appropriate.
- Respects existing dark mode tokens.

## Out of scope

- No PDF export, no profile photo upload, no live portfolio fetch, no changes to resume data model.
