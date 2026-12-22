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
