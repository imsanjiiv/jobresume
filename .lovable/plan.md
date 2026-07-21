## Goal
Make DOCX export visually reflect the selected template while keeping text fully editable in Word. Build 4 DOCX style variants and route each of the 17 templates to the closest one.

## Template → DOCX style mapping
- **Modern** (accent color headings, clean single column): modern, gradient, bold, infographic, monogram
- **Classic** (serif, centered name, ruled headings): classic, professional, executive, academic, elegant
- **Sidebar** (two-column table: left contact/skills, right experience/education): sidebar, timeline, creative
- **Minimal** (no color, thin rules, tight spacing): minimal, compact, technical, simple

## Changes

### `src/lib/exportDocx.ts` (rewrite)
- Export `exportResumeAsDocx(data, templateId)` — accept the current template id.
- Add `resolveDocxStyle(templateId): "modern" | "classic" | "sidebar" | "minimal"` using the mapping above (default `modern`).
- Split rendering into 4 builders, each returning `Document`:
  - `buildModernDocx` — sky-blue (#0EA5E9) uppercase headings with bottom border, left-aligned name (28pt bold), single column. Calibri.
  - `buildClassicDocx` — centered name (Georgia/serif 30pt), small-caps headings with full-width top+bottom rule, justified body. Cambria.
  - `buildSidebarDocx` — one full-width `Table` (no visible borders) with 35/65 column split. Left cell: name, contact stack, Skills, Languages, Personal Details. Right cell: Summary, Experience, Projects, Education, Certifications. Accent color fill on left cell (light sky tint `E0F2FE`). Calibri.
  - `buildMinimalDocx` — no color, name 24pt bold, headings 12pt bold uppercase with letter-spacing, thin gray rule under headings, tighter spacing. Inter/Calibri.
- Share existing helpers (`fmtDate`, bullet/date formatting). Each builder consumes the same normalized section list so Personal Details, Summary, Experience, Projects, Education, Skills (technical/soft), Certifications are all included.
- Keep page margins ~0.5–0.75", A4/Letter default, `Packer.toBlob`.

### `src/pages/Builder.tsx`
- In the DOCX export handler, pass the current `templateId` (already in state) to `exportResumeAsDocx`.
- No UI changes; dropdown stays "PDF / DOCX".

## Out of scope
- Pixel-perfect visual parity with the HTML preview (chose editable route).
- New template picker inside DOCX flow — style is auto-derived from the selected template.
- Font embedding: DOCX will reference Calibri/Cambria/Georgia (system fonts in Word); web fonts like Plus Jakarta Sans aren't embedded.

## Verification
- Build check.
- Manually export each style family (pick one template per group) and confirm: headings render with correct color/border, sidebar layout uses a 2-column table, bullets appear under Experience/Projects, all Personal Details fields present, text is selectable/editable in Word/Google Docs.
