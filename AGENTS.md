
## Resume rendering
- One renderer for every template: `src/components/resume/ResumeDocument.tsx` builds blocks from `ResumeData` + `ResumeSettings`; a template is only a style entry in `templates.ts`. Why: per-template JSX used to drop sections and lose content on switch.
- Pagination is block-level: `ResumePaper.tsx` measures blocks and `src/lib/paginate.ts` packs them; never hide overflow to "fit" a page. Why: clipped content was the main defect.
- Preview, thumbnails and PDF all render `PageFrame`; PDF and Print use the off-screen `#resume-export` pages. Word is built separately as editable text in `src/lib/exportDocx.ts`, reading the same `templates.ts` entry and section order. Why: preview and PDF must match exactly; Word must stay editable.
- All stored or imported resume data goes through `normalizeResume` / `normalizeSettings` (`src/lib/resumeData.ts`); keep the localStorage keys unchanged. Why: older saved resumes must keep loading.
- AI output is never written into the resume directly; it goes through `useAIReview`. Why: the user must accept, edit or reject every suggestion.
