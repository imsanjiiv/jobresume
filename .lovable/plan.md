## Goal
Make the "Upload Existing Resume" entry point highly visible on the landing page.

## Changes (Landing.tsx only)

Add a dedicated, centered upload band directly under the hero CTAs (above the Features section):

- Full-width centered section with generous padding
- A large, prominent `UploadResumeDialog` trigger button:
  - `size="lg"` with extra height/padding (e.g. `h-14 px-10 text-base`)
  - Solid primary sky-blue background with white text and shadow-glow
  - Upload icon sized larger (`w-5 h-5`)
  - Label: "Upload Existing Resume"
- Short helper line below: "PDF or DOCX · Extracted with AI · Stays in your browser"
- Fully centered (`text-center`, `mx-auto`) and responsive (full width on mobile, auto on desktop)

Also keep the existing hero upload button but ensure it's visually clear (unchanged behavior).

No changes to logic, parser, dialog, or other files.
