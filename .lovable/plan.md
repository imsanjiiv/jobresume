## Goal

Keep desktop/tablet layouts intact while making mobile screens significantly friendlier: bigger tap targets, no accidental zoom on inputs, tighter vertical rhythm, cleaner nav, and no horizontal overflow.

## Changes

### 1. Global mobile polish — `src/index.css`
- Add `input, select, textarea { font-size: 16px; }` for `@media (max-width: 640px)` so iOS Safari doesn't zoom on focus.
- Add `.safe-bottom { padding-bottom: max(env(safe-area-inset-bottom), 0.75rem); }` and `.safe-top` for notched devices.
- Add utility `.tap-44 { min-height: 44px; min-width: 44px; }` for icon buttons.
- Widen the `.container` gutter override to `padding-inline: 1rem` on mobile (avoids the 0-gutter feel from shadcn default).

### 2. Landing page — `src/pages/Landing.tsx`
- Header: add a mobile hamburger (Sheet) that lists Features / Templates / ATS Score / How it works / Build Resume. Keep desktop nav as-is. Trim right-side CTA on `< sm` to icon-only Gauge link.
- Hero: reduce `py-20 md:py-28` → `py-12 sm:py-16 md:py-24`; heading `text-3xl` → `text-4xl` on `sm`; stack CTA buttons full-width on mobile (`w-full sm:w-auto`); collapse the three checkmark lines into a wrapped row (`flex-wrap`, smaller gap).
- Hide the floating hero preview on `< sm` (it eats a whole viewport). Show a compact "Preview a template ↓" chip instead.
- Templates grid: keep 2 columns on mobile but shrink card padding + label to fit; add `snap-x` horizontal scroll fallback isn't needed — just ensure `min-w-0`.
- "Final CTA" card: reduce `p-10 md:p-16` → `p-6 sm:p-10 md:p-16` and heading sizes accordingly.
- Footer: already stacks; only ensure logos don't exceed viewport (`max-w-full`).

### 3. Builder — `src/pages/Builder.tsx`
- Top bar: keep. Ensure export button label collapses to icon on `< sm` (`hidden sm:inline` on "Export").
- Step selector: switch from `grid-cols-6` icons to a horizontally scrollable pill row on mobile (`flex overflow-x-auto snap-x`, each pill `min-w-[72px]`), showing icon + label always. Desktop keeps the 6-column grid.
- Remove the redundant **inline** mobile preview block. On mobile users open preview via the Sheet (Eye button). This reclaims a full screen of scroll.
- Add a **sticky bottom action bar** on mobile only: Back / Next (or Download on last step) with `.safe-bottom` and `.tap-44`. The existing in-flow Back/Next buttons stay hidden on mobile (`hidden sm:flex`), remain on desktop.
- Move Customize/Score Tabs into a bottom Sheet triggered by a floating "Style · Score" chip so the form column stays focused on mobile. Desktop right-column layout is unchanged.
- Sheet preview: add `p-3` on mobile, header showing template name + a "Download" button inside.

### 4. ATS Score — `src/pages/ATSScore.tsx`
- Reduce top padding on mobile (`py-6 sm:py-10 md:py-14`).
- Drop the two-column `md:grid-cols-[1fr_320px]` — already `md:`, so mobile is fine; make the WeightsEditor a collapsible `<details>` on mobile so the score is the first thing visible after upload.
- Enlarge upload dropzone tap area only slightly; keep click behaviour.

### 5. Steps forms (Personal / Experience / Education / Projects / Skills / Certifications)
- Confirm every grid is `grid-cols-1 md:grid-cols-2` (Personal, Experience already are). Fix any leftover `grid-cols-2` on mobile inside Experience date row → keep as 2-col (they're short YYYY-MM inputs, still fits on 320px).
- Add `.tap-44` (or `size="sm"` → default) on icon-only Move up/down/Delete buttons in Experience/Projects/Certifications so they meet 44px.
- Ensure all `Textarea` uses `min-h-[120px]` on mobile so users can type meaningfully without expanding.

### 6. Upload dialog — `src/components/UploadResumeDialog.tsx`
- Dialog: on mobile use `max-w-[calc(100vw-1rem)] max-h-[92vh]`, reduce internal padding.
- Template grid: keep 2 cols on mobile; scaled preview at `scale-[0.24]` is fine.

## Out of scope

- No changes to resume templates themselves, PDF/DOCX capture size (must stay 794×1123), pagination logic, AI/parser, or data model.
- No new dependencies.
- No dark-mode revamp.

## Verification

- Load `/`, `/builder`, `/ats-score` at 375×667 viewport via Playwright, screenshot each, confirm: no horizontal scroll, no cut controls, sticky bottom bar visible in Builder, hamburger opens Landing nav.
- Also screenshot at 768 (tablet) and 1280 (desktop) to confirm no regression.
