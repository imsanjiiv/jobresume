
## Resume rendering
- One renderer for every template: `src/components/resume/ResumeDocument.tsx` builds blocks from `ResumeData` + `ResumeSettings`; a template is only a style entry in `templates.ts`. Why: per-template JSX used to drop sections and lose content on switch.
- Pagination is block-level: `ResumePaper.tsx` measures blocks and `src/lib/paginate.ts` packs them; never hide overflow to "fit" a page. Why: clipped content was the main defect.
- Preview, thumbnails and PDF all render `PageFrame`; PDF and Print use the off-screen `#resume-export` pages. Word is built separately as editable text in `src/lib/exportDocx.ts`, reading the same `templates.ts` entry and section order. Why: preview and PDF must match exactly; Word must stay editable.
- All stored or imported resume data goes through `normalizeResume` / `normalizeSettings` (`src/lib/resumeData.ts`); keep the localStorage keys unchanged. Why: older saved resumes must keep loading.
- AI output is never written into the resume directly; it goes through `useAIReview`. Why: the user must accept, edit or reject every suggestion.
- A block taller than a page is split between its lines (`splitPoints` in `paginate.ts`; `PageFrame` shows each piece through a `[data-frag]` window), and the PDF text layer skips lines outside the window. Why: one very long paragraph used to be cut off at the page bottom.
- `.resume-root` keeps its own box-sizing, min-width and `--border`; app-wide CSS must not rely on global `*` layout rules or `overflow-x: hidden`. Why: app styling changes must never move anything on the exported page.

## App screens
- One template gallery, `src/components/resume/TemplateGallery.tsx`, driven by `TEMPLATES` and `ResumeThumb`; home, builder, design panel (`compact`) and upload all use it. Why: three separate lists had drifted apart.
- Public pages (home, ATS score) render inside `src/components/site/PublicLayout.tsx` (header, footer, hash scrolling); the builder is a full-height app shell outside it. Why: one navigation and footer everywhere.
- Builder layout: one pane set chosen by `useMediaQuery` (desktop = section list + resizable editor/preview; below 1024px = one pane with bottom navigation). Render a single editor form at a time; the page count comes from the off-screen export copy. Why: duplicate hidden layouts doubled field ids and pagination work.
- Completeness (`src/lib/resumeCompletion.ts`), step position and the ATS estimate (`resumeScore.ts`) are three separate figures; none may require work experience. Why: reaching the last step is not a finished resume, and freshers must not be pushed to invent jobs.
- Replacing a resume the person wrote always needs their confirmation; use `loadOwnDraft()` (`src/lib/draft.ts`) to tell a real draft from the sample or a blank one. Why: silent replacement loses work.
- Colour tokens: `primary` is the sky brand colour for accents; buttons and small blue text use `primary-strong`; `success` / `warning` / `destructive` are green / amber / red. Why: white text on the brand sky fails contrast.

## AI helper
- `ai-resume` calls Google Gemini directly with the owner's key (OpenAI-compatible endpoint), walking a short model list on 404/503/timeout, and falls back to the Lovable AI Gateway; the `x-ai-route` response header says which answered. Why: the owner wants visitor AI use off Lovable credits without AI help ever going down.
- Title-based suggestions (summary, objective, bullets, skills) go through `suggest()` in `src/lib/ai.ts`, which answers from `src/lib/suggestionBank.ts` and calls `ai-resume` only when the bank has no role for the title; bank text never states years, numbers or employers. Why: the owner wants as few AI calls as possible.
