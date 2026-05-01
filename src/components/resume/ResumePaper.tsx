import { useEffect, useRef } from "react";
import { ResumeData, ResumeSettings } from "@/types/resume";
import { ResumePreview } from "./ResumePreview";

interface Props {
  data: ResumeData;
  settings: ResumeSettings;
  /** When true, render at exact A4 size (for export); otherwise scale to container */
  exportMode?: boolean;
}

const A4_WIDTH = 794; // px @ 96dpi
const A4_HEIGHT = 1123;

export function ResumePaper({ data, settings, exportMode = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (exportMode) return;
    const apply = () => {
      const c = containerRef.current;
      const i = innerRef.current;
      if (!c || !i) return;
      const cw = c.clientWidth;
      const scale = Math.min(1, cw / A4_WIDTH);
      i.style.transform = `scale(${scale})`;
      c.style.height = `${A4_HEIGHT * scale}px`;
    };
    apply();
    const ro = new ResizeObserver(apply);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [exportMode]);

  if (exportMode) {
    return (
      <div
        className="resume-print bg-white shadow-elegant"
        style={{ width: A4_WIDTH, height: A4_HEIGHT }}
      >
        <ResumePreview data={data} settings={settings} />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full relative">
      <div
        ref={innerRef}
        className="origin-top-left bg-white shadow-elegant rounded-md overflow-hidden"
        style={{ width: A4_WIDTH, height: A4_HEIGHT }}
      >
        <ResumePreview data={data} settings={settings} />
      </div>
    </div>
  );
}
