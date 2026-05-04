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
}

export interface ResumeSettings {
  template: TemplateId;
  accentColor: string; // hex
  fontFamily: FontKey;
  spacing: "compact" | "normal" | "relaxed";
}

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
  | "classic";

export type FontKey = "inter" | "jakarta" | "lora" | "merri" | "mont" | "source";

export const FONT_MAP: Record<FontKey, string> = {
  inter: "font-sans",
  jakarta: "font-display",
  lora: "font-serif",
  merri: "font-merri",
  mont: "font-mont",
  source: "font-source",
};

export const FONT_LABELS: Record<FontKey, string> = {
  inter: "Inter",
  jakarta: "Plus Jakarta",
  lora: "Lora (Serif)",
  merri: "Merriweather",
  mont: "Montserrat",
  source: "Source Sans",
};

export const TEMPLATES: { id: TemplateId; name: string; category: string }[] = [
  { id: "modern", name: "Modern", category: "Modern" },
  { id: "professional", name: "Professional", category: "Professional" },
  { id: "executive", name: "Executive", category: "Professional" },
  { id: "elegant", name: "Elegant", category: "Modern" },
  { id: "creative", name: "Creative", category: "Creative" },
  { id: "tech", name: "Tech", category: "Creative" },
  { id: "twoColumn", name: "Two Column", category: "Modern" },
  { id: "minimal", name: "Minimal", category: "Minimal" },
  { id: "compact", name: "Compact", category: "Minimal" },
  { id: "classic", name: "Classic", category: "Professional" },
];

export const DEFAULT_RESUME: ResumeData = {
  personal: {
    fullName: "Alex Morgan",
    jobTitle: "Senior Product Designer",
    email: "alex.morgan@email.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    website: "alexmorgan.design",
    linkedin: "linkedin.com/in/alexmorgan",
    dateOfBirth: "",
    gender: "",
    maritalStatus: "",
    languages: "",
  },
  summary:
    "Senior product designer with 8+ years crafting human-centered digital experiences for SaaS and consumer apps. Led design systems adopted by 200+ engineers, shipped products used by millions, and partner closely with PM/Eng to turn ambiguity into measurable impact.",
  experience: [
    {
      id: "e1",
      title: "Senior Product Designer",
      company: "Lumen Labs",
      location: "Remote",
      startDate: "2022-03",
      endDate: "",
      current: true,
      description:
        "Led end-to-end redesign of core dashboard, lifting weekly active users by 38%.\nBuilt and shipped a cross-platform design system used by 60+ engineers.\nMentored 4 designers and ran weekly critique sessions across the org.",
    },
    {
      id: "e2",
      title: "Product Designer",
      company: "Northwind Inc.",
      location: "New York, NY",
      startDate: "2018-06",
      endDate: "2022-02",
      current: false,
      description:
        "Designed onboarding flow that reduced drop-off by 27%.\nPartnered with research to run 30+ usability studies informing roadmap.\nDelivered B2B analytics suite from 0→1, reaching $4M ARR in year one.",
    },
  ],
  education: [
    {
      id: "ed1",
      degree: "B.A. Human-Computer Interaction",
      school: "University of Washington",
      location: "Seattle, WA",
      startDate: "2014-09",
      endDate: "2018-05",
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
        "Built a cross-platform design system adopted by 60+ engineers.\nReduced UI build time by 40% with reusable tokens and components.",
    },
  ],
  skills: {
    technical: [
      "Figma",
      "Design Systems",
      "Prototyping",
      "Interaction Design",
      "Accessibility",
      "Data Visualization",
      "HTML/CSS",
    ],
    soft: ["Communication", "Mentorship", "Cross-functional Collaboration"],
  },
  certifications: [
    { id: "c1", name: "Nielsen Norman UX Certification", issuer: "NN/g", date: "2021-08" },
  ],
};

export const DEFAULT_SETTINGS: ResumeSettings = {
  template: "modern",
  accentColor: "#2563eb",
  fontFamily: "jakarta",
  spacing: "normal",
};
