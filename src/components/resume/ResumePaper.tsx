import { useEffect, useLayoutEffect, useRef, useState } from "react";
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

/**
 * Renders the resume preview into one or more A4 pages.
 * Single-source-of-truth: <ResumePreview/> is rendered once at full natural height,
 * measured, and then visually split into A4-height pages via overflow:hidden + translateY.
 * The same DOM is used for the on-screen preview and the PDF export node, so the PDF
 * output is a pixel-perfect copy of the preview.
 */
export function ResumePaper({ data, settings, exportMode = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(A4_HEIGHT);
  const [scale, setScale] = useState(1);

  // Measure rendered preview height (at A4 width)
  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const measure = () => {
      // Use scrollHeight of the inner natural-height preview node
      const h = el.scrollHeight;
      if (h && h !== contentHeight) setContentHeight(h);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const pageCount = Math.max(1, Math.ceil(contentHeight / A4_HEIGHT));

  // The "source" preview rendered at natural height (one continuous flow)
  const Source = (
    <div
      ref={measureRef}
      style={{ width: A4_WIDTH, minHeight: A4_HEIGHT }}
      className="bg-white"
    >
      <ResumePreview data={data} settings={settings} />
    </div>
  );

  // Render N page frames; each frame shows a translated slice of the same source.
  // For exportMode we render multiple cloned Source nodes (one per page) clipped to A4_HEIGHT
  // so html2canvas captures one tall stack of true A4 pages.
  const pages = Array.from({ length: pageCount }, (_, i) => i);

  if (exportMode) {
    return (
      <div id="resume-export-pages" data-page-count={pageCount}>
        {pages.map((i) => (
          <div
            key={i}
            className="resume-page bg-white"
            style={{ width: A4_WIDTH, height: A4_HEIGHT, overflow: "hidden", position: "relative" }}
          >
            <div style={{ position: "absolute", top: -i * A4_HEIGHT, left: 0, width: A4_WIDTH }}>
              <ResumePreview data={data} settings={settings} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full space-y-4">
      {pages.map((i) => (
        <div
          key={i}
          className="origin-top-left bg-white shadow-elegant rounded-md overflow-hidden relative"
          style={{
            width: A4_WIDTH * scale,
            height: A4_HEIGHT * scale,
          }}
        >
          <div
            style={{
              width: A4_WIDTH,
              height: A4_HEIGHT,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div style={{ position: "absolute", top: -i * A4_HEIGHT, left: 0, width: A4_WIDTH }}>
              <ResumePreview data={data} settings={settings} />
            </div>
          </div>
        </div>
      ))}
      {/* Hidden measurement node — same DOM render, natural height */}
      <div style={{ position: "absolute", left: -99999, top: 0, pointerEvents: "none", visibility: "hidden" }}>
        {Source}
      </div>
    </div>
  );
}
