
## Goal
Downloaded PDF (and browser Print) must match the on-screen preview exactly for all 17 templates — no cropping on the right/bottom edge, no missing sidebars on page 2, no extra top gap, no mid-section cuts.

## Root causes found in the current code

1. **Wrong page-height budget.** `ResumePaper` computes usable height as `A4_HEIGHT - 40*2 = 1043px`, but most templates already include their own `p-10` (or `p-8`) padding inside the wrapper. The outer 80px subtraction is applied on top of the template's own padding, so sections get pushed to the next page prematurely and the last page ends with a big blank strip.

2. **Top-level children pagination breaks 2-column templates.** Templates like `sidebar`, `two-column`, `gradient-header`, `infographic` render a single `grid grid-cols-…` / flex row as their outer child. Splitting "top-level children" across pages either (a) drops the sidebar on page 2, or (b) puts the whole grid on one page and leaves overflow clipped by `overflow:hidden`.

3. **html2canvas capture size mismatch.** Each `.resume-page` is captured at 794×1123 CSS px and dropped into a 210×297 mm PDF page. jsPDF's mm→px ratio is 3.7795, so 210mm = 793.7px and 297mm = 1122.5px — a ~0.3px rounding drift that becomes a visible right/bottom strip when combined with html2canvas's own sub-pixel rounding. Currently no fit/positioning correction is applied.

4. **Print CSS resets the wrapper to `width:100%`** (`#resume-export { width: 100% !important }`) — on A4 paper that's 210mm, but the resume renders at 794px CSS; the browser rescales, shifting alignment differently from the PDF path.

## Fix plan

### 1. Normalize the template contract
Add a small `templateMeta` map (in `ResumePreview.tsx`) tagging each template as either:
- `flow` — stack of sections (modern, professional, minimal, bold, monogram, timeline, academic, elegant, classic, compact, executive).
- `fixed` — two-column / full-bleed layout that must render as a single A4 frame (sidebar, gradient, infographic, creative, two-column).

`ResumePaper` reads this meta to choose the correct paginator.

### 2. Rewrite `ResumePaper` pagination

- **flow templates**: keep the measure-and-group approach but
  - Use `A4_HEIGHT` (1123px) as the raw limit; do NOT subtract padding — templates already own their padding.
  - When emitting a page, render the template wrapper once and hide the non-included direct children (unchanged) but also strip the wrapper's outer padding on pages > 1 only at the top (`paddingTop: 0`) so continuation pages start flush.
  - Guard against a single section being taller than one page — in that case render it alone on its own page and let it clip naturally (documented limit), rather than infinite-looping.

- **fixed templates**: render exactly one A4 frame. If measured content height exceeds A4, append a second "continuation" page that reuses only the main column's overflow content (sidebar rendered once, empty placeholder on continuation to preserve column alignment). This keeps two-column templates visually consistent instead of dropping the sidebar.

### 3. Pixel-perfect PDF export in `Builder.tsx`

- Compute the exact mm size from the captured canvas: `imgHmm = (canvas.height * PW) / canvas.width;` and add the image with `pdf.addImage(img, 'JPEG', 0, 0, PW, imgHmm)` clamped to `PH`. This eliminates the 0.3px right/bottom strip.
- Capture with `scale: 2`, `useCORS: true`, `backgroundColor: '#ffffff'`, and pin `windowWidth: A4_WIDTH`, `width: A4_WIDTH`, `height: A4_HEIGHT` so html2canvas always renders at the exact A4 pixel box regardless of the page's actual DOM size.
- Temporarily move `#resume-export` on-screen (`position: fixed; left: 0; top: 0; opacity: 0; pointerEvents: none`) during capture — off-screen negative-left rendering causes some browsers to skip webfont/layout work and produces subtly different metrics than the preview.

### 4. Fix `@media print` block in `src/index.css`
- Remove the `width: 100%` override on `#resume-export`; force `width: 210mm; height: 297mm` on `.resume-page` and set the internal wrapper to `794px` with `transform: scale(calc(210mm / 794px))` origin top-left so print matches PDF exactly.
- Add `-webkit-print-color-adjust: exact; print-color-adjust: exact;` so colored headers/sidebars render in print.

### 5. QA pass
For each of the 17 templates:
1. Fill with the sample Sanjeev Kumar dataset (short) → export PDF → verify one page, no right/bottom crop, header aligned.
2. Add long experience list to force page 2 → verify sections don't split mid-bullet, sidebar (fixed templates) still visible on page 2, continuation starts flush.
3. Trigger browser Print preview → verify identical to PDF.

## Files touched
- `src/components/resume/ResumePreview.tsx` — export a `templateMeta` map, no visual changes.
- `src/components/resume/ResumePaper.tsx` — rewrite paginator to honor `templateMeta`, fix height budget, add fixed-template continuation logic.
- `src/pages/Builder.tsx` — update `downloadPDF` capture options + mm sizing + temporary on-screen positioning.
- `src/index.css` — rewrite `@media print` block.

No changes to data model, forms, wizard, or template visual styling.
