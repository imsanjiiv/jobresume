import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PAGE_SIZES, ResumeData, ResumeSettings } from "@/types/resume";
import { ResumeDoc, buildResumeDoc } from "./ResumeDocument";
import { paginate } from "@/lib/paginate";

interface PageSlice {
  side: number[] | null; // null = every block
  main: number[] | null;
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
  const pick = (blocks: ResumeDoc["main"]["blocks"], idx: number[] | null) =>
    (idx ? idx.map((i) => blocks[i]).filter(Boolean) : blocks).map((b) => (
      <div key={b.key} data-block data-keep={b.keep ? "1" : undefined} style={{ display: "flow-root" }}>{b.node}</div>
    ));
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
      const pack = (col: "side" | "main") => {
        const els = Array.from(root.querySelectorAll<HTMLElement>(`[data-col="${col}"] > [data-block]`));
        if (!els.length) return [[]] as number[][];
        return paginate(
          els.map(heightOf),
          els.map((el) => el.dataset.keep === "1"),
          available,
        );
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
    return () => {
      alive = false;
      ro.disconnect();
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
      <div className={zoom === "fit" ? "space-y-4" : "space-y-4 overflow-auto scrollbar-thin max-h-[75vh]"}>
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
