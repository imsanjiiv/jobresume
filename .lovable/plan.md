
## Goal
Let users upload an existing resume (PDF or DOCX) from the Landing page, extract its content, pick a template, then land in the Builder pre-filled and ready to refine into an ATS-friendly resume.

## Flow
1. Landing hero → new "Upload existing resume" button next to the current CTA.
2. User picks a `.pdf` or `.docx` file (max 5 MB).
3. Client extracts raw text (basic parser):
   - PDF → `pdfjs-dist` (text layer per page).
   - DOCX → `mammoth` (`extractRawText`).
4. Regex/heuristic pass pulls easy fields: name (first non-empty line), email, phone, links (LinkedIn/website), and rough section splits (Summary/Experience/Education/Skills/Projects/Certifications).
5. Send the raw text + heuristic draft to the existing `ai-resume` edge function (new `mode: "parse"`) which returns a strict JSON `ResumeData` shape via Lovable AI (`google/gemini-3.5-flash`). Merge AI output over the heuristic draft; fall back to heuristics if AI fails.
6. Show a template picker modal (reuses the same template cards from Landing).
7. On template select → save extracted data + settings to the resume store and navigate to `/builder`.

## Changes

### New files
- `src/lib/resumeParser.ts` — `extractTextFromFile(file)`, `heuristicParse(text)`, `parseResumeFile(file)` orchestrating extract → heuristic → AI merge → return `ResumeData`.
- `src/components/UploadResumeDialog.tsx` — dialog with drop zone, progress states (uploading / extracting / analyzing), errors, and a template picker step after parse succeeds. On confirm: calls `importJSON({ data, settings: { ...current, template } })` and navigates to `/builder`.

### Edits
- `src/pages/Landing.tsx` — add "Upload Resume" button in hero opening the dialog.
- `supabase/functions/ai-resume/index.ts` — add `mode: "parse"` branch: system prompt instructs Gemini to return strict JSON matching `ResumeData` (fields listed), input is raw resume text. Keep existing input-length validation.
- `src/lib/ai.ts` — extend `AIMode` with `"parse"`; add optional `rawText` field; `callAI` already forwards payload.
- `src/store/resumeStore.ts` — expose `importJSON` (already there) — no change needed beyond confirming migration handles new shape.
- `package.json` — add `pdfjs-dist` and `mammoth`.

## Technical notes
- pdfjs-dist worker: use `pdfjs-dist/build/pdf.worker.min.mjs` via Vite `?url` import to avoid CDN dependency.
- All parsing runs client-side; only the extracted plain text is sent to the edge function (no file upload storage needed).
- Enforce 5 MB limit and file type check before parsing.
- If AI returns invalid JSON, keep heuristic result and toast a soft warning ("Some fields may need review").
- Preserve existing Landing template-card click behavior; the new upload path uses the same template ID list, so the URL `?template=` allowlist stays valid.
- No design/color/layout changes; dialog uses existing shadcn `Dialog`, `Button`, `Card` styles.

## Out of scope
- OCR for scanned/image-only PDFs (will show "No text found" error).
- Multi-file/batch upload.
- Server-side file storage.
