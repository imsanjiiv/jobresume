# Plan: Add Missing Professional Fields

## What's already there
- `personal.linkedin` and `personal.website` inputs + render in `ContactLine` (all templates).
- Professional Summary section (form + preview, top of page).
- Certifications dynamic section (`CertificationsStep` + render in templates).

So work focuses on: Projects (new), categorized Skills (refactor), polishing contact icons + ensuring conditional hiding everywhere.

## Changes

### 1. Types (`src/types/resume.ts`)
- Add `ProjectItem { id, name, techStack, link?, description }`.
- Change `ResumeData.skills` from `string[]` to `{ technical: string[]; soft: string[] }`.
- Add `projects: ProjectItem[]` to `ResumeData`.
- Update `DEFAULT_RESUME` accordingly (split current skills into technical, leave soft empty, add 1 demo project).

### 2. Store backward-compat (`src/store/resumeStore.ts`)
- In `load()` / `importJSON()`, migrate legacy `skills: string[]` -> `{ technical: [...], soft: [] }` and default `projects: []` so existing localStorage doesn't break.

### 3. Form steps
- **SkillsStep**: two tag-input groups (Technical, Soft). Each with its own input + AI Suggest button (technical uses existing AI mode; soft uses a small static suggestion or same endpoint with a `kind` hint — keep simple: reuse existing endpoint, append to chosen group).
- **New `ProjectsStep`** mirroring `ExperienceStep` pattern: fields Project Name, Tech Stack, Link, Description (textarea, bullets), with add/remove/reorder buttons styled identically.
- **Builder.tsx**: insert "Projects" step (icon `FolderGit2`) between Experience and Education in `STEPS`, wire into `renderStep` switch.
- **PersonalStep**: no field changes (linkedin + website already present); just relabel "Website / Portfolio" → "Portfolio / Website URL" and "LinkedIn" → "LinkedIn URL" for clarity.

### 4. Preview (`src/components/resume/ResumePreview.tsx`)
- **ContactLine**: render email/phone/location as plain text; render website + linkedin as anchor-style entries prefixed with small lucide icons (`Globe`, `Linkedin`, `Mail`, `Phone`, `MapPin`) — keep existing inline/wrap layout, no layout shift.
- **Skills rendering**: replace single skills list with two labeled subgroups ("Technical" + "Soft") in every template. Hide a subgroup if its array is empty. Hide whole section if both empty.
- **Projects section**: add a new `Projects` block (title + repeated entries: name • tech stack • link, then bullets) rendered in every template using the same `SectionTitle` helper. Place after Experience. Hide if `projects.length === 0`.
- All sections already use `array.length > 0 &&` / `summary &&` guards — extend the same pattern to projects and skill subgroups so blanks collapse cleanly.

### 5. Score (`src/lib/resumeScore.ts`)
- Update any `skills.length` references to `skills.technical.length + skills.soft.length` and add small bonus for projects. (Read file first; minimal edits.)

### 6. PDF export
- No changes needed — `html2pdf` captures `#resume-export` which renders the same `ResumePreview`. Verify after build that new sections fit; existing `overflow-hidden` on the A4 wrapper already handles overflow.

## Out of scope
- No design-system, color, or layout changes.
- No new backend/edge function changes (skills AI reuses existing `callAI({ mode: "skills", ... })`).
