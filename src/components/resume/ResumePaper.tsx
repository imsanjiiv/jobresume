import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PAGE_SIZES, ResumeData, ResumeSettings } from "@/types/resume";
import { ResumeDoc, buildResumeDoc } from "./ResumeDocument";
import { paginate, splitPoints } from "@/lib/paginate";

/**
 * What a page shows of a column: a whole block (its index), or — for a block taller than a page —
 * the part of it that starts `from` px down and is `height` px tall: [index, from, height].
 */
type Unit = number | [number, number, number];

interface PageSlice {
  side: Unit[] | null; // null = every block
  main: Unit[] | null;
}

interface FrameProps {
  doc: ResumeDoc;
  width: number;
  /** Fixed page height; omit to let the frame grow (used for measuring). */
  height?: number;
  slice: PageSlice;
  first: boolean;
  footer?: string;
  className?: string;
}

/** One sheet of paper. The preview, the export node and the measuring node all render this. */
const PageFrame = memo(function PageFrame({ doc, width, height, slice, first, footer, className = "" }: FrameProps) {
  const whole = (b: ResumeDoc["main"]["blocks"][number]) => (
    <div key={b.key} data-block data-keep={b.keep ? "1" : undefined} style={{ display: "flow-root" }}>{b.node}</div>
  );
  const pick = (blocks: ResumeDoc["main"]["blocks"], units: Unit[] | null) =>
    units
      ? units.map((u) => {
          const b = blocks[typeof u === "number" ? u : u[0]];
          if (!b) return null;
          if (typeof u === "number") return whole(b);
          // A window onto one part of a block that is too tall for a page: the block is drawn in full
          // and shifted up, so the lines continue on the next page instead of being cut off.
          return (
            <div key={`${b.key}@${u[1]}`} data-block data-frag style={{ height: u[2], overflow: "hidden" }}>
              <div style={{ display: "flow-root", marginTop: -u[1] }}>{b.node}</div>
            </div>
          );
        })
      : blocks.map(whole);
  return (
    <div
      className={`resume-root ${className}`}
      style={{ ...doc.style, width, height, position: "relative", overflow: height ? "hidden" : undefined, display: "flex", flexDirection: "column" }}
    >
      {first && doc.banner && <div data-banner>{doc.banner}</div>}
      <div style={{ flex: "1 1 auto", display: "flex", minHeight: 0 }}>
        {doc.side && (
          <div className="resume-col" data-col="side" style={{ ...doc.side.style, width: doc.side.width, flexShrink: 0 }}>
            {pick(doc.side.blocks, slice.side)}
          </div>
        )}
        <div className="resume-col" data-col="main" style={{ ...doc.main.style, flex: "1 1 0", minWidth: 0 }}>
          {pick(doc.main.blocks, slice.main)}
        </div>
      </div>
      {footer && (
        <div style={{ position: "absolute", right: 24, bottom: 10, fontSize: 9, color: "#737373" }}>{footer}</div>
      )}
    </div>
  );
});

const ALL: PageSlice = { side: null, main: null };

/** Measure every block once at real size, then pack the blocks into pages. */
function usePages(doc: ResumeDoc, pageHeight: number) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<PageSlice[] | null>(null);

  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;
    const measure = () => {
      // A dialog or sheet that is still animating open is scaled by a CSS transform, which shrinks every
      // measured rectangle. Divide that out, or the pages are packed as if the content were shorter.
      const drawnWidth = root.getBoundingClientRect().width;
      if (!drawnWidth || !root.offsetWidth) return; // not laid out yet; the observer runs this again
      const scale = drawnWidth / root.offsetWidth;
      const heightOf = (el: Element) => el.getBoundingClientRect().height / scale;
      const bannerEl = root.querySelector<HTMLElement>("[data-banner]");
      const bannerH = bannerEl ? heightOf(bannerEl) : 0;
      const available = (page: number) => pageHeight - doc.padY * 2 - (page === 0 ? bannerH : 0) - 1;
      // The most that fits on any page. A block taller than this is split between its lines.
      const limit = Math.min(available(0), available(1));
      const rowsOf = (el: HTMLElement) => {
        const top = el.getBoundingClientRect().top;
        const rows: { top: number; bottom: number }[] = [];
        const add = (r: DOMRect) => r.height && rows.push({ top: (r.top - top) / scale, bottom: (r.bottom - top) / scale });
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.nodeValue?.trim()) continue;
          range.selectNodeContents(node);
          Array.from(range.getClientRects()).forEach(add);
        }
        el.querySelectorAll("img, svg").forEach((x) => add(x.getBoundingClientRect()));
        return rows;
      };
      const pack = (col: "side" | "main"): Unit[][] => {
        const els = Array.from(root.querySelectorAll<HTMLElement>(`[data-col="${col}"] > [data-block]`));
        if (!els.length) return [[]];
        const units: Unit[] = [];
        const heights: number[] = [];
        const keeps: boolean[] = [];
        els.forEach((el, i) => {
          const h = heightOf(el);
          const keep = el.dataset.keep === "1";
          const cuts = h > limit ? splitPoints(rowsOf(el), h) : [];
          if (cuts.length > 2) {
            for (let k = 0; k + 1 < cuts.length; k++) {
              units.push([i, cuts[k], cuts[k + 1] - cuts[k]]);
              heights.push(cuts[k + 1] - cuts[k]);
              keeps.push(keep && k === cuts.length - 2);
            }
          } else {
            units.push(i);
            heights.push(h);
            keeps.push(keep);
          }
        });
        return paginate(heights, keeps, available).map((page) => {
          const out: Unit[] = [];
          for (const k of page) {
            const u = units[k];
            const last = out[out.length - 1];
            // Neighbouring pieces of the same block on one page become one window.
            if (typeof u !== "number" && Array.isArray(last) && last[0] === u[0]) last[2] += u[2];
            else out.push(typeof u === "number" ? u : [u[0], u[1], u[2]]);
          }
          return out;
        });
      };
      const side = doc.side ? pack("side") : [];
      const main = pack("main");
      const count = Math.max(side.length, main.length, 1);
      const next: PageSlice[] = Array.from({ length: count }, (_, i) => ({ side: side[i] ?? [], main: main[i] ?? [] }));
      setPages((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    // Web fonts change text height when they finish loading.
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    // A font that arrives later (slow connection, busy device) changes line heights again.
    const onFonts = () => alive && measure();
    document.fonts?.addEventListener?.("loadingdone", onFonts);
    return () => {
      alive = false;
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
    };
  }, [doc, pageHeight]);

  return { measureRef, pages };
}

interface Props {
  data: ResumeData;
  settings: ResumeSettings;
  /** Render every page at exact size, unscaled (the node PDF/Word export captures). */
  exportMode?: boolean;
  /** "fit" scales the page to the container width; a number is a fixed zoom (1 = 100%). */
  zoom?: number | "fit";
  onPageCount?: (n: number) => void;
}

export function ResumePaper({ data, settings, exportMode = false, zoom = "fit", onPageCount }: Props) {
  const doc = useMemo(() => buildResumeDoc(data, settings), [data, settings]);
  const size = PAGE_SIZES[settings.pageSize] ?? PAGE_SIZES.a4;
  const { measureRef, pages } = usePages(doc, size.h);
  const containerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const list = pages ?? [ALL];
  const count = list.length;

  useEffect(() => {
    onPageCount?.(count);
  }, [count, onPageCount]);

  useEffect(() => {
    if (exportMode) return;
    const c = containerRef.current;
    if (!c) return;
    const apply = () => setFit(Math.min(1, c.clientWidth / size.w) || 1);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(c);
    return () => ro.disconnect();
  }, [exportMode, size.w]);

  const footer = (i: number) => (settings.showPageNumbers && count > 1 ? `Page ${i + 1} of ${count}` : undefined);

  const measuring = (
    <div
      ref={measureRef}
      aria-hidden
      style={{ position: "absolute", left: -99999, top: 0, width: size.w, visibility: "hidden", pointerEvents: "none" }}
    >
      <PageFrame doc={doc} width={size.w} slice={ALL} first />
    </div>
  );

  if (exportMode) {
    return (
      <>
        <div id="resume-export-pages" data-page-count={count} data-ready={pages ? "1" : "0"}>
          {list.map((slice, i) => (
            <PageFrame key={i} doc={doc} width={size.w} height={size.h} slice={slice} first={i === 0} footer={footer(i)} className="resume-page" />
          ))}
        </div>
        {measuring}
      </>
    );
  }

  const scale = zoom === "fit" ? fit : zoom;
  return (
    <div ref={containerRef} className="w-full relative">
      {/* At a fixed zoom the pages may be wider than this box; the panel around the preview scrolls. */}
      <div className="space-y-4">
        {list.map((slice, i) => (
          <div
            key={i}
            className="bg-white shadow-elegant rounded-md overflow-hidden relative mx-auto"
            style={{ width: size.w * scale, height: size.h * scale }}
            data-testid="preview-page"
          >
            <div style={{ width: size.w, height: size.h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
              <PageFrame doc={doc} width={size.w} height={size.h} slice={slice} first={i === 0} footer={footer(i)} />
            </div>
          </div>
        ))}
      </div>
      {measuring}
    </div>
  );
}

/** First page of a resume scaled to its container — for template galleries. No pagination cost. */
export function ResumeThumb({ data, settings, className = "" }: { data: ResumeData; settings: ResumeSettings; className?: string }) {
  const doc = useMemo(() => buildResumeDoc(data, settings, false), [data, settings]);
  const size = PAGE_SIZES[settings.pageSize] ?? PAGE_SIZES.a4;
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => setScale(el.clientWidth / size.w || 0.3);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size.w]);
  return (
    <div ref={ref} className={`overflow-hidden bg-white w-full ${className}`} style={{ height: size.h * scale }} aria-hidden>
      <div style={{ width: size.w, height: size.h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <PageFrame doc={doc} width={size.w} height={size.h} slice={ALL} first />
      </div>
    </div>
  );
}
