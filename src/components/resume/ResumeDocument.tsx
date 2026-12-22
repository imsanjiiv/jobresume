import type { CSSProperties, ReactNode } from "react";
import { DEFAULT_SETTINGS, FONT_CSS, ResumeData, ResumeSettings } from "@/types/resume";
import { TEMPLATE_CONFIG } from "./templates";
import {
  SECTION_LABELS, bullets, customKey, dateRange, formatDate, resolveSectionOrder, toHref,
} from "@/lib/resumeFormat";

/** The smallest unit the paginator may move to another page. */
export interface Block {
  key: string;
  /** Keep on the same page as the next block (headings). */
  keep?: boolean;
  node: ReactNode;
}

export interface ResumeColumn {
  blocks: Block[];
  style: CSSProperties;
}

/** A resume laid out as blocks, ready to be measured and split into pages. */
export interface ResumeDoc {
  style: CSSProperties;
  /** Vertical padding of every column, needed to know how much fits on a page. */
  padY: number;
  /** Full-width header shown on the first page only. */
  banner?: ReactNode;
  side?: ResumeColumn & { width: string };
  main: ResumeColumn;
}

const SPACING = {
  compact: { sec: 10, item: 5, bullet: 1 },
  normal: { sec: 16, item: 8, bullet: 2 },
  relaxed: { sec: 24, item: 12, bullet: 4 },
};
const MARGINS = { narrow: 28, normal: 40, wide: 56 };
const wrap: CSSProperties = { overflowWrap: "anywhere" };
const small: CSSProperties = { fontSize: "0.92em" };

interface Head {
  primary: string;
  secondary?: string;
  date?: ReactNode;
  location?: string;
}

/**
 * Build the block list for a resume. Pure: same data + settings → same document.
 * Preview, thumbnails, PDF and Word (image) export all render the result of this one function.
 */
export function buildResumeDoc(data: ResumeData, settingsIn: ResumeSettings, links = true): ResumeDoc {
  // Thumbnails sit inside a link or button, where nested links are not allowed.
  const href = (kind: Parameters<typeof toHref>[0], value: string) => (links ? toHref(kind, value) : undefined);
  const settings = { ...DEFAULT_SETTINGS, ...settingsIn };
  const cfg = TEMPLATE_CONFIG[settings.template] ?? TEMPLATE_CONFIG.professional;
  const accent = settings.accentColor || DEFAULT_SETTINGS.accentColor;
  const sp = SPACING[settings.spacing] ?? SPACING.normal;
  const pad = MARGINS[settings.margins] ?? MARGINS.normal;
  const p = data.personal;
  const name = p.fullName.trim() || "Your Name";
  const photo = settings.showPhoto && p.photo ? p.photo : "";
  const sideTone = cfg.sidebar?.tone;
  const hidden = new Set(settings.hiddenSections || []);

  // ---------- small shared pieces ----------
  const contacts = [
    { t: p.email, h: href("email", p.email) },
    { t: p.phone, h: href("phone", p.phone) },
    { t: p.location, h: undefined },
    { t: p.website, h: href("url", p.website) },
    { t: p.linkedin, h: href("url", p.linkedin) },
  ].filter((c) => c.t && c.t.trim());

  const contactEl = (c: { t: string; h?: string }, i: number) =>
    c.h ? <a key={i} href={c.h} style={wrap}>{c.t}</a> : <span key={i} style={wrap}>{c.t}</span>;

  const contactLine = (cls = "text-neutral-600", center = false) =>
    contacts.length ? (
      <div className={`flex flex-wrap gap-x-3 gap-y-0.5 ${center ? "justify-center" : ""} ${cls}`} style={small}>
        {contacts.map(contactEl)}
      </div>
    ) : null;

  const photoImg = (size: number) =>
    photo ? (
      <img src={photo} alt="" className="rounded-full object-cover shrink-0" style={{ width: size, height: size }} />
    ) : null;

  const withPhoto = (content: ReactNode, center = false) => {
    if (!photo) return content;
    if (center) return <><div className="flex justify-center mb-2">{photoImg(72)}</div>{content}</>;
    return (
      <div className="flex items-center gap-4">
        {photoImg(72)}
        <div className="min-w-0 flex-1">{content}</div>
      </div>
    );
  };

  const h1 = (cls: string, style: CSSProperties) => (
    <h1 className={cls} style={{ ...wrap, lineHeight: 1.15, ...style }}>{name}</h1>
  );
  const job = (cls: string, style?: CSSProperties, prefix = "") =>
    p.jobTitle.trim() ? <p className={cls} style={{ ...wrap, ...style }}>{prefix}{p.jobTitle}</p> : null;

  // ---------- header ----------
  let banner: ReactNode;
  let headerNode: ReactNode = null;
  const sideHeader: Block[] = [];
  switch (cfg.header) {
    case "modern":
      headerNode = withPhoto(<>
        {h1("font-bold", { fontSize: "2.5em", color: accent })}
        {job("mt-1 text-neutral-700", { fontSize: "1.17em" })}
        <div className="mt-2">{contactLine()}</div>
        <div className="rounded mt-3" style={{ height: 3, width: 64, background: accent }} />
      </>);
      break;
    case "ruleBelow":
      headerNode = <div className="pb-4 border-b" style={{ borderColor: accent }}>{withPhoto(<>
        {h1("font-bold", { fontSize: "2.5em" })}
        {job("mt-1 font-medium", { fontSize: "1.17em", color: accent })}
        <div className="mt-2">{contactLine()}</div>
      </>)}</div>;
      break;
    case "centerThick":
      headerNode = <div className="text-center pb-4 border-b-2" style={{ borderColor: accent }}>{withPhoto(<>
        {h1("font-bold", { fontSize: "2.5em", letterSpacing: "0.025em" })}
        {job("mt-1 uppercase", { fontSize: "1.1em", letterSpacing: "0.3em", color: accent })}
        <div className="mt-2">{contactLine("text-neutral-600", true)}</div>
      </>, true)}</div>;
      break;
    case "serifLarge":
      headerNode = withPhoto(<>
        {h1("font-normal", { fontSize: "3em", color: accent })}
        {job("mt-1 italic text-neutral-600")}
        <div className="mt-2">{contactLine()}</div>
      </>);
      break;
    case "card":
      headerNode = <div className="p-5 rounded-lg text-white" style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}>{withPhoto(<>
        {h1("font-extrabold", { fontSize: "2.5em" })}
        {job("mt-1 opacity-90")}
        <div className="mt-2">{contactLine("opacity-90")}</div>
      </>)}</div>;
      break;
    case "cardSolid":
      headerNode = <div className="p-5 rounded text-white" style={{ background: accent }}>{withPhoto(<>
        {h1("font-extrabold uppercase", { fontSize: "2.8em" })}
        {job("mt-1 font-semibold opacity-90")}
        <div className="mt-2">{contactLine("opacity-90")}</div>
      </>)}</div>;
      break;
    case "terminal":
      headerNode = withPhoto(<>
        <p style={{ fontSize: "0.83em", color: accent }}>~/resume.md</p>
        {h1("font-bold", { fontSize: "2em" })}
        {job("", { fontSize: "1.17em", color: accent }, "> ")}
        <div className="mt-1">{contactLine()}</div>
      </>);
      break;
    case "light":
      headerNode = withPhoto(<>
        {h1("font-light", { fontSize: "2em", letterSpacing: "0.025em" })}
        {job("mt-1 text-neutral-500", small)}
        <div className="mt-3">{contactLine()}</div>
      </>);
      break;
    case "split":
      headerNode = (
        <div className="flex justify-between items-end gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {photoImg(56)}
            <div className="min-w-0">
              {h1("font-bold", { fontSize: "1.8em" })}
              {job("", { color: accent })}
            </div>
          </div>
          <div className="text-right text-neutral-600 shrink-0" style={{ ...small, maxWidth: "50%" }}>
            {contacts.map((c, i) => <div key={i}>{contactEl(c, i)}</div>)}
          </div>
        </div>
      );
      break;
    case "centerPlain":
      headerNode = <div className="text-center">{withPhoto(<>
        {h1("font-bold", { fontSize: "2em" })}
        {job("text-neutral-700", { fontSize: "1.17em" })}
        <div className="mt-1">{contactLine("text-neutral-600", true)}</div>
      </>, true)}</div>;
      break;
    case "monogram": {
      const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
      headerNode = (
        <div className="flex items-center gap-4">
          {photo ? photoImg(64) : (
            <div className="rounded-full flex items-center justify-center text-white font-bold shrink-0"
              style={{ width: 64, height: 64, fontSize: "2em", background: accent }}>{initials}</div>
          )}
          <div className="min-w-0 flex-1">
            {h1("font-bold", { fontSize: "2.5em" })}
            {job("text-neutral-600", { fontSize: "1.17em" })}
            <div className="mt-1">{contactLine()}</div>
          </div>
        </div>
      );
      break;
    }
    case "accentTitle":
      headerNode = withPhoto(<>
        {h1("font-bold", { fontSize: "2.5em" })}
        {job("", { fontSize: "1.17em", color: accent })}
        <div className="mt-2">{contactLine()}</div>
      </>);
      break;
    case "bleed":
      banner = (
        <div className="text-white" style={{ background: `linear-gradient(135deg, ${accent}, ${accent}80)`, padding: `32px ${pad}px` }}>
          {withPhoto(<>
            {h1("font-extrabold", { fontSize: "3em" })}
            {job("mt-1 opacity-90")}
            <div className="mt-3">{contactLine("opacity-90")}</div>
          </>)}
        </div>
      );
      break;
    case "centerRule":
      headerNode = <div className="text-center pb-3 border-b border-neutral-400">{withPhoto(<>
        {h1("font-bold", { fontSize: "2em" })}
        {job("italic")}
        <div className="mt-1">{contactLine("text-neutral-700", true)}</div>
      </>, true)}</div>;
      break;
    case "thickRule":
      headerNode = <div className="pb-3 border-b-4" style={{ borderColor: accent }}>{withPhoto(<>
        {h1("font-extrabold", { fontSize: "2.5em", color: accent })}
        {job("font-semibold", { fontSize: "1.17em" })}
        <div className="mt-2">{contactLine()}</div>
      </>)}</div>;
      break;
    case "side":
      if (photo) sideHeader.push({ key: "photo", node: <div className="pb-3">{photoImg(96)}</div> });
      sideHeader.push({
        key: "name",
        node: <div>
          {h1("font-bold", { fontSize: sideTone === "accent" ? "2em" : "1.7em" })}
          {job("mt-1", sideTone === "accent" ? { opacity: 0.9 } : { ...small, color: accent })}
        </div>,
      });
      break;
  }

  // ---------- section headings ----------
  const titleBlock = (key: string, label: string, side: boolean): Block => {
    const text = cfg.titleCase === "lower" ? label.toLowerCase() : label;
    let el: ReactNode;
    if (side) {
      el = <h2 className="uppercase font-bold" style={{ fontSize: "0.83em", letterSpacing: "0.14em", color: sideTone === "accent" ? "rgba(255,255,255,0.85)" : accent }}>{text}</h2>;
    } else if (cfg.title === "minimalCaps") {
      el = <h2 className="uppercase font-semibold text-neutral-500" style={{ fontSize: "0.83em", letterSpacing: "0.2em" }}>{text}</h2>;
    } else if (cfg.title === "ruled") {
      el = <h2 className="uppercase font-bold text-neutral-800 border-b border-neutral-300 pb-1" style={{ fontSize: "1.08em", letterSpacing: "0.1em" }}>{text}</h2>;
    } else if (cfg.title === "pill") {
      el = <h2 className="inline-block font-bold rounded text-white px-2 py-1" style={{ fontSize: "1.08em", background: accent, lineHeight: 1.2 }}>{text}</h2>;
    } else if (cfg.title === "hash") {
      el = <h2 className="uppercase font-bold" style={{ color: accent, letterSpacing: "0.05em" }}># {text}</h2>;
    } else if (cfg.title === "italic") {
      el = <h2 className="italic font-normal" style={{ fontSize: "1.45em", color: accent, lineHeight: 1.2 }}>{text}</h2>;
    } else if (cfg.title === "accentRule") {
      el = <h2 className={`font-bold border-b pb-0.5 ${cfg.titleCase === "upper" ? "uppercase" : ""}`} style={{ borderColor: accent }}>{text}</h2>;
    } else {
      el = <h2 className="uppercase font-bold" style={{ fontSize: "0.95em", letterSpacing: "0.18em", color: accent }}>{text}</h2>;
    }
    return { key: `${key}-title`, keep: true, node: <div className="rb-gap" style={{ paddingTop: sp.sec, paddingBottom: 6 }}>{el}</div> };
  };

  // ---------- entries ----------
  const mutedCls = (side: boolean) => (side ? "opacity-80" : "text-neutral-500");

  const head = (h: Head, side: boolean): ReactNode => {
    const primaryCls = cfg.primaryClass || "font-semibold";
    const dateEl = h.date ? <span className={`shrink-0 whitespace-nowrap ${mutedCls(side)}`} style={small}>{h.date}</span> : null;
    const sub = [h.secondary, h.location].filter(Boolean).join(" · ");
    if (side || cfg.entry === "lines") {
      return <>
        <p className="font-semibold" style={wrap}>{h.primary}</p>
        {(h.secondary || h.date) && (
          <p className={side ? "opacity-90" : "text-neutral-600"} style={{ ...small, ...wrap }}>
            {h.secondary}{h.secondary && h.date ? " · " : ""}{h.date}
          </p>
        )}
        {h.location && <p className={mutedCls(side)} style={{ ...small, ...wrap }}>{h.location}</p>}
      </>;
    }
    if (cfg.entry === "stacked") {
      return <>
        <div className="flex justify-between items-baseline gap-3">
          <p className={`min-w-0 ${primaryCls}`} style={wrap}>{h.primary}</p>{dateEl}
        </div>
        {sub && <p className="italic text-neutral-600" style={{ ...small, ...wrap }}>{sub}</p>}
      </>;
    }
    if (cfg.entry === "companyFirst") {
      return <>
        <div className="flex justify-between items-baseline gap-3">
          <p className="min-w-0" style={wrap}>
            <strong>{h.secondary || h.primary}</strong>{h.secondary && h.location ? `, ${h.location}` : ""}
          </p>{dateEl}
        </div>
        {h.secondary && <p className="italic" style={wrap}>{h.primary}</p>}
        {!h.secondary && h.location && <p className="text-neutral-500" style={{ ...small, ...wrap }}>{h.location}</p>}
      </>;
    }
    if (cfg.entry === "run") {
      const [open, close] = cfg.runWrap || ["(", ")"];
      return <>
        <p style={wrap}>
          {cfg.runMarker && <span style={{ color: accent }}>{cfg.runMarker} </span>}
          <strong>{h.primary}</strong>{h.secondary ? `${cfg.entrySep}${h.secondary}` : ""}
          {h.date && <span className="text-neutral-500"> {open}{h.date}{close}</span>}
        </p>
        {h.location && <p className="text-neutral-500" style={{ ...small, ...wrap }}>{h.location}</p>}
      </>;
    }
    if (cfg.entry === "below") {
      return <>
        <p style={wrap}>
          <span className={primaryCls}>{h.primary}</span>
          {h.secondary && <span className="text-neutral-600">{cfg.entrySep}{h.secondary}</span>}
        </p>
        {(h.date || h.location) && (
          <p className="text-neutral-500" style={{ ...small, ...wrap }}>{h.date}{h.date && h.location ? " · " : ""}{h.location}</p>
        )}
      </>;
    }
    // inline
    return <>
      <div className="flex justify-between items-baseline gap-3">
        <p className="min-w-0" style={wrap}>
          <span className={primaryCls}>{h.primary}</span>
          {h.secondary && <span className="text-neutral-600">{cfg.entrySep || " · "}{h.secondary}</span>}
        </p>{dateEl}
      </div>
      {h.location && <p className="text-neutral-500" style={{ ...small, ...wrap }}>{h.location}</p>}
    </>;
  };

  /** Experience-only decoration; every block of the entry carries it so the line continues across page breaks. */
  const decorate = (node: ReactNode, isHead: boolean, on: boolean, top: number): ReactNode => {
    if (!on || !cfg.decor) return node;
    if (cfg.decor === "leftBorder") return <div className="border-l-2 pl-3" style={{ borderColor: accent }}>{node}</div>;
    return (
      <div className="relative border-l-2 pl-4" style={{ borderColor: accent, marginLeft: 6 }}>
        {isHead && <span className="absolute rounded-full" style={{ left: -7, top: top + 4, width: 12, height: 12, background: accent }} />}
        {node}
      </div>
    );
  };

  const entryBlocks = (
    key: string, index: number, h: Head, description: string,
    opt: { side: boolean; decor?: boolean; asText?: boolean },
  ): Block[] => {
    const top = index === 0 ? 0 : sp.item;
    const lines = bullets(description);
    const asText = opt.asText || lines.length === 1 && opt.side;
    const out: Block[] = [];
    const hasHead = !!(h.primary || h.secondary || h.date || h.location);
    if (hasHead) {
      out.push({
        key: `${key}-h`,
        keep: lines.length > 0,
        node: decorate(<div style={{ paddingTop: top }}>{head({ ...h, primary: h.primary || h.secondary || "", secondary: h.primary ? h.secondary : "" }, opt.side)}</div>, true, !!opt.decor, top),
      });
    }
    lines.forEach((line, i) => {
      const padTop = i === 0 ? (hasHead ? 3 : top) : sp.bullet;
      out.push({
        key: `${key}-b${i}`,
        node: decorate(
          asText ? (
            <p className={opt.side ? "opacity-90" : "text-neutral-600"} style={{ ...small, ...wrap, paddingTop: padTop }}>{line}</p>
          ) : (
            <div className={`flex gap-2 ${cfg.bodyClass || ""}`} style={{ paddingTop: padTop, paddingLeft: 6 }}>
              <span className="shrink-0" aria-hidden>{cfg.bullet === "dash" ? "-" : "•"}</span>
              <span className="min-w-0 flex-1" style={wrap}>{line}</span>
            </div>
          ),
          false, !!opt.decor, 0,
        ),
      });
    });
    return out;
  };

  const label = (key: string, fallback: string) =>
    settings.sectionTitles?.[key]?.trim() || cfg.labels?.[key] || fallback;

  // ---------- sections ----------
  const allSkills = Array.from(new Set([...data.skills.technical, ...data.skills.soft].map((s) => s.trim()).filter(Boolean)));
  const details = [
    { label: "Date of Birth", value: p.dateOfBirth },
    { label: "Gender", value: p.gender },
    { label: "Marital Status", value: p.maritalStatus },
    { label: "Languages Known", value: p.languages },
  ].filter((x) => x.value && x.value.trim());

  const section = (key: string, side: boolean): Block[] => {
    if (hidden.has(key)) return [];
    const T = (fallback: string) => titleBlock(key, label(key, fallback), side);

    if (key === "summary") {
      const paras = data.summary.split("\n").map((s) => s.trim()).filter(Boolean);
      if (!paras.length) return [];
      return [T(SECTION_LABELS.summary), ...paras.map((t, i) => ({
        key: `summary-${i}`,
        node: <p className={cfg.bodyClass || ""} style={{ ...wrap, paddingTop: i ? 4 : 0 }}>{t}</p>,
      }))];
    }
    if (key === "experience") {
      const items = data.experience.filter((e) => e.title || e.company || e.description.trim());
      if (!items.length) return [];
      return [T(SECTION_LABELS.experience), ...items.flatMap((e, i) =>
        entryBlocks(`exp-${e.id}`, i, { primary: e.title, secondary: e.company, date: dateRange(e.startDate, e.endDate, e.current), location: e.location }, e.description, { side, decor: true }))];
    }
    if (key === "education") {
      const items = data.education.filter((e) => e.degree || e.school || e.description.trim());
      if (!items.length) return [];
      return [T(SECTION_LABELS.education), ...items.flatMap((e, i) =>
        entryBlocks(`edu-${e.id}`, i, { primary: e.degree, secondary: e.school, date: dateRange(e.startDate, e.endDate), location: e.location }, e.description, { side, asText: true }))];
    }
    if (key === "projects") {
      const items = data.projects.filter((x) => x.name || x.description.trim());
      if (!items.length) return [];
      return [T(SECTION_LABELS.projects), ...items.flatMap((x, i) => {
        const projectHref = href("url", x.link);
        const link = x.link.trim() ? (projectHref ? <a href={projectHref} style={wrap}>{x.link}</a> : x.link) : undefined;
        return entryBlocks(`prj-${x.id}`, i, { primary: x.name, secondary: x.techStack, date: link }, x.description, { side });
      })];
    }
    if (key === "skills") {
      if (!allSkills.length) return [];
      const style: string = side ? "list" : cfg.skills;
      if (style === "list") {
        return [T(SECTION_LABELS.skills), ...allSkills.map((s, i) => ({
          key: `skill-${i}`, node: <p style={{ ...small, ...wrap, paddingTop: i ? 2 : 0 }}>• {s}</p>,
        }))];
      }
      let body: ReactNode;
      if (style === "inline") {
        body = <p className={cfg.bodyClass || ""} style={wrap}>{allSkills.join(cfg.skillSep || ", ")}</p>;
      } else if (style === "bars") {
        body = (
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5" style={small}>
            {allSkills.map((s) => (
              <div key={s}>
                <span style={wrap}>{s}</span>
                <div className="rounded-full mt-0.5" style={{ height: 4, background: accent }} />
              </div>
            ))}
          </div>
        );
      } else {
        const chip: Record<string, { cls: string; style: CSSProperties }> = {
          tint: { cls: "rounded", style: { background: `${accent}18`, color: accent } },
          outline: { cls: "rounded border", style: { borderColor: accent, color: accent } },
          pillOutline: { cls: "rounded-full border", style: { borderColor: accent, color: accent } },
          solid: { cls: "font-bold text-white", style: { background: accent } },
          solidPill: { cls: "rounded-full text-white", style: { background: accent } },
        };
        const c = chip[style] ?? chip.tint;
        body = (
          <div className="flex flex-wrap gap-1.5">
            {allSkills.map((s) => (
              <span key={s} className={`px-2 py-0.5 ${c.cls}`} style={{ ...small, ...wrap, ...c.style, lineHeight: 1.4 }}>{s}</span>
            ))}
          </div>
        );
      }
      return [T(SECTION_LABELS.skills), { key: "skills-body", node: body }];
    }
    if (key === "certifications") {
      const items = data.certifications.filter((c) => c.name || c.issuer);
      if (!items.length) return [];
      return [T(SECTION_LABELS.certifications), ...items.map((c, i) => ({
        key: `cert-${c.id}`,
        node: side ? (
          <div style={{ ...small, paddingTop: i ? 4 : 0 }}>
            <p className="font-semibold" style={wrap}>{c.name}</p>
            <p className="opacity-80" style={wrap}>{[c.issuer, formatDate(c.date)].filter(Boolean).join(" · ")}</p>
          </div>
        ) : (
          <div className="flex justify-between items-baseline gap-3" style={{ paddingTop: i ? 3 : 0 }}>
            <p className="min-w-0" style={wrap}><strong>{c.name}</strong>{c.name && c.issuer ? " · " : ""}{c.issuer}</p>
            {c.date && <span className="shrink-0 whitespace-nowrap text-neutral-500" style={small}>{formatDate(c.date)}</span>}
          </div>
        ),
      }))];
    }
    if (key === "personalDetails") {
      if (!details.length) return [];
      return [T(SECTION_LABELS.personalDetails), {
        key: "details-body",
        node: side ? (
          <div style={small}>
            {details.map((d) => <p key={d.label} style={{ ...wrap, paddingTop: 2 }}><span className="opacity-80">{d.label}: </span>{d.value}</p>)}
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-1" style={{ ...small, gridTemplateColumns: "max-content 1fr" }}>
            {details.map((d) => (
              <div key={d.label} className="contents">
                <span className="text-neutral-600">{d.label}</span>
                <span style={wrap}>{d.value}</span>
              </div>
            ))}
          </div>
        ),
      }];
    }
    const custom = data.customSections.find((c) => customKey(c.id) === key);
    if (custom) {
      const items = custom.items.filter((it) => it.title || it.subtitle || it.description.trim());
      if (!items.length) return [];
      return [T(custom.title || "Additional Information"), ...items.flatMap((it, i) =>
        entryBlocks(`cus-${custom.id}-${it.id}`, i, { primary: it.title, secondary: it.subtitle, date: formatDate(it.date) }, it.description, { side }))];
    }
    return [];
  };

  // ---------- assemble columns ----------
  const order = resolveSectionOrder(data, settings, cfg.order);
  const sideKeys = new Set(cfg.sidebar?.sections || []);
  const mainBlocks: Block[] = [];
  if (headerNode) mainBlocks.push({ key: "header", node: <div style={{ paddingBottom: 6 }}>{headerNode}</div> });
  for (const k of order) if (!cfg.sidebar || !sideKeys.has(k)) mainBlocks.push(...section(k, false));

  const base = (cfg.base ?? 12) * (settings.fontScale || 1);
  const doc: ResumeDoc = {
    style: {
      fontFamily: cfg.font || FONT_CSS[settings.fontFamily] || FONT_CSS.jakarta,
      fontSize: `${base}px`,
      lineHeight: settings.lineHeight || 1.5,
      color: "#171717",
      background: "#ffffff",
    },
    padY: pad,
    banner,
    main: { blocks: mainBlocks, style: { padding: cfg.sidebar ? `${pad}px ${Math.max(24, pad - 8)}px` : `${pad}px` } },
  };

  if (cfg.sidebar) {
    const sideBlocks: Block[] = [...sideHeader];
    if (contacts.length) {
      sideBlocks.push(titleBlock("contact", "Contact", true));
      contacts.forEach((c, i) => sideBlocks.push({ key: `contact-${i}`, node: <p style={{ ...small, paddingTop: i ? 2 : 0 }}>{contactEl(c, i)}</p> }));
    }
    for (const k of order) if (sideKeys.has(k)) sideBlocks.push(...section(k, true));
    doc.side = {
      width: cfg.sidebar.width,
      blocks: sideBlocks,
      style: {
        padding: `${pad}px 24px`,
        ...(sideTone === "accent" ? { background: accent, color: "#ffffff" } : { background: "#f5f5f5" }),
      },
    };
  }
  return doc;
}
