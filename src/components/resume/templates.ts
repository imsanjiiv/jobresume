import { TemplateId } from "@/types/resume";

/**
 * Every template is a set of style choices applied by ONE renderer
 * (ResumeDocument.tsx). A template can change how a section looks, never
 * whether the user's content appears — so switching templates cannot lose data.
 */
export type HeaderStyle =
  | "modern" | "ruleBelow" | "centerThick" | "serifLarge" | "card" | "cardSolid" | "terminal" | "light"
  | "split" | "centerPlain" | "monogram" | "accentTitle" | "bleed" | "centerRule" | "thickRule" | "side";
export type TitleStyle = "accentCaps" | "minimalCaps" | "ruled" | "pill" | "hash" | "italic" | "accentRule";
export type SkillStyle = "tint" | "outline" | "pillOutline" | "solid" | "solidPill" | "inline" | "bars";
export type EntryStyle = "inline" | "stacked" | "companyFirst" | "run" | "below" | "lines";

export interface TemplateConfig {
  header: HeaderStyle;
  title: TitleStyle;
  skills: SkillStyle;
  skillSep?: string;
  entry: EntryStyle;
  /** Separator between the two parts of an entry heading, e.g. "Designer · Acme". */
  entrySep?: string;
  /** For the "run" style: brackets around the date and an optional leading marker. */
  runWrap?: [string, string];
  runMarker?: string;
  primaryClass?: string;
  decor?: "leftBorder" | "timeline";
  bullet?: "disc" | "dash";
  /** Font forced by the design (mono / serif). Leave unset to use the user's font. */
  font?: string;
  /** Base text size in px before the user's size setting. */
  base?: number;
  titleCase?: "lower" | "upper";
  bodyClass?: string;
  sidebar?: { width: string; tone: "accent" | "neutral"; sections: string[] };
  labels?: Record<string, string>;
  order?: string[];
}

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

export const TEMPLATE_CONFIG: Record<TemplateId, TemplateConfig> = {
  modern: { header: "modern", title: "accentCaps", skills: "tint", entry: "inline", entrySep: " · " },
  professional: {
    header: "ruleBelow", title: "accentCaps", skills: "outline", entry: "stacked",
    labels: { summary: "Professional Summary", experience: "Work Experience" },
  },
  executive: {
    header: "centerThick", title: "ruled", skills: "inline", skillSep: " • ", entry: "companyFirst",
    labels: { summary: "Executive Summary", experience: "Professional Experience", skills: "Core Competencies" },
  },
  elegant: {
    header: "serifLarge", title: "italic", skills: "inline", skillSep: ", ", entry: "inline", entrySep: ", ",
    font: "'Lora', 'Merriweather', Georgia, serif",
  },
  creative: {
    header: "card", title: "pill", skills: "pillOutline", entry: "below", entrySep: " · ", decor: "leftBorder",
    labels: { summary: "About" },
  },
  tech: {
    header: "terminal", title: "hash", skills: "inline", skillSep: ", ", entry: "run", entrySep: " @ ",
    runWrap: ["[", "]"], runMarker: "▸", bullet: "dash", font: MONO, titleCase: "lower", labels: { summary: "About" },
  },
  twoColumn: {
    header: "side", title: "accentCaps", skills: "inline", skillSep: ", ", entry: "lines",
    sidebar: { width: "33.333%", tone: "accent", sections: ["skills", "education"] },
    labels: { summary: "Profile" },
  },
  minimal: {
    header: "light", title: "minimalCaps", skills: "inline", skillSep: " · ", entry: "inline", entrySep: " · ",
    primaryClass: "font-medium", bodyClass: "text-neutral-700",
  },
  compact: {
    header: "split", title: "accentRule", titleCase: "upper", skills: "inline", skillSep: " • ", entry: "run",
    entrySep: ", ", runWrap: ["(", ")"], base: 11,
  },
  classic: {
    header: "centerPlain", title: "ruled", skills: "inline", skillSep: ", ", entry: "inline", entrySep: " — ",
    labels: { summary: "Objective" },
  },
  bold: {
    header: "cardSolid", title: "accentCaps", skills: "solid", entry: "inline", entrySep: " · ",
    primaryClass: "font-bold uppercase",
  },
  monogram: { header: "monogram", title: "accentCaps", skills: "inline", skillSep: " · ", entry: "inline", entrySep: " · " },
  sidebar: {
    header: "side", title: "accentCaps", skills: "inline", skillSep: ", ", entry: "lines",
    sidebar: { width: "35%", tone: "neutral", sections: ["skills", "education", "personalDetails"] },
  },
  timeline: { header: "accentTitle", title: "accentCaps", skills: "tint", entry: "below", entrySep: " · ", decor: "timeline" },
  gradient: {
    header: "bleed", title: "accentCaps", skills: "solidPill", entry: "inline", entrySep: " · ", labels: { summary: "About" },
  },
  academic: {
    header: "centerRule", title: "ruled", skills: "inline", skillSep: ", ", entry: "inline", entrySep: ", ",
    font: "'Lora', 'Merriweather', Georgia, serif", labels: { summary: "Research Interests" },
    order: ["summary", "education", "experience", "projects", "certifications", "skills", "personalDetails"],
  },
  infographic: { header: "thickRule", title: "accentCaps", skills: "bars", entry: "inline", entrySep: " · " },
};
