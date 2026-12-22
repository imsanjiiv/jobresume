/**
 * Pack measured blocks into pages.
 *
 * @param heights      height of every block, in px
 * @param keepWithNext true when a block must stay on the same page as the block after it
 *                     (a section heading with its first entry, a job title with its first bullet)
 * @param available    usable height of a page, by page index
 * @returns            block indices for each page; never contains an empty page
 */
export function paginate(
  heights: number[],
  keepWithNext: boolean[],
  available: (page: number) => number,
): number[][] {
  const pages: number[][] = [[]];
  let used = 0;
  const EPS = 0.5;
  let i = 0;
  while (i < heights.length) {
    let page = pages.length - 1;
    // The group = this block plus everything chained to it.
    let j = i;
    let groupHeight = heights[i];
    while (keepWithNext[j] && j + 1 < heights.length) {
      j++;
      groupHeight += heights[j];
    }
    // A chain taller than a whole empty page can never stay together: place its blocks one by one.
    if (j > i && groupHeight > available(pages[page].length ? page + 1 : page) + EPS) {
      j = i;
      groupHeight = heights[i];
    }
    if (used + groupHeight > available(page) + EPS && pages[page].length > 0) {
      pages.push([]);
      page++;
      used = 0;
    }
    for (let k = i; k <= j; k++) pages[page].push(k);
    used += groupHeight;
    i = j + 1;
  }
  return pages;
}

/**
 * Where a block that is taller than a whole page may be cut: between its lines, never through one.
 *
 * @param rows   top and bottom of every line of text or picture inside the block, in px from the block's top
 * @param height full height of the block
 * @returns      cut offsets from 0 to `height`; two neighbours bound one piece that must stay whole.
 *               `[0, height]` means the block cannot be split.
 */
export function splitPoints(rows: { top: number; bottom: number }[], height: number): number[] {
  const sorted = rows.filter((r) => r.bottom > r.top).sort((a, b) => a.top - b.top);
  const lines: { top: number; bottom: number }[] = [];
  for (const r of sorted) {
    const last = lines[lines.length - 1];
    // Rectangles that overlap vertically sit on the same line (words, chips in one row).
    if (last && r.top < last.bottom - 0.5) last.bottom = Math.max(last.bottom, r.bottom);
    else lines.push({ top: r.top, bottom: r.bottom });
  }
  const cuts = [0];
  for (let i = 1; i < lines.length; i++) {
    const cut = (lines[i - 1].bottom + lines[i].top) / 2;
    if (cut > cuts[cuts.length - 1] && cut < height) cuts.push(cut);
  }
  cuts.push(height);
  return cuts;
}
