# Add portrait image to About page

## Files

**New: `public/sanjeev.jpg`** — download `https://isanjiiv.github.io/assets/images/sanjeev.jpg` (the portrait used in the source portfolio's hero) into the app's public folder so it ships with the site and won't break if the portfolio changes.

**Edit: `src/pages/About.tsx`**
- Add a portrait to the Hero section. On desktop, switch the hero to a two-column layout: text on the left, a circular framed photo on the right. On mobile, stack the photo above the text and center it (~180px round).
- Frame: `rounded-full` with a soft `ring` and subtle `bg-primary/10` halo glow behind it, matching the sky-blue theme.
- Motion: fade + slight scale-in via existing Framer Motion pattern.
- `<img>` uses `loading="lazy"` (still fine — it's above the fold but tiny), explicit `width/height`, and descriptive `alt="Portrait of Sanjeev Kumar, IT Engineer"`.
- Also set `<meta property="og:image">` for the About page via the existing `SEO` component (extend SEO props with optional `image` if needed, else pass through JSON-LD `image` field only). Keep this scoped and small — no change to sitewide og:image.

No other pages, no data model, no PDF changes.
