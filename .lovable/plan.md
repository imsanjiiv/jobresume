## Goal
Rewrite the landing page copy so it accurately reflects what the app actually does, in a professional and trustworthy tone. Numbers and claims will match real features (17 templates, PDF/DOCX export — no Print, no login, browser-only storage, ATS score with configurable weights, AI polish, resume upload/parse).

## Copy corrections needed (facts vs current text)
- "10+ Premium Templates" → **17 professional templates** (real count).
- "PDF, DOCX & Print" → **PDF & DOCX export** (Print was removed).
- "Loads in under 2 seconds" → remove unverifiable claim; replace with "Autosaves to your browser as you type."
- "Join thousands…" → replace social-proof claim with a factual benefit statement.
- 5-star rating row on final CTA → remove (no real reviews).
- Hero subheading grammar fix ("instant your resume" → clean sentence).

## Changes to `src/pages/Landing.tsx`

### Nav
- Keep as-is (labels already accurate).

### Hero
- Eyebrow: "AI-assisted · No sign-up · Runs in your browser"
- H1: "Build an interview-ready resume in minutes."
- Sub: "Pick from 17 professional templates, refine your content with AI assistance, and check your ATS score in real time. No account, no watermark, no cost."
- Buttons: keep "Start Building Free" / "Upload Existing Resume" / "Browse Templates"
- Checklist row: "No sign-up required" · "No watermark" · "Free forever"

### Features grid (6 cards)
1. **AI writing assistance** — "Generate professional summaries, bullet points, and skill suggestions tailored to your role."
2. **17 professional templates** — "Modern, classic, minimal, creative and sidebar layouts. Switch anytime with live preview."
3. **Real-time ATS scoring** — "Score your resume, adjust category weights, and match keywords against target job descriptions."
4. **PDF & DOCX export** — "Pixel-perfect downloads in both formats. No watermark on any export."
5. **Private by design** — "No account required. Your resume data stays in your browser — nothing is uploaded."
6. **Import your existing resume** — "Upload a PDF or DOCX and we'll extract your details into any template automatically."

### Section headings & subheads
- Features: "Everything you need to land the interview" (keep) — sub: "Purpose-built tools for a faster, sharper resume."
- Templates: "Choose from 17 professional templates" — sub: "Modern, classic, minimal, creative and sidebar layouts. Colors and fonts are fully customizable."
- How it works: "Three steps to a job-ready resume" — cards:
  1. "Add your details" — "Move through a guided step-by-step wizard. Sample content is pre-filled so you can start editing right away."
  2. "Refine with AI" — "Generate summaries, achievement-focused bullet points, and role-specific skills."
  3. "Export and apply" — "Download a pixel-perfect PDF or DOCX. No watermark, ever."

### Final CTA
- Remove 5-star row.
- H2: "Start building your next resume today."
- Sub: "Free to use, no account required. Your data never leaves your browser."
- Button text: keep "Start Building Now".

### Footer
- Tagline under Job Resume: "Create ATS-friendly resumes in minutes with 17 modern templates and AI-powered writing tools."
- Bottom pill list: "17 templates" · "ATS score checker" · "PDF & DOCX export" · "Private & offline-friendly"

## Meta tags (`index.html`)
Out of scope per the answered question (Landing page only) — will not touch.

## Verification
- Build check.
- Visually confirm each rewritten string appears on the page and no layout breaks.
