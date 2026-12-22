# Roadmap — production-readiness audit (Dec 2026)

## In progress / to do this pass
- [x] Central resume rendering engine: every template shows every section, block-level page breaks, two-column pagination
- [x] Projects + extra sections (achievements, awards, internships, publications, references, custom) in the editor
- [x] PDF with selectable text + clickable links; Word export (exact design + editable text)
- [x] Safer saving: undo/redo, save status, corrupted-data recovery, confirm before reset/replace
- [x] AI suggestions are reviewed before they replace text; AI never invents facts
- [x] Style controls: page size, font size, line height, margins, section order/visibility/headings, photo
- [x] Preview zoom + full screen
- [x] Field validation hints
- [x] Automated tests + browser checks across templates
- [x] Print + backup file (save / restore) in the download menu — user confirmed "bring back both"

## New requests (22 Dec, during QA audit)
- [x] Replace https://isanjiiv.github.io/ with https://imsanjiiv.github.io/ everywhere
- [x] "Meet the creator" section: owner's photo, short bio, all social links, other projects (e.g. https://laptopscreenguard.vercel.app/)
- [x] One Word download (editable, styled like the template); export menu shows PDF, Word, Print, plus the Backup group — owner answered "keep in download menu"
- [x] QA audit: 1,013 browser checks + 29 unit tests passing, production build OK

## Not done yet (not verified or out of this pass)
- [ ] Hindi and other non-Latin text is shown correctly in the PDF but is not selectable there (the hidden text layer font covers Latin, Greek and Cyrillic only)
- [ ] Photo crop is automatic (center square); no manual crop tool
- [ ] Section reordering uses up/down buttons, not drag and drop
- [ ] Cover letter generation
- [ ] Firefox / Safari / Edge runs and stored visual-regression baselines (only Chromium was run)
- [ ] Opening the Word file in Microsoft Word itself (checked in LibreOffice only)
- [ ] Word file is styled like the template but is not pixel-identical (skill chips, timeline dots and round photos become plain text / square photo)
- [ ] react-router and zod advisories whose fixes need a major-version upgrade
- [ ] Real printer / real phone run (print and phones were tested in desktop Chromium emulation)
- [ ] Request limiting on the AI helper
