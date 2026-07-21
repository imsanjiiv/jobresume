import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from "docx";
import { ResumeData } from "@/types/resume";

const heading = (text: string) =>
  new Paragraph({
    spacing: { before: 200, after: 100 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: "0EA5E9", space: 2 },
    },
    children: [
      new TextRun({ text: text.toUpperCase(), bold: true, size: 24, color: "0EA5E9" }),
    ],
  });

const line = (text: string, opts: { bold?: boolean; size?: number; italic?: boolean } = {}) =>
  new Paragraph({
    spacing: { after: 60 },
    children: [new TextRun({ text, bold: opts.bold, italics: opts.italic, size: opts.size ?? 20 })],
  });

const bullet = (text: string) =>
  new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 40 },
    children: [new TextRun({ text, size: 20 })],
  });

const fmtDate = (d: string) => {
  if (!d) return "";
  const [y, m] = d.split("-");
  if (!m) return y || d;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[parseInt(m, 10) - 1] || m} ${y}`;
};

export async function exportResumeAsDocx(data: ResumeData): Promise<Blob> {
  const children: Paragraph[] = [];
  const p = data.personal;

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [new TextRun({ text: p.fullName || "", bold: true, size: 40 })],
    })
  );
  if (p.jobTitle) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ text: p.jobTitle, size: 24, color: "0EA5E9" })],
      })
    );
  }
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join("  |  ");
  if (contact) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        children: [new TextRun({ text: contact, size: 18 })],
      })
    );
  }

  const details = [
    p.dateOfBirth && `DOB: ${p.dateOfBirth}`,
    p.gender && `Gender: ${p.gender}`,
    p.maritalStatus && `Marital Status: ${p.maritalStatus}`,
    p.languages && `Languages: ${p.languages}`,
  ].filter(Boolean) as string[];
  if (details.length) {
    children.push(heading("Personal Details"));
    details.forEach((d) => children.push(line(d)));
  }

  if (data.summary?.trim()) {
    children.push(heading("Summary"));
    children.push(line(data.summary));
  }

  if (data.experience?.length) {
    children.push(heading("Experience"));
    data.experience.forEach((e) => {
      children.push(line(`${e.title}${e.company ? " — " + e.company : ""}`, { bold: true }));
      const meta = [e.location, `${fmtDate(e.startDate)}${e.startDate || e.endDate || e.current ? " – " : ""}${e.current ? "Present" : fmtDate(e.endDate)}`]
        .filter(Boolean)
        .join("  •  ");
      if (meta) children.push(line(meta, { italic: true, size: 18 }));
      (e.description || "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .forEach((l) => children.push(bullet(l.replace(/^[-•*]\s*/, ""))));
    });
  }

  if (data.projects?.length) {
    children.push(heading("Projects"));
    data.projects.forEach((pr) => {
      children.push(line(pr.name, { bold: true }));
      const meta = [pr.techStack, pr.link].filter(Boolean).join("  •  ");
      if (meta) children.push(line(meta, { italic: true, size: 18 }));
      (pr.description || "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .forEach((l) => children.push(bullet(l.replace(/^[-•*]\s*/, ""))));
    });
  }

  if (data.education?.length) {
    children.push(heading("Education"));
    data.education.forEach((ed) => {
      children.push(line(`${ed.degree}${ed.school ? " — " + ed.school : ""}`, { bold: true }));
      const meta = [ed.location, `${fmtDate(ed.startDate)}${ed.startDate || ed.endDate ? " – " : ""}${fmtDate(ed.endDate)}`]
        .filter(Boolean)
        .join("  •  ");
      if (meta) children.push(line(meta, { italic: true, size: 18 }));
      if (ed.description) children.push(line(ed.description));
    });
  }

  const tech = data.skills?.technical?.filter(Boolean) ?? [];
  const soft = data.skills?.soft?.filter(Boolean) ?? [];
  if (tech.length || soft.length) {
    children.push(heading("Skills"));
    if (tech.length) children.push(line(`Technical: ${tech.join(", ")}`));
    if (soft.length) children.push(line(`Soft: ${soft.join(", ")}`));
  }

  if (data.certifications?.length) {
    children.push(heading("Certifications"));
    data.certifications.forEach((c) => {
      const parts = [c.name, c.issuer, fmtDate(c.date)].filter(Boolean).join(" — ");
      children.push(bullet(parts));
    });
  }

  const doc = new Document({
    styles: {
      default: { document: { run: { font: "Calibri", size: 20 } } },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBlob(doc);
}
