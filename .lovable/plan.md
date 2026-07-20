
## Goal
Fix vertical misalignment of colored section headings across every resume template — text sits too high/low inside its colored background — without touching each template's colors, fonts, sizes, or layout.

## Root cause
`SectionTitle` in `src/components/resume/ResumePreview.tsx` renders `<h2>` variants that rely on the browser's default block line-box + inherited `Plus Jakarta Sans` line-height (~1.25). For variants with a colored/filled background or a border (e.g. `bold` chip `px-2 py-0.5`, `elegant`/`gradient` filled bars, `academic`/`sidebar` bordered), the glyph baseline sits above center, so text visually clings to the top edge. A few templates also bypass `SectionTitle` entirely (elegant, gradient, sidebar `<h3>` labels) and each hand-rolls its own heading, so the fix must be centralized.

## Approach
1. Refactor `SectionTitle` into a single reusable component that:
   - Renders `<h2>` with `display:flex; align-items:center; justify-content:flex-start` (or `center` for the `bold` chip and `gradient` bar variants that were previously centered/inline-block).
   - Uses `line-height: 1` and equal top/bottom padding per variant, so text is mathematically centered in the colored/bordered box.
   - Sets a `min-height` per variant sized to `fontSize + 2*padding` so heights are consistent within a template.
   - Removes all margin/translateY/line-height hacks; keeps existing `mb-2`/`mb-1` spacing between heading and body via the outer `<section>` (already provided by `sp.sec`).
   - Preserves existing per-variant colors, font families, letter-spacing, border-radius, and font-size exactly.
2. Replace every ad-hoc heading in `ResumePreview.tsx` that has a colored background/border with `SectionTitle` using the correct variant:
   - `elegant` template's italic `<h2>` (lines ~412, 414, 422, 425) → new `variant="elegant"`.
   - `gradient` template's `border-b` `<h2>` (lines ~446, 454, 457) → new `variant="gradient"`.
   - `sidebar` template's `<h3>` labels (lines ~231, 242, 248) and other `<h3>` labels inside sidebars (~566, 572) → new small-label variant so the sidebar labels also center.
3. Keep the `SectionTitle` component defined inside `ResumePreview.tsx` (same file, no new file) to minimize surface area, but structured so each template calls it identically.
4. No changes to `ResumePaper.tsx` pagination, no changes to PDF export in `Builder.tsx`, no changes to print CSS in `src/index.css`. Because headings are pure CSS/HTML using standard flex + padding (no transforms, no absolute positioning), html2canvas and print will render them identically to preview — this is exactly what the requirements demand.

## Files changed
- `src/components/resume/ResumePreview.tsx` — rewrite `SectionTitle`, add `elegant`/`gradient`/sidebar-label variants, replace inline `<h2>`/`<h3>` heading nodes with `SectionTitle`.

## Verification
- Visual check in preview across all 17 templates (modern, professional, creative, minimal, executive, elegant, tech, compact, twoColumn, classic, bold, monogram, sidebar, timeline, gradient, academic, infographic).
- Export PDF for the `bold`, `elegant`, `gradient`, and `sidebar` templates (the ones with filled/bordered heading backgrounds) and confirm heading text is vertically centered in the colored box, identical to the live preview.
- Browser Print preview spot-check for `bold` and `gradient`.
- `tsgo` typecheck.

## Out of scope
- No color, font, size, radius, or spacing changes to any template.
- No changes to form steps, store, PDF pipeline, or pagination.
