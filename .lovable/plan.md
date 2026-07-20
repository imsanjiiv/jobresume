## Problem
After uploading a PDF/DOCX in the "Upload Existing Resume" dialog, the preview and Builder show no extracted data. Most likely causes based on the current code in `src/lib/resumeParser.ts`, `src/components/UploadResumeDialog.tsx`, and `supabase/functions/ai-resume/index.ts`:

1. **PDF.js worker fails to load.** `pdfjs-dist@6` is ESM-only and the current `import("pdfjs-dist/build/pdf.worker.min.mjs?url")` pattern is fragile under Vite — a worker load failure throws inside `getDocument(...).promise`, the file is treated as empty, and the flow bails out silently to a toast without any preview data.
2. **AI JSON parse mode returns nothing usable.** The model sometimes wraps the object in ```json fences``` or adds prose. The current `content.match(/\{[\s\S]*\}/)` is greedy but if the model adds a trailing `}` inside prose or truncates, `JSON.parse` throws and `aiStructure` returns `null`. We then fall back to the heuristic parse, which populates only name/email/phone/skills — user perceives "no data".
3. **Heuristic parse is too weak** as a fallback (no experience/education), so when the AI step fails the preview looks empty.
4. **DOCX import path** `mammoth/mammoth.browser` — Vite may not resolve the sub-path on all versions; safer to use the default `mammoth` entry (browser build is auto-picked) or `mammoth/mammoth.browser.js`.

## Fix Plan

### 1. Reliable text extraction (`src/lib/resumeParser.ts`)
- Load the PDF.js worker with `new Worker(new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url), { type: 'module' })` and assign to `GlobalWorkerOptions.workerPort` — this is the Vite-recommended pattern for v4/v5/v6 and doesn't rely on `?url` resolution.
- Wrap PDF extraction in try/catch and surface a specific error message ("Couldn't read PDF — try re-exporting as text-based PDF") so the user sees why it failed.
- Switch DOCX import to `import("mammoth/mammoth.browser.js")` (explicit `.js`) for reliable resolution.

### 2. Robust AI parse response handling (`src/lib/resumeParser.ts`)
- Strip ```json ... ``` fences before matching.
- Try `JSON.parse(content)` first; on failure, extract the largest balanced `{...}` block and retry.
- Log both raw content and parse errors to console so failures are diagnosable.
- Return partial data even if some fields are missing (merge more defensively into `DEFAULT_RESUME`).

### 3. Stronger heuristic fallback
- When the AI step fails, at least populate `experience` and `education` as free-form single entries with the section text pasted into `description`, so the user sees their content and can edit it. Better than an empty preview.

### 4. Verify edge function reachability
- Add a console log of the invoke error object so if `supabase.functions.invoke("ai-resume", ...)` fails (network, CORS, 500), the exact reason is visible.
- Confirm the deployed `ai-resume` function accepts `mode: "parse"` with `rawText` (it does per current code) and payload cap is 64 KB (already set).

### 5. Handoff to Builder
- Confirm `startBuilding` writes to `resume.data.v1` and `resume.settings.v1` (already matches `useResumeStore` keys) and navigates to `/builder?template=<id>`. No change needed unless the above investigation reveals otherwise.

### 6. Verification
- Test upload with a sample text PDF via a Playwright-driven upload; assert the preview in the dialog renders name/summary/experience.
- Watch console + network in the preview to confirm the `ai-resume` invoke succeeds and JSON parses.

## Files to change
- `src/lib/resumeParser.ts` — worker loading, docx import path, robust AI JSON parsing, better fallback, error logging.
- (No UI changes to `UploadResumeDialog.tsx` unless investigation shows the mini-preview itself is the problem.)

## Out of scope
- Redesigning the upload UX or template picker.
- Changing the AI model or edge function contract.
