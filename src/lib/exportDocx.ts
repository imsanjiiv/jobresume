import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  ImageRun,
  PageOrientation,
  TabStopType,
  TextRun,
} from "docx";
import { ResumeData, ResumeSettings, PAGE_SIZES } from "@/types/resume";
import { SECTION_LABELS, bullets, customKey, dateRange, formatDate, resolveSectionOrder, toHref } from "@/lib/resumeFormat";
import { TEMPLATE_CONFIG } from "@/components/resume/templates";

// A4 at 96dpi: 794 x 1123 px. In DOCX, 1 inch = 914400 EMU and A4 = 8.27" x 11.69".
// Page size in twentieths of a point (DXA): A4 = 11906 x 16838.
const PAGE_DXA = { a4: { w: 11906, h: 16838 }, letter: { w: 12240, h: 15840 } };

// Image size in pixels for docx ImageRun.transformation (docx converts px -> EMU).
// Fill the full A4 page edge-to-edge (no margins) so the DOCX visually matches the PDF.

async function dataUrlToUint8(dataUrl: string): Promise<Uint8Array> {
  const res = await fetch(dataUrl);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Build a DOCX where each provided PNG data URL becomes one full A4 page,
 * matching the PDF export pixel-for-pixel.
 */
export async function buildDocxFromPageImages(pageDataUrls: string[], pageSize: ResumeSettings["pageSize"] = "a4"): Promise<Blob> {
  const px = PAGE_SIZES[pageSize] ?? PAGE_SIZES.a4;
  const dxa = PAGE_DXA[pageSize] ?? PAGE_DXA.a4;
  const children: Paragraph[] = [];
  for (let i = 0; i < pageDataUrls.length; i++) {
    const bytes = await dataUrlToUint8(pageDataUrls[i]);
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 0, line: 240 },
        children: [
          new ImageRun({
            type: "png",
            data: bytes,
            transformation: { width: px.w, height: px.h - 2 },
            altText: {
              title: `Resume page ${i + 1}`,
              description: `Resume page ${i + 1}`,
              name: `page-${i + 1}`,
            },
          }),
        ],
        pageBreakBefore: i > 0,
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: dxa.w, height: dxa.h, orientation: PageOrientation.PORTRAIT },
            margin: { top: 0, right: 0, bottom: 0, left: 0, header: 0, footer: 0, gutter: 0 },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBlob(doc);
}

/**
 * Build a Word document made of real, editable text: one column, standard headings,
 * the resume's accent color. Simpler than the chosen template on purpose — this is the
 * version to edit in Word or upload to an applicant tracking system.
 */
export async function buildEditableDocx(data: ResumeData, settings: ResumeSettings): Promise<Blob> {
  const accent = (settings.accentColor || "#2563eb").replace("#", "");
  const cfg = TEMPLATE_CONFIG[settings.template];
  const hidden = new Set(settings.hiddenSections || []);
  const dxa = PAGE_DXA[settings.pageSize] ?? PAGE_DXA.a4;
  const margin = 1000;
  const rightTab = dxa.w - margin * 2;
  const p = data.personal;
  const out: Paragraph[] = [];
  const font = "Calibri";
  const run = (text: string, o: Partial<{ bold: boolean; italics: boolean; color: string; size: number }> = {}) =>
    new TextRun({ text, font, size: o.size ?? 21, bold: o.bold, italics: o.italics, color: o.color });

  out.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [run(p.fullName || "Your Name", { bold: true, size: 40 })] }));
  if (p.jobTitle) out.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [run(p.jobTitle, { color: accent, size: 24 })] }));
  const contact: (TextRun | ExternalHyperlink)[] = [];
  const addContact = (text: string, href?: string) => {
    if (!text.trim()) return;
    if (contact.length) contact.push(run("  |  ", { color: "777777" }));
    contact.push(href ? new ExternalHyperlink({ link: href, children: [run(text, { color: "333333" })] }) : run(text, { color: "333333" }));
  };
  addContact(p.email, toHref("email", p.email));
  addContact(p.phone, toHref("phone", p.phone));
  addContact(p.location);
  addContact(p.website, toHref("url", p.website));
  addContact(p.linkedin, toHref("url", p.linkedin));
  if (contact.length) out.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: contact }));

  const heading = (text: string) =>
    out.push(new Paragraph({
      spacing: { before: 240, after: 80 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: accent, space: 2 } },
      children: [run(text.toUpperCase(), { bold: true, color: accent, size: 22 })],
    }));
  const entry = (primary: string, secondary: string, date: string, location = "") => {
    const left = [run(primary || secondary, { bold: true })];
    if (primary && secondary) left.push(run(`, ${secondary}`));
    if (location) left.push(run(` — ${location}`, { color: "555555" }));
    out.push(new Paragraph({
      spacing: { before: 100, after: 20 },
      tabStops: [{ type: TabStopType.RIGHT, position: rightTab }],
      children: date ? [...left, run(`\t${date}`, { color: "555555" })] : left,
    }));
  };
  const lines = (text: string, asBullets = true) =>
    bullets(text).forEach((b) =>
      out.push(new Paragraph({ bullet: asBullets ? { level: 0 } : undefined, spacing: { after: 20 }, children: [run(b)] })));
  const label = (key: string, fallback: string) => settings.sectionTitles?.[key]?.trim() || cfg?.labels?.[key] || fallback;

  for (const key of resolveSectionOrder(data, settings, cfg?.order)) {
    if (hidden.has(key)) continue;
    if (key === "summary" && data.summary.trim()) {
      heading(label(key, SECTION_LABELS.summary));
      data.summary.split("\n").filter((t) => t.trim()).forEach((t) => out.push(new Paragraph({ spacing: { after: 60 }, children: [run(t.trim())] })));
    } else if (key === "experience" && data.experience.length) {
      heading(label(key, SECTION_LABELS.experience));
      data.experience.forEach((e) => { entry(e.title, e.company, dateRange(e.startDate, e.endDate, e.current), e.location); lines(e.description); });
    } else if (key === "education" && data.education.length) {
      heading(label(key, SECTION_LABELS.education));
      data.education.forEach((e) => { entry(e.degree, e.school, dateRange(e.startDate, e.endDate), e.location); lines(e.description, false); });
    } else if (key === "projects" && data.projects.length) {
      heading(label(key, SECTION_LABELS.projects));
      data.projects.forEach((x) => { entry(x.name, x.techStack, x.link); lines(x.description); });
    } else if (key === "skills" && data.skills.technical.length + data.skills.soft.length) {
      heading(label(key, SECTION_LABELS.skills));
      if (data.skills.technical.length) out.push(new Paragraph({ spacing: { after: 40 }, children: [run("Technical: ", { bold: true }), run(data.skills.technical.join(", "))] }));
      if (data.skills.soft.length) out.push(new Paragraph({ spacing: { after: 40 }, children: [run("Soft skills: ", { bold: true }), run(data.skills.soft.join(", "))] }));
    } else if (key === "certifications" && data.certifications.length) {
      heading(label(key, SECTION_LABELS.certifications));
      data.certifications.forEach((c) => entry(c.name, c.issuer, formatDate(c.date)));
    } else if (key === "personalDetails") {
      const rows = [["Date of Birth", p.dateOfBirth], ["Gender", p.gender], ["Marital Status", p.maritalStatus], ["Languages Known", p.languages]].filter((r) => r[1]?.trim());
      if (rows.length) {
        heading(label(key, SECTION_LABELS.personalDetails));
        rows.forEach(([k, v]) => out.push(new Paragraph({ spacing: { after: 20 }, children: [run(`${k}: `, { bold: true }), run(v)] })));
      }
    } else {
      const custom = data.customSections.find((c) => customKey(c.id) === key);
      const items = custom?.items.filter((it) => it.title || it.subtitle || it.description.trim()) || [];
      if (custom && items.length) {
        heading(custom.title || "Additional Information");
        items.forEach((it) => { if (it.title || it.subtitle) entry(it.title, it.subtitle, formatDate(it.date)); lines(it.description); });
      }
    }
  }

  const doc = new Document({
    sections: [{
      properties: { page: { size: { width: dxa.w, height: dxa.h, orientation: PageOrientation.PORTRAIT }, margin: { top: margin, right: margin, bottom: margin, left: margin } } },
      children: out,
    }],
  });
  return await Packer.toBlob(doc);
}
