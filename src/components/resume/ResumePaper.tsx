import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ResumeData, ResumeSettings } from "@/types/resume";
import { ResumePreview, TEMPLATE_META } from "./ResumePreview";

interface Props {
  data: ResumeData;
  settings: ResumeSettings;
  /** When true, render every page stacked at exact A4 size (used by PDF capture node) */
  exportMode?: boolean;
}

// A4 @ 96dpi
export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;

/**
 * Pagination model:
 *  - "flow" templates: measure top-level section children and pack them into A4
 *    frames without splitting a section mid-way.
 *  - "fixed" templates (2-column / full-bleed): render as a single A4 frame; if
 *    content overflows we allow additional pages by rendering the same template
 *    with subsequent groups of children hidden (see flow logic), but most fixed
 *    templates are designed to fit one page.
 *
 * The visible preview and the export node use the same paginated .resume-page
 * frames, so PDF is a pixel-perfect copy of what the user sees.
 */
export function ResumePaper({ data, settings, exportMode = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const [pageGroups, setPageGroups] = useState<number[][]>([[0]]);
  const [scale, setScale] = useState(1);
  const layout = TEMPLATE_META[settings.template] ?? "flow";

  // Measure children of the rendered preview and group them into A4 pages.
  useLayoutEffect(() => {
    const root = sourceRef.current;
    if (!root) return;

    const measureAndGroup = () => {
      const previewRoot = root.firstElementChild as HTMLElement | null;
      if (!previewRoot) return;

      // Fixed layouts: single page (they own their own inner scroll / fit).
      if (layout === "fixed") {
        setPageGroups([[-1]]); // sentinel = render whole preview
        return;
      }

      const children = Array.from(previewRoot.children) as HTMLElement[];
      if (children.length === 0) {
        setPageGroups([[]]);
        return;
      }

      // Templates own their own padding (p-10 / p-8). Use full A4 height minus
      // a small safety gutter to avoid sub-pixel rounding cutting the last row.
      const SAFETY = 4;
      const limit = A4_HEIGHT - SAFETY;
      const groups: number[][] = [[]];
      let used = 0;
      // Account for wrapper padding-top consumed on the first page only.
      const wrapperStyle = getComputedStyle(previewRoot);
      const padTop = parseFloat(wrapperStyle.paddingTop || "0");
      const padBottom = parseFloat(wrapperStyle.paddingBottom || "0");
      used = padTop;

      children.forEach((el, idx) => {
        const cs = getComputedStyle(el);
        const h =
          el.offsetHeight +
          parseFloat(cs.marginTop || "0") +
          parseFloat(cs.marginBottom || "0");
        if (
          used + h + padBottom > limit &&
          groups[groups.length - 1].length > 0
        ) {
          groups.push([idx]);
          used = padTop + h; // continuation page keeps padding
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
  }, [data, settings, layout]);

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

  const Page = ({ indices, pageIdx }: { indices: number[]; pageIdx: number }) => {
    const pageRef = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
      const root = pageRef.current?.firstElementChild as HTMLElement | null;
      if (!root) return;
      // Sentinel [-1] = render everything (fixed layout).
      if (indices.length === 1 && indices[0] === -1) return;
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

  const pages = useMemo(() => pageGroups, [pageGroups]);

  if (exportMode) {
    return (
      <>
        <div id="resume-export-pages" data-page-count={pages.length}>
          {pages.map((indices, i) => (
            <div
              key={i}
              className="resume-page bg-white"
              style={{
                width: A4_WIDTH,
                height: A4_HEIGHT,
                overflow: "hidden",
                position: "relative",
              }}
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
