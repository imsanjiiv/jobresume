import type { PageSize } from "@/types/resume";
import { PAGE_SIZES } from "@/types/resume";
// A Unicode font for the hidden text layer, so dashes, bullets and accented letters copy correctly.
import textFontUrl from "pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf?url";

const EXPORT_ON_SCREEN = "position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1;";

/**
 * Run `fn` with the off-screen export pages moved into the viewport (invisible),
 * after fonts and images have loaded and pagination has settled.
 */
export async function withExportPages<T>(fn: (pages: HTMLElement[]) => Promise<T>): Promise<T> {
  const wrapper = document.querySelector<HTMLElement>(".resume-export-wrapper");
  const root = document.getElementById("resume-export");
  if (!wrapper || !root) throw new Error("The resume is not ready to export yet.");
  const previous = wrapper.getAttribute("style") || "";
  wrapper.setAttribute("style", EXPORT_ON_SCREEN);
  try {
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all(
      Array.from(root.querySelectorAll("img")).map((img) =>
        img.complete ? null : new Promise((r) => { img.onload = img.onerror = () => r(null); }),
      ),
    );
    // Let layout + pagination settle at the new position.
    for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(() => r(null)));
    const pages = Array.from(root.querySelectorAll<HTMLElement>(".resume-page"));
    if (!pages.length) throw new Error("There is nothing to export yet.");
    return await fn(pages);
  } finally {
    wrapper.setAttribute("style", previous);
  }
}

/** Render one page element to a PNG data URL at its exact size. */
export async function pageToPng(page: HTMLElement, pixelRatio = 2): Promise<string> {
  const { toPng } = await import("html-to-image");
  const w = page.offsetWidth;
  const h = page.offsetHeight;
  return toPng(page, {
    pixelRatio,
    width: w,
    height: h,
    canvasWidth: w * pixelRatio,
    canvasHeight: h * pixelRatio,
    backgroundColor: "#ffffff",
    style: { transform: "none", margin: "0" },
  });
}

interface TextLine { text: string; x: number; y: number; w: number; h: number }

/** Every visible line of text on the page with its position, in reading (DOM) order. */
export function collectTextLines(page: HTMLElement): TextLine[] {
  const origin = page.getBoundingClientRect();
  const lines: TextLine[] = [];
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = node.nodeValue || "";
    if (!value.trim()) continue;
    let current: TextLine | null = null;
    // A block taller than a page is shown in pieces; only the lines inside this page's piece count.
    const clip = node.parentElement?.closest("[data-frag]")?.getBoundingClientRect();
    const words = value.matchAll(/\S+/g);
    for (const m of words) {
      range.setStart(node, m.index!);
      range.setEnd(node, m.index! + m[0].length);
      const r = range.getClientRects()[0];
      if (!r || !r.width || !r.height) continue;
      const mid = r.top + r.height / 2;
      if (clip && (mid < clip.top || mid > clip.bottom)) continue;
      const x = r.left - origin.left;
      const y = r.top - origin.top;
      if (current && Math.abs(current.y - y) < 2 && x >= current.x) {
        current.text += " " + m[0];
        current.w = x + r.width - current.x;
      } else {
        current = { text: m[0], x, y, w: r.width, h: r.height };
        lines.push(current);
      }
    }
  }
  return lines;
}

async function fetchBase64(url: string): Promise<string> {
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

/**
 * Build the PDF: each page is the exact picture of the preview, with the real
 * text placed invisibly on top (selectable, searchable, readable by ATS parsers)
 * and working links over every email / phone / web address.
 */
export async function buildResumePdf(pages: HTMLElement[], pageSize: PageSize): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const size = PAGE_SIZES[pageSize] ?? PAGE_SIZES.a4;
  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: pageSize, compress: true });
  const PW = pdf.internal.pageSize.getWidth();
  const PH = pdf.internal.pageSize.getHeight();
  const k = PW / size.w; // px → pt

  let font = "helvetica";
  try {
    pdf.addFileToVFS("LiberationSans-Regular.ttf", await fetchBase64(textFontUrl));
    pdf.addFont("LiberationSans-Regular.ttf", "LiberationSans", "normal");
    font = "LiberationSans";
  } catch {
    /* fall back to the built-in font; only non-Latin characters are affected */
  }

  const ratio = 2;
  // Warm-up: on a slow or busy device the first picture can be drawn before the resume's fonts
  // are ready inside it, which would put a fallback font in the PDF. This one is thrown away.
  await pageToPng(pages[0], 1).catch(() => undefined);
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const png = await pageToPng(page, ratio);
    if (i > 0) pdf.addPage(pageSize, "portrait");
    pdf.addImage(png, "PNG", 0, 0, PW, PH, undefined, "FAST");

    pdf.setFont(font, "normal");
    for (const line of collectTextLines(page)) {
      let fontSize = Math.max(2, line.h * k * 0.8);
      pdf.setFontSize(fontSize);
      const natural = pdf.getTextWidth(line.text);
      if (natural > 0) {
        fontSize = Math.max(1, Math.min(72, fontSize * ((line.w * k) / natural)));
        pdf.setFontSize(fontSize);
      }
      pdf.text(line.text, line.x * k, (line.y + line.h * 0.8) * k, { renderingMode: "invisible" });
    }

    const origin = page.getBoundingClientRect();
    page.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!/^(https?:|mailto:|tel:)/i.test(href)) return;
      const clip = a.closest("[data-frag]")?.getBoundingClientRect();
      for (const r of Array.from(a.getClientRects())) {
        const mid = r.top + r.height / 2;
        if (clip && (mid < clip.top || mid > clip.bottom)) continue;
        pdf.link((r.left - origin.left) * k, (r.top - origin.top) * k, r.width * k, r.height * k, { url: href });
      }
    });
  }

  // Validate before anyone is told the download worked.
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  const header = String.fromCharCode(...bytes.subarray(0, 5));
  if (header !== "%PDF-" || pdf.getNumberOfPages() !== pages.length || bytes.length < 2000) {
    throw new Error("The PDF could not be created correctly.");
  }
  return new Blob([bytes], { type: "application/pdf" });
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
