import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, ImageRun, Packer, PageOrientation, Paragraph,
  ShadingType, TabStopType, Table, TableCell, TableLayoutType, TableRow, TextRun, VerticalAlign, WidthType,
} from "docx";
import { DEFAULT_SETTINGS, ResumeData, ResumeSettings } from "@/types/resume";
import { SECTION_LABELS, bullets, customKey, dateRange, formatDate, resolveSectionOrder, toHref } from "@/lib/resumeFormat";
import { TEMPLATE_CONFIG, TemplateConfig } from "@/components/resume/templates";

// Page size in twentieths of a point (DXA).
const PAGE_DXA = { a4: { w: 11906, h: 16838 }, letter: { w: 12240, h: 15840 } };
const MARGIN_DXA = { narrow: 420, normal: 600, wide: 840 }; // 28 / 40 / 56 px
const SPACE = { compact: { sec: 150, item: 75 }, normal: { sec: 240, item: 120 }, relaxed: { sec: 360, item: 180 } };

/** Fonts every copy of Word has, chosen to look like the resume's own font. */
function wordFont(cfg: TemplateConfig, settings: ResumeSettings): string {
  if (cfg.font?.includes("monospace")) return "Consolas";
  if (cfg.font?.includes("serif") || settings.fontFamily === "lora" || settings.fontFamily === "merri") return "Georgia";
  return "Calibri";
}

function photoRun(dataUrl: string, size: number): ImageRun | null {
  const m = dataUrl.match(/^data:image\/(png|jpe?g);base64,(.+)$/);
  if (!m) return null;
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new ImageRun({ type: m[1] === "png" ? "png" : "jpg", data: bytes, transformation: { width: size, height: size } });
}

/**
 * The Word download: real, editable text laid out and coloured like the chosen template —
 * same fonts family, accent colour, heading style, header style, section order, hidden
 * sections and side column. Word cannot reproduce every decoration (skill chips, timeline
 * dots, rounded photo), so those become plain text; nothing the user typed is left out.
 */
export async function buildResumeDocx(data: ResumeData, settingsIn: ResumeSettings): Promise<Blob> {
  const settings = { ...DEFAULT_SETTINGS, ...settingsIn };
  const cfg = TEMPLATE_CONFIG[settings.template] ?? TEMPLATE_CONFIG.professional;
  const accent = (settings.accentColor || DEFAULT_SETTINGS.accentColor).replace("#", "");
  const hidden = new Set(settings.hiddenSections || []);
  const dxa = PAGE_DXA[settings.pageSize] ?? PAGE_DXA.a4;
  const margin = MARGIN_DXA[settings.margins] ?? MARGIN_DXA.normal;
  const sp = SPACE[settings.spacing] ?? SPACE.normal;
  const font = wordFont(cfg, settings);
  const base = Math.round((cfg.base ?? 12) * (settings.fontScale || 1) * 1.5); // px → half-points
  const line = Math.round((settings.lineHeight || 1.5) * 200); // 240 = single; resume text is tighter in Word
  const p = data.personal;
  const sideTone = cfg.sidebar?.tone;

  interface Ctx { side: boolean; ink?: string; muted: string; accent: string; width: number }
  const mainCtx = (width: number): Ctx => ({ side: false, muted: "666666", accent, width });
  const sideCtx = (width: number): Ctx =>
    sideTone === "accent" ? { side: true, ink: "FFFFFF", muted: "FFFFFF", accent: "FFFFFF", width } : { side: true, muted: "666666", accent, width };

  type RunOpt = Partial<{ bold: boolean; italics: boolean; color: string; size: number; caps: boolean; spacing: number; fill: string }>;
  const run = (text: string, o: RunOpt = {}, c?: Ctx) =>
    new TextRun({
      text, font, size: Math.round(o.size ?? base), bold: o.bold, italics: o.italics,
      color: o.color ?? c?.ink, allCaps: o.caps, characterSpacing: o.spacing,
      shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined,
    });
  const para = (children: (TextRun | ExternalHyperlink | ImageRun)[], o: Record<string, unknown> = {}) =>
    new Paragraph({ spacing: { before: 0, after: 40, line }, ...o, children } as any);

  const contacts = [
    { t: p.email, h: toHref("email", p.email) },
    { t: p.phone, h: toHref("phone", p.phone) },
    { t: p.location, h: undefined },
    { t: p.website, h: toHref("url", p.website) },
    { t: p.linkedin, h: toHref("url", p.linkedin) },
  ].filter((c) => c.t && c.t.trim());
  const contactRun = (c: { t: string; h?: string }, color?: string) => {
    const r = run(c.t, { size: base * 0.92, color });
    return c.h ? new ExternalHyperlink({ link: c.h, children: [r] }) : r;
  };
  const photo = settings.showPhoto && p.photo ? photoRun(p.photo, 72) : null;

  // ---------- header ----------
  const header = (): (Paragraph | Table)[] => {
    const h = cfg.header;
    const centered = h === "centerThick" || h === "centerPlain" || h === "centerRule";
    const filled = h === "card" || h === "cardSolid" || h === "bleed";
    const accentName = h === "modern" || h === "serifLarge" || h === "thickRule";
    const accentJob = ["ruleBelow", "centerThick", "terminal", "split", "accentTitle"].includes(h);
    const ruled = ["ruleBelow", "centerThick", "centerRule", "thickRule"].includes(h);
    const ink = filled ? "FFFFFF" : undefined;
    const common = {
      alignment: centered ? AlignmentType.CENTER : AlignmentType.LEFT,
    };
    const out: Paragraph[] = [];
    if (photo) out.push(para([photo], { ...common, spacing: { before: 0, after: 80 } }));
    if (h === "terminal") out.push(para([run("~/resume.md", { color: accent, size: base * 0.83 })], common));
    out.push(para(
      [run(p.fullName.trim() || "Your Name", { bold: h !== "serifLarge" && h !== "light", size: base * (h === "light" || h === "split" || h === "terminal" ? 2 : 2.5), color: ink ?? (accentName ? accent : undefined), caps: h === "cardSolid" })],
      { ...common, spacing: { before: 0, after: 20, line: 276 } },
    ));
    if (p.jobTitle.trim()) {
      out.push(para(
        [run((h === "terminal" ? "> " : "") + p.jobTitle, { size: base * 1.17, color: ink ?? (accentJob ? accent : "555555"), italics: h === "serifLarge" || h === "centerRule", caps: h === "centerThick" })],
        { ...common, spacing: { before: 0, after: 40, line } },
      ));
    }
    if (contacts.length) {
      const kids: (TextRun | ExternalHyperlink)[] = [];
      contacts.forEach((c, i) => {
        if (i) kids.push(run("   |   ", { size: base * 0.92, color: ink ?? "999999" }));
        kids.push(contactRun(c, ink ?? "555555"));
      });
      out.push(para(kids, {
        ...common,
        spacing: { before: 0, after: filled ? 0 : 60, line },
        ...(ruled ? { border: { bottom: { style: BorderStyle.SINGLE, size: h === "thickRule" ? 24 : h === "centerThick" ? 12 : 6, color: h === "centerRule" ? "A3A3A3" : accent, space: 8 } } } : {}),
      }));
    }
    if (!filled) return out;
    // Coloured header box: one shaded table cell, so the colour is continuous behind every line.
    const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const borders = { top: none, bottom: none, left: none, right: none };
    const w = h === "bleed" ? dxa.w : dxa.w - margin * 2;
    return [
      new Table({
        width: { size: w, type: WidthType.DXA }, columnWidths: [w], layout: TableLayoutType.FIXED,
        indent: h === "bleed" ? { size: -margin, type: WidthType.DXA } : undefined,
        borders: { ...borders, insideHorizontal: none, insideVertical: none },
        rows: [new TableRow({ children: [new TableCell({
          width: { size: w, type: WidthType.DXA }, borders,
          shading: { type: ShadingType.CLEAR, fill: accent, color: "auto" },
          margins: { top: 300, bottom: 300, left: h === "bleed" ? margin : 300, right: 300 },
          children: out,
        })] })],
      }),
      para([run("", { size: 4 })], { spacing: { before: 0, after: 0, line: 60 } }),
    ];
  };

  // ---------- section headings ----------
  const label = (key: string, fallback: string) => settings.sectionTitles?.[key]?.trim() || cfg.labels?.[key] || fallback;
  const heading = (text: string, c: Ctx): Paragraph => {
    const t = cfg.titleCase === "lower" ? text.toLowerCase() : text;
    const sp0 = { before: sp.sec, after: 90, line: 260 };
    if (c.side) return para([run(t, { bold: true, caps: true, spacing: 28, size: base * 0.83, color: c.accent })], { spacing: sp0, keepNext: true });
    switch (cfg.title) {
      case "minimalCaps": return para([run(t, { bold: true, caps: true, spacing: 40, size: base * 0.83, color: "737373" })], { spacing: sp0, keepNext: true });
      case "ruled": return para([run(t, { bold: true, caps: true, spacing: 20, size: base * 1.08, color: "262626" })], { spacing: sp0, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "D4D4D4", space: 3 } } });
      case "pill": return para([run(`  ${t}  `, { bold: true, size: base * 1.08, color: "FFFFFF", fill: accent })], { spacing: sp0, keepNext: true });
      case "hash": return para([run(`# ${t}`, { bold: true, caps: true, color: accent })], { spacing: sp0, keepNext: true });
      case "italic": return para([run(t, { italics: true, size: base * 1.45, color: accent })], { spacing: sp0, keepNext: true });
      case "accentRule": return para([run(t, { bold: true, caps: cfg.titleCase === "upper" })], { spacing: sp0, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: accent, space: 2 } } });
      default: return para([run(t, { bold: true, caps: true, spacing: 36, size: base * 0.95, color: accent })], { spacing: sp0, keepNext: true });
    }
  };

  // ---------- entries ----------
  const entry = (c: Ctx, index: number, primary: string, secondary: string, date: string, location: string, link?: string): Paragraph[] => {
    const out: Paragraph[] = [];
    const a = primary || secondary;
    const b = primary ? secondary : "";
    if (!a && !date && !location) return out;
    const before = index ? sp.item : 0;
    const dateRunOf = () => (link ? new ExternalHyperlink({ link, children: [run(date, { size: base * 0.92, color: c.muted })] }) : run(date, { size: base * 0.92, color: c.muted }, c));
    if (c.side || cfg.entry === "lines" || cfg.entry === "below") {
      const first = [run(a, { bold: true }, c)];
      if (!c.side && cfg.entry === "below" && b) first.push(run(`${cfg.entrySep || " · "}${b}`, { color: "555555" }));
      out.push(para(first, { spacing: { before, after: 10, line }, keepNext: true }));
      const second: (TextRun | ExternalHyperlink)[] = [];
      if ((c.side || cfg.entry === "lines") && b) second.push(run(b, { size: base * 0.92 }, c));
      if (date) { if (second.length) second.push(run(" · ", { size: base * 0.92 }, c)); second.push(dateRunOf()); }
      if (location) { if (second.length) second.push(run(" · ", { size: base * 0.92 }, c)); second.push(run(location, { size: base * 0.92, color: c.muted }, c)); }
      if (second.length) out.push(para(second, { spacing: { before: 0, after: 20, line } }));
      return out;
    }
    const left: (TextRun | ExternalHyperlink)[] = [];
    if (cfg.entry === "run" && cfg.runMarker) left.push(run(`${cfg.runMarker} `, { color: accent }));
    if (cfg.entry === "companyFirst" && b) {
      left.push(run(b, { bold: true }));
      if (location) left.push(run(`, ${location}`));
    } else {
      left.push(run(a, { bold: true, caps: cfg.primaryClass?.includes("uppercase") }));
      if (b && cfg.entry !== "stacked") left.push(run(`${cfg.entrySep || " · "}${b}`, { color: "555555" }));
    }
    if (date) { left.push(run("\t")); left.push(dateRunOf()); }
    out.push(para(left, { spacing: { before, after: 10, line }, keepNext: true, tabStops: [{ type: TabStopType.RIGHT, position: c.width }] }));
    if (cfg.entry === "companyFirst" && b) out.push(para([run(a, { italics: true })], { spacing: { before: 0, after: 10, line } }));
    else if (cfg.entry === "stacked" && (b || location)) out.push(para([run([b, location].filter(Boolean).join(" · "), { italics: true, size: base * 0.92, color: "555555" })], { spacing: { before: 0, after: 10, line } }));
    else if (location && !(cfg.entry === "companyFirst" && b)) out.push(para([run(location, { size: base * 0.92, color: "737373" })], { spacing: { before: 0, after: 10, line } }));
    return out;
  };
  const lines = (c: Ctx, text: string, asBullets: boolean): Paragraph[] =>
    bullets(text).map((b) =>
      asBullets && !c.side
        ? para([run(b)], { bullet: { level: 0 }, spacing: { before: 0, after: 20, line } })
        : para([run(b, { size: base * 0.92, color: c.side ? undefined : "555555" }, c)], { spacing: { before: 0, after: 20, line } }));

  // ---------- sections ----------
  const section = (key: string, c: Ctx): Paragraph[] => {
    if (hidden.has(key)) return [];
    const H = (fallback: string) => heading(label(key, fallback), c);
    if (key === "summary") {
      const paras = data.summary.split("\n").map((s) => s.trim()).filter(Boolean);
      return paras.length ? [H(SECTION_LABELS.summary), ...paras.map((t) => para([run(t, {}, c)], { spacing: { before: 0, after: 60, line } }))] : [];
    }
    if (key === "experience") {
      const items = data.experience.filter((e) => e.title || e.company || e.description.trim());
      return items.length ? [H(SECTION_LABELS.experience), ...items.flatMap((e, i) => [...entry(c, i, e.title, e.company, dateRange(e.startDate, e.endDate, e.current), e.location), ...lines(c, e.description, true)])] : [];
    }
    if (key === "education") {
      const items = data.education.filter((e) => e.degree || e.school || e.description.trim());
      return items.length ? [H(SECTION_LABELS.education), ...items.flatMap((e, i) => [...entry(c, i, e.degree, e.school, dateRange(e.startDate, e.endDate), e.location), ...lines(c, e.description, false)])] : [];
    }
    if (key === "projects") {
      const items = data.projects.filter((x) => x.name || x.description.trim());
      return items.length ? [H(SECTION_LABELS.projects), ...items.flatMap((x, i) => [...entry(c, i, x.name, x.techStack, x.link.trim(), "", toHref("url", x.link)), ...lines(c, x.description, true)])] : [];
    }
    if (key === "skills") {
      const all = Array.from(new Set([...data.skills.technical, ...data.skills.soft].map((s) => s.trim()).filter(Boolean)));
      if (!all.length) return [];
      if (c.side) return [H(SECTION_LABELS.skills), ...all.map((s) => para([run(`• ${s}`, { size: base * 0.92 }, c)], { spacing: { before: 0, after: 10, line } }))];
      const sep = cfg.skills === "inline" ? cfg.skillSep || ", " : "  •  ";
      return [H(SECTION_LABELS.skills), para([run(all.join(sep), { color: cfg.skills === "inline" ? undefined : accent })], { spacing: { before: 0, after: 40, line } })];
    }
    if (key === "certifications") {
      const items = data.certifications.filter((x) => x.name || x.issuer);
      if (!items.length) return [];
      return [H(SECTION_LABELS.certifications), ...items.map((x) => {
        const kids = [run(x.name, { bold: true }, c)];
        if (x.name && x.issuer) kids.push(run(" · ", {}, c));
        if (x.issuer) kids.push(run(x.issuer, {}, c));
        if (x.date) kids.push(run(c.side ? ` · ${formatDate(x.date)}` : `\t${formatDate(x.date)}`, { size: base * 0.92, color: c.muted }, c));
        return para(kids, { spacing: { before: 0, after: 30, line }, tabStops: [{ type: TabStopType.RIGHT, position: c.width }] });
      })];
    }
    if (key === "personalDetails") {
      const rows = [["Date of Birth", p.dateOfBirth], ["Gender", p.gender], ["Marital Status", p.maritalStatus], ["Languages Known", p.languages]].filter((r) => r[1]?.trim());
      return rows.length ? [H(SECTION_LABELS.personalDetails), ...rows.map(([k, v]) => para([run(`${k}: `, { size: base * 0.92, color: c.muted }, c), run(v, { size: base * 0.92 }, c)], { spacing: { before: 0, after: 20, line } }))] : [];
    }
    const custom = data.customSections.find((x) => customKey(x.id) === key);
    const items = custom?.items.filter((it) => it.title || it.subtitle || it.description.trim()) || [];
    if (!custom || !items.length) return [];
    return [heading(custom.title || "Additional Information", c), ...items.flatMap((it, i) => [...entry(c, i, it.title, it.subtitle, formatDate(it.date), ""), ...lines(c, it.description, true)])];
  };

  const order = resolveSectionOrder(data, settings, cfg.order);
  const sideKeys = new Set(cfg.sidebar?.sections || []);
  let children: (Paragraph | Table)[];
  let pageMargin = margin;

  if (cfg.sidebar) {
    // Two-column designs: a borderless table, the side column shaded like the template.
    pageMargin = 0;
    const sideW = Math.round(dxa.w * (parseFloat(cfg.sidebar.width) / 100));
    const mainW = dxa.w - sideW;
    const sc = sideCtx(sideW - 640);
    const mc = mainCtx(mainW - 800);
    const side: Paragraph[] = [];
    if (photo) side.push(para([photoRun(p.photo!, 96)!], { spacing: { before: 0, after: 120 } }));
    side.push(para([run(p.fullName.trim() || "Your Name", { bold: true, size: base * 1.8 }, sc)], { spacing: { before: 0, after: 20, line: 276 } }));
    if (p.jobTitle.trim()) side.push(para([run(p.jobTitle, { size: base * 0.95, color: sc.ink ?? accent })], { spacing: { before: 0, after: 40, line } }));
    if (contacts.length) {
      side.push(heading("Contact", sc));
      contacts.forEach((c) => side.push(para([contactRun(c, sc.ink ?? "333333")], { spacing: { before: 0, after: 10, line } })));
    }
    for (const k of order) if (sideKeys.has(k)) side.push(...section(k, sc));
    const main: Paragraph[] = [];
    for (const k of order) if (!sideKeys.has(k)) main.push(...section(k, mc));
    if (!main.length) main.push(para([run("")]));
    const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const borders = { top: none, bottom: none, left: none, right: none };
    children = [
      new Table({
        width: { size: dxa.w, type: WidthType.DXA },
        columnWidths: [sideW, mainW],
        layout: TableLayoutType.FIXED,
        borders: { ...borders, insideHorizontal: none, insideVertical: none },
        rows: [new TableRow({
          height: { value: dxa.h - 40, rule: "atLeast" as any },
          children: [
            new TableCell({ width: { size: sideW, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.TOP, shading: { type: ShadingType.CLEAR, fill: sideTone === "accent" ? accent : "F5F5F5", color: "auto" }, margins: { top: margin, bottom: margin, left: 360, right: 280 }, children: side }),
            new TableCell({ width: { size: mainW, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.TOP, margins: { top: margin, bottom: margin, left: 400, right: 400 }, children: main }),
          ],
        })],
      }),
      para([run("", { size: 2 })], { spacing: { before: 0, after: 0, line: 20 } }),
    ];
  } else {
    const c = mainCtx(dxa.w - margin * 2);
    children = [...header()];
    for (const k of order) children.push(...section(k, c));
  }

  const doc = new Document({
    sections: [{
      properties: { page: { size: { width: dxa.w, height: dxa.h, orientation: PageOrientation.PORTRAIT }, margin: { top: pageMargin, right: pageMargin, bottom: pageMargin, left: pageMargin, header: 0, footer: 0 } } },
      children,
    }],
  });
  return await Packer.toBlob(doc);
}
