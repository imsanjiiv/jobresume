import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ResumeData, ResumeSettings } from "@/types/resume";
import { ResumePreview } from "./ResumePreview";

interface Props {
  data: ResumeData;
  settings: ResumeSettings;
  /** When true, render every page stacked at exact A4 size (used by PDF capture node) */
  exportMode?: boolean;
}

// A4 @ 96dpi
export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;
const PAGE_PADDING = 40; // px (matches p-10 in templates)

/**
 * Single-source-of-truth pagination:
 *  1. Renders <ResumePreview/> off-screen at A4 width.
 *  2. Splits its top-level children (header + sections) into A4-height pages,
 *     keeping each section intact so nothing is cut mid-line.
 *  3. Re-renders the same children into visible .resume-page frames.
 *
 * Used identically for the on-screen preview and the PDF export node, so the
 * PDF is a pixel-perfect copy of what the user sees.
 */
export function ResumePaper({ data, settings, exportMode = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const [pageGroups, setPageGroups] = useState<number[][]>([[0]]);
  const [scale, setScale] = useState(1);

  // Measure children of the rendered preview and group them into A4 pages.
  useLayoutEffect(() => {
    const root = sourceRef.current;
    if (!root) return;

    const measureAndGroup = () => {
      // ResumePreview renders a single root <div>. Its direct children are the sections.
      const previewRoot = root.firstElementChild as HTMLElement | null;
      if (!previewRoot) return;
      const children = Array.from(previewRoot.children) as HTMLElement[];
      if (children.length === 0) {
        setPageGroups([[]]);
        return;
      }
      const limit = A4_HEIGHT - PAGE_PADDING * 2; // usable content height
      const groups: number[][] = [[]];
      let used = 0;
      children.forEach((el, idx) => {
        const h = el.offsetHeight + parseFloat(getComputedStyle(el).marginBottom || "0");
        if (used + h > limit && groups[groups.length - 1].length > 0) {
          groups.push([idx]);
          used = h;
        } else {
          groups[groups.length - 1].push(idx);
          used += h;
        }
      });
      setPageGroups(groups);
    };

    measureAndGroup();
    const ro = new ResizeObserver(measureAndGroup);
    ro.observe(root);
    return () => ro.disconnect();
  }, [data, settings]);

  // Fit-to-container scaling for on-screen preview
  useEffect(() => {
    if (exportMode) return;
    const c = containerRef.current;
    if (!c) return;
    const apply = () => {
      const cw = c.clientWidth;
      setScale(Math.min(1, cw / A4_WIDTH));
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(c);
    return () => ro.disconnect();
  }, [exportMode]);

  // Hidden measurement node renders the full preview at A4 width
  const measurementNode = (
    <div
      ref={sourceRef}
      style={{
        position: "absolute",
        left: -99999,
        top: 0,
        width: A4_WIDTH,
        pointerEvents: "none",
        visibility: "hidden",
      }}
      aria-hidden
    >
      <ResumePreview data={data} settings={settings} />
    </div>
  );

  // For each page, render the full preview but mask all children NOT in this page's group
  // via a CSS rule that hides siblings by index. We do this by rendering the preview
  // and post-applying display:none on non-included children through a key-based wrapper.
  const pages = useMemo(() => pageGroups, [pageGroups]);

  const Page = ({ indices, pageIdx }: { indices: number[]; pageIdx: number }) => {
    const pageRef = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
      const root = pageRef.current?.firstElementChild as HTMLElement | null;
      if (!root) return;
      const kids = Array.from(root.children) as HTMLElement[];
      const set = new Set(indices);
      kids.forEach((k, i) => {
        k.style.display = set.has(i) ? "" : "none";
      });
    }, [indices, pageIdx]);
    return (
      <div ref={pageRef} style={{ width: A4_WIDTH, minHeight: A4_HEIGHT }}>
        <ResumePreview data={data} settings={settings} />
      </div>
    );
  };

  if (exportMode) {
    return (
      <>
        <div id="resume-export-pages" data-page-count={pages.length}>
          {pages.map((indices, i) => (
            <div
              key={i}
              className="resume-page bg-white"
              style={{ width: A4_WIDTH, height: A4_HEIGHT, overflow: "hidden" }}
            >
              <Page indices={indices} pageIdx={i} />
            </div>
          ))}
        </div>
        {measurementNode}
      </>
    );
  }

  return (
    <div ref={containerRef} className="w-full space-y-4">
      {pages.map((indices, i) => (
        <div
          key={i}
          className="bg-white shadow-elegant rounded-md overflow-hidden relative"
          style={{ width: A4_WIDTH * scale, height: A4_HEIGHT * scale }}
        >
          <div
            style={{
              width: A4_WIDTH,
              height: A4_HEIGHT,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              overflow: "hidden",
            }}
          >
            <Page indices={indices} pageIdx={i} />
          </div>
        </div>
      ))}
      {measurementNode}
    </div>
  );
}
