export interface Personal {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  dateOfBirth: string;
  gender: string;
  maritalStatus: string;
  languages: string;
  /** Optional profile photo as a small data URL (stored locally only). */
  photo?: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string; // newline-separated bullets
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  techStack: string;
  link: string;
  description: string; // newline-separated bullets
}

export interface CustomItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  description: string; // newline-separated lines
}

/** User-defined section: achievements, awards, internships, publications, references… */
export interface CustomSection {
  id: string;
  title: string;
  items: CustomItem[];
}

export interface SkillGroups {
  technical: string[];
  soft: string[];
}

export interface ResumeData {
  personal: Personal;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  skills: SkillGroups;
  certifications: CertificationItem[];
  customSections: CustomSection[];
}

export type PageSize = "a4" | "letter";

export interface ResumeSettings {
  template: TemplateId;
  accentColor: string; // hex
  fontFamily: FontKey;
  spacing: "compact" | "normal" | "relaxed";
  pageSize: PageSize;
  /** Multiplier on the template's base text size (0.85 – 1.2). */
  fontScale: number;
  lineHeight: number;
  margins: "narrow" | "normal" | "wide";
  showPageNumbers: boolean;
  showPhoto: boolean;
  /** Section keys in display order. Empty = the template's own order. */
  sectionOrder: string[];
  hiddenSections: string[];
  /** Custom headings by section key. */
  sectionTitles: Record<string, string>;
}

/** Page dimensions in CSS px at 96dpi. */
export const PAGE_SIZES: Record<PageSize, { w: number; h: number; label: string }> = {
  a4: { w: 794, h: 1123, label: "A4" },
  letter: { w: 816, h: 1056, label: "US Letter" },
};

export type TemplateId =
  | "modern"
  | "professional"
  | "creative"
  | "minimal"
  | "executive"
  | "elegant"
  | "tech"
  | "compact"
  | "twoColumn"
  | "classic"
  | "bold"
  | "monogram"
  | "sidebar"
  | "timeline"
  | "gradient"
  | "academic"
  | "infographic";

export type FontKey = "inter" | "jakarta" | "lora" | "merri" | "mont" | "source";

export const FONT_CSS: Record<FontKey, string> = {
  inter: "'Inter', system-ui, sans-serif",
  jakarta: "'Plus Jakarta Sans', 'Inter', sans-serif",
  lora: "'Lora', Georgia, serif",
  merri: "'Merriweather', Georgia, serif",
  mont: "'Montserrat', 'Inter', sans-serif",
  source: "'Source Sans 3', 'Inter', sans-serif",
};

export const FONT_LABELS: Record<FontKey, string> = {
  inter: "Inter",
  jakarta: "Plus Jakarta",
  lora: "Lora (Serif)",
  merri: "Merriweather",
  mont: "Montserrat",
  source: "Source Sans",
};

export interface TemplateInfo {
  id: TemplateId;
  name: string;
  category: string;
  /** Who the layout suits best — shown in the gallery. */
  bestFor: string;
  /** Plain single-column layout that applicant tracking systems read reliably. */
  ats: boolean;
  columns: 1 | 2;
}

export const TEMPLATES: TemplateInfo[] = [
  { id: "modern", name: "Modern", category: "Modern", bestFor: "Experienced professionals", ats: false, columns: 1 },
  { id: "professional", name: "Professional", category: "Professional", bestFor: "Corporate roles", ats: true, columns: 1 },
  { id: "executive", name: "Executive", category: "Professional", bestFor: "Executives and leaders", ats: true, columns: 1 },
  { id: "elegant", name: "Elegant", category: "Modern", bestFor: "Consulting, legal, finance", ats: false, columns: 1 },
  { id: "creative", name: "Creative", category: "Creative", bestFor: "Designers and marketers", ats: false, columns: 1 },
  { id: "tech", name: "Tech", category: "Creative", bestFor: "Software engineers", ats: false, columns: 1 },
  { id: "twoColumn", name: "Two Column", category: "Modern", bestFor: "IT and technical roles", ats: false, columns: 2 },
  { id: "minimal", name: "Minimal", category: "Minimal", bestFor: "Any role, ATS-friendly", ats: true, columns: 1 },
  { id: "compact", name: "Compact", category: "Minimal", bestFor: "Lots of experience on fewer pages", ats: true, columns: 1 },
  { id: "classic", name: "Classic", category: "Professional", bestFor: "Freshers and traditional roles", ats: true, columns: 1 },
  { id: "bold", name: "Bold", category: "Modern", bestFor: "Sales and marketing", ats: false, columns: 1 },
  { id: "monogram", name: "Monogram", category: "Creative", bestFor: "Corporate employees", ats: false, columns: 1 },
  { id: "sidebar", name: "Sidebar", category: "Modern", bestFor: "Technical professionals", ats: false, columns: 2 },
  { id: "timeline", name: "Timeline", category: "Creative", bestFor: "Showing career progression", ats: false, columns: 1 },
  { id: "gradient", name: "Gradient", category: "Creative", bestFor: "Creative professionals", ats: false, columns: 1 },
  { id: "academic", name: "Academic", category: "Professional", bestFor: "Academic applicants and freshers", ats: true, columns: 1 },
  { id: "infographic", name: "Infographic", category: "Creative", bestFor: "Technical professionals", ats: false, columns: 1 },
];

export const TEMPLATE_IDS = TEMPLATES.map((t) => t.id);

export const DEFAULT_RESUME: ResumeData = {
  personal: {
    fullName: "Alex Morgan",
    jobTitle: "Senior Product Designer",
    email: "alex.morgan@example.com",
    phone: "+1 555 123 4567",
    location: "San Francisco, CA",
    website: "alexmorgan.design",
    linkedin: "linkedin.com/in/alexmorgan",
    dateOfBirth: "1994-05-12",
    gender: "Female",
    maritalStatus: "Single",
    languages: "English, Spanish",
  },
  summary:
    "Product designer with 6+ years of experience crafting intuitive digital experiences for SaaS and fintech products. Skilled in user research, design systems, and rapid prototyping. Passionate about turning complex problems into simple, elegant interfaces that delight users and drive measurable business outcomes.",
  experience: [
    {
      id: "e1",
      title: "Senior Product Designer",
      company: "Brightwave Labs",
      location: "San Francisco, CA",
      startDate: "2022-03",
      endDate: "",
      current: true,
      description:
        "Led end-to-end redesign of the core analytics dashboard, lifting weekly active users by 38%.\nBuilt and maintained a cross-platform design system adopted by 40+ engineers.\nPartnered with PM and engineering to ship 12 major features across web and mobile.",
    },
    {
      id: "e2",
      title: "Product Designer",
      company: "Northpeak Studio",
      location: "Austin, TX",
      startDate: "2019-06",
      endDate: "2022-02",
      current: false,
      description:
        "Designed onboarding flows that reduced drop-off by 27%.\nRan usability studies with 60+ participants to validate key product decisions.\nCollaborated with 3 startup clients from discovery to launch.",
    },
  ],
  education: [
    {
      id: "ed1",
      degree: "B.A. in Interaction Design",
      school: "University of California, Berkeley",
      location: "Berkeley, CA",
      startDate: "2013-09",
      endDate: "2017-05",
      description: "Graduated with honors. Capstone on accessible mobile interfaces.",
    },
  ],
  projects: [
    {
      id: "p1",
      name: "Design System Toolkit",
      techStack: "Figma, React, TypeScript, Storybook",
      link: "github.com/alexm/design-toolkit",
      description:
        "Open-source component library adopted by 60+ engineers across multiple teams.",
    },
    {
      id: "p2",
      name: "FinTrack Mobile App",
      techStack: "React Native, Node.js, PostgreSQL",
      link: "fintrack.example.com",
      description:
        "Personal finance app with 10k+ downloads and 4.7-star average rating.",
    },
  ],
  skills: {
    technical: [
      "Figma",
      "Design Systems",
      "Prototyping",
      "User Research",
      "HTML/CSS",
      "React",
      "Accessibility (WCAG)",
      "Wireframing",
    ],
    soft: ["Communication", "Mentorship", "Cross-functional Collaboration", "Problem Solving"],
  },
  certifications: [
    { id: "c1", name: "Google UX Design Certificate", issuer: "Google", date: "2023-08" },
    { id: "c2", name: "Nielsen Norman UX Master", issuer: "NN/g", date: "2022-04" },
  ],
  customSections: [],
};

/** A blank resume, used by "Start from scratch". */
export const EMPTY_RESUME: ResumeData = {
  personal: {
    fullName: "", jobTitle: "", email: "", phone: "", location: "", website: "", linkedin: "",
    dateOfBirth: "", gender: "", maritalStatus: "", languages: "", photo: "",
  },
  summary: "",
  experience: [],
  education: [],
  projects: [],
  skills: { technical: [], soft: [] },
  certifications: [],
  customSections: [],
};

export const DEFAULT_SETTINGS: ResumeSettings = {
  template: "modern",
  accentColor: "#2563eb",
  fontFamily: "jakarta",
  spacing: "normal",
  pageSize: "a4",
  fontScale: 1,
  lineHeight: 1.5,
  margins: "normal",
  showPageNumbers: false,
  showPhoto: true,
  sectionOrder: [],
  hiddenSections: [],
  sectionTitles: {},
};
