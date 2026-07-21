import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  HeightRule,
  VerticalAlign,
} from "docx";
import { ResumeData } from "@/types/resume";

/* ---------- helpers ---------- */

const ACCENT = "0EA5E9";
const MUTED = "6B7280";
const RULE = "D1D5DB";

const fmtDate = (d: string) => {
  if (!d) return "";
  const [y, m] = d.split("-");
  if (!m) return y || d;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[parseInt(m, 10) - 1] || m} ${y}`;
};

const range = (start: string, end: string, current?: boolean) => {
  const s = fmtDate(start);
  const e = current ? "Present" : fmtDate(end);
  if (!s && !e) return "";
  return `${s}${s || e ? " – " : ""}${e}`;
};

const bulletsFrom = (text: string) =>
  (text || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^[-•*]\s*/, ""));

const P = (
  text: string,
  opts: {
    bold?: boolean;
    italic?: boolean;
    size?: number;
    color?: string;
    font?: string;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    after?: number;
    before?: number;
  } = {}
) =>
  new Paragraph({
    alignment: opts.align,
    spacing: { after: opts.after ?? 60, before: opts.before ?? 0 },
    children: [
      new TextRun({
        text,
        bold: opts.bold,
        italics: opts.italic,
        size: opts.size ?? 20,
        color: opts.color,
        font: opts.font,
      }),
    ],
  });

const Bullet = (text: string, font?: string) =>
  new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 40 },
    children: [new TextRun({ text, size: 20, font })],
  });

/* ---------- style resolver ---------- */

export type DocxStyle = "modern" | "classic" | "sidebar" | "minimal";

export function resolveDocxStyle(templateId?: string): DocxStyle {
  const t = (templateId || "").toLowerCase();
  if (["classic", "professional", "executive", "academic", "elegant"].includes(t)) return "classic";
  if (["sidebar", "timeline", "creative"].includes(t)) return "sidebar";
  if (["minimal", "compact", "technical", "simple"].includes(t)) return "minimal";
  return "modern"; // modern, gradient, bold, infographic, monogram, unknown
}

/* ---------- shared section builders (single column) ---------- */

type HeadingFn = (label: string) => Paragraph;

function personalDetails(data: ResumeData) {
  const p = data.personal;
  return [
    p.dateOfBirth && `Date of Birth: ${p.dateOfBirth}`,
    p.gender && `Gender: ${p.gender}`,
    p.maritalStatus && `Marital Status: ${p.maritalStatus}`,
    p.languages && `Languages: ${p.languages}`,
  ].filter(Boolean) as string[];
}

function buildBodySections(
  data: ResumeData,
  h: HeadingFn,
  font: string,
  opts: { includePersonal?: boolean; includeSkills?: boolean } = {}
): Paragraph[] {
  const { includePersonal = true, includeSkills = true } = opts;
  const out: Paragraph[] = [];

  if (data.summary?.trim()) {
    out.push(h("Summary"));
    out.push(P(data.summary, { font }));
  }

  if (data.experience?.length) {
    out.push(h("Experience"));
    data.experience.forEach((e) => {
      out.push(P(`${e.title}${e.company ? " — " + e.company : ""}`, { bold: true, font }));
      const meta = [e.location, range(e.startDate, e.endDate, e.current)].filter(Boolean).join("  •  ");
      if (meta) out.push(P(meta, { italic: true, size: 18, color: MUTED, font }));
      bulletsFrom(e.description).forEach((l) => out.push(Bullet(l, font)));
    });
  }

  if (data.projects?.length) {
    out.push(h("Projects"));
    data.projects.forEach((pr) => {
      out.push(P(pr.name, { bold: true, font }));
      const meta = [pr.techStack, pr.link].filter(Boolean).join("  •  ");
      if (meta) out.push(P(meta, { italic: true, size: 18, color: MUTED, font }));
      bulletsFrom(pr.description).forEach((l) => out.push(Bullet(l, font)));
    });
  }

  if (data.education?.length) {
    out.push(h("Education"));
    data.education.forEach((ed) => {
      out.push(P(`${ed.degree}${ed.school ? " — " + ed.school : ""}`, { bold: true, font }));
      const meta = [ed.location, range(ed.startDate, ed.endDate)].filter(Boolean).join("  •  ");
      if (meta) out.push(P(meta, { italic: true, size: 18, color: MUTED, font }));
      if (ed.description) out.push(P(ed.description, { font }));
    });
  }

  if (includeSkills) {
    const tech = data.skills?.technical?.filter(Boolean) ?? [];
    const soft = data.skills?.soft?.filter(Boolean) ?? [];
    if (tech.length || soft.length) {
      out.push(h("Skills"));
      if (tech.length) out.push(P(`Technical: ${tech.join(", ")}`, { font }));
      if (soft.length) out.push(P(`Soft: ${soft.join(", ")}`, { font }));
    }
  }

  if (data.certifications?.length) {
    out.push(h("Certifications"));
    data.certifications.forEach((c) => {
      const parts = [c.name, c.issuer, fmtDate(c.date)].filter(Boolean).join(" — ");
      out.push(Bullet(parts, font));
    });
  }

  if (includePersonal) {
    const details = personalDetails(data);
    if (details.length) {
      out.push(h("Personal Details"));
      details.forEach((d) => out.push(P(d, { font })));
    }
  }

  return out;
}

/* ---------- MODERN ---------- */

function buildModernDocx(data: ResumeData): Document {
  const font = "Calibri";
  const p = data.personal;
  const children: Paragraph[] = [];

  children.push(P(p.fullName || "", { bold: true, size: 40, font, after: 40 }));
  if (p.jobTitle) children.push(P(p.jobTitle, { size: 24, color: ACCENT, font, after: 80 }));
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join("  |  ");
  if (contact) children.push(P(contact, { size: 18, color: MUTED, font, after: 160 }));

  const h: HeadingFn = (label) =>
    new Paragraph({
      spacing: { before: 200, after: 100 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: ACCENT, space: 2 } },
      children: [new TextRun({ text: label.toUpperCase(), bold: true, size: 22, color: ACCENT, font })],
    });

  children.push(...buildBodySections(data, h, font));

  return new Document({
    styles: { default: { document: { run: { font, size: 20 } } } },
    sections: [{ properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } }, children }],
  });
}

/* ---------- CLASSIC ---------- */

function buildClassicDocx(data: ResumeData): Document {
  const font = "Cambria";
  const p = data.personal;
  const children: Paragraph[] = [];

  children.push(P(p.fullName || "", { bold: true, size: 44, font, align: AlignmentType.CENTER, after: 40 }));
  if (p.jobTitle)
    children.push(P(p.jobTitle.toUpperCase(), { size: 22, font, align: AlignmentType.CENTER, after: 80 }));
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join("  •  ");
  if (contact)
    children.push(P(contact, { size: 18, font, align: AlignmentType.CENTER, after: 200 }));

  const h: HeadingFn = (label) =>
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 220, after: 120 },
      border: {
        top: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 2 },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 2 },
      },
      children: [
        new TextRun({ text: label.toUpperCase(), bold: true, size: 22, font, characterSpacing: 40 }),
      ],
    });

  children.push(...buildBodySections(data, h, font));

  return new Document({
    styles: { default: { document: { run: { font, size: 20 } } } },
    sections: [{ properties: { page: { margin: { top: 900, right: 900, bottom: 900, left: 900 } } }, children }],
  });
}

/* ---------- MINIMAL ---------- */

function buildMinimalDocx(data: ResumeData): Document {
  const font = "Calibri";
  const p = data.personal;
  const children: Paragraph[] = [];

  children.push(P(p.fullName || "", { bold: true, size: 32, font, after: 40 }));
  if (p.jobTitle) children.push(P(p.jobTitle, { size: 20, color: MUTED, font, after: 80 }));
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join("  ·  ");
  if (contact) children.push(P(contact, { size: 18, color: MUTED, font, after: 160 }));

  const h: HeadingFn = (label) =>
    new Paragraph({
      spacing: { before: 180, after: 80 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 2 } },
      children: [
        new TextRun({ text: label.toUpperCase(), bold: true, size: 20, font, characterSpacing: 60 }),
      ],
    });

  children.push(...buildBodySections(data, h, font));

  return new Document({
    styles: { default: { document: { run: { font, size: 20 } } } },
    sections: [{ properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } }, children }],
  });
}

/* ---------- SIDEBAR ---------- */

function sidebarHeading(label: string, color: string, font: string): Paragraph {
  return new Paragraph({
    spacing: { before: 160, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color, space: 2 } },
    children: [new TextRun({ text: label.toUpperCase(), bold: true, size: 20, color, font })],
  });
}

function buildSidebarDocx(data: ResumeData): Document {
  const font = "Calibri";
  const p = data.personal;

  // LEFT column
  const left: Paragraph[] = [];
  left.push(P(p.fullName || "", { bold: true, size: 28, font, color: "0C4A6E", after: 40 }));
  if (p.jobTitle) left.push(P(p.jobTitle, { size: 20, color: ACCENT, font, after: 160 }));

  left.push(sidebarHeading("Contact", ACCENT, font));
  [p.email, p.phone, p.location, p.website, p.linkedin]
    .filter(Boolean)
    .forEach((c) => left.push(P(c as string, { size: 18, font })));

  const tech = data.skills?.technical?.filter(Boolean) ?? [];
  const soft = data.skills?.soft?.filter(Boolean) ?? [];
  if (tech.length || soft.length) {
    left.push(sidebarHeading("Skills", ACCENT, font));
    if (tech.length) {
      left.push(P("Technical", { bold: true, size: 18, font }));
      tech.forEach((s) => left.push(Bullet(s, font)));
    }
    if (soft.length) {
      left.push(P("Soft", { bold: true, size: 18, font, before: 80 }));
      soft.forEach((s) => left.push(Bullet(s, font)));
    }
  }

  const details = personalDetails(data);
  if (details.length) {
    left.push(sidebarHeading("Personal", ACCENT, font));
    details.forEach((d) => left.push(P(d, { size: 18, font })));
  }

  // RIGHT column
  const right: Paragraph[] = [];
  const h: HeadingFn = (label) =>
    new Paragraph({
      spacing: { before: 160, after: 100 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: ACCENT, space: 2 } },
      children: [new TextRun({ text: label.toUpperCase(), bold: true, size: 22, color: ACCENT, font })],
    });
  right.push(...buildBodySections(data, h, font, { includePersonal: false, includeSkills: false }));
  if (right.length === 0) right.push(P("", { font }));

  const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const cellBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

  const table = new Table({
    width: { size: 10440, type: WidthType.DXA },
    columnWidths: [3640, 6800],
    rows: [
      new TableRow({
        height: { value: 14000, rule: HeightRule.ATLEAST },
        children: [
          new TableCell({
            borders: cellBorders,
            width: { size: 3640, type: WidthType.DXA },
            shading: { fill: "E0F2FE", type: ShadingType.CLEAR, color: "auto" },
            margins: { top: 240, bottom: 240, left: 240, right: 240 },
            verticalAlign: VerticalAlign.TOP,
            children: left,
          }),
          new TableCell({
            borders: cellBorders,
            width: { size: 6800, type: WidthType.DXA },
            margins: { top: 240, bottom: 240, left: 320, right: 240 },
            verticalAlign: VerticalAlign.TOP,
            children: right,
          }),
        ],
      }),
    ],
  });

  return new Document({
    styles: { default: { document: { run: { font, size: 20 } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 540, right: 540, bottom: 540, left: 540 },
          },
        },
        children: [table],
      },
    ],
  });
}

/* ---------- entrypoint ---------- */

export async function exportResumeAsDocx(data: ResumeData, templateId?: string): Promise<Blob> {
  const style = resolveDocxStyle(templateId);
  const doc =
    style === "classic"
      ? buildClassicDocx(data)
      : style === "sidebar"
      ? buildSidebarDocx(data)
      : style === "minimal"
      ? buildMinimalDocx(data)
      : buildModernDocx(data);
  return await Packer.toBlob(doc);
}
