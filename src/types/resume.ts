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
  | "classic"
  | "bold"
  | "monogram"
  | "sidebar"
  | "timeline"
  | "gradient"
  | "academic"
  | "infographic";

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
  { id: "bold", name: "Bold", category: "Modern" },
  { id: "monogram", name: "Monogram", category: "Creative" },
  { id: "sidebar", name: "Sidebar", category: "Modern" },
  { id: "timeline", name: "Timeline", category: "Creative" },
  { id: "gradient", name: "Gradient", category: "Creative" },
  { id: "academic", name: "Academic", category: "Professional" },
  { id: "infographic", name: "Infographic", category: "Creative" },
];

export const DEFAULT_RESUME: ResumeData = {
  personal: {
    fullName: "Sanjeev Kumar ",
    jobTitle: "IT Engineer",
    email: "Sanjeev@email.com",
    phone: "+91 9999990000",
    location: "Noida, Delhi",
    website: "isanjiiv.github.io",
    linkedin: "linkedin.com/in/isanjiiv",
    dateOfBirth: "",
    gender: "",
    maritalStatus: "",
    languages: "",
  },
  summary:
    "Specializing in Windows Server Administration, Networking, Cloud Infrastructure (AWS & Azure), Firewall Security (Fortinet), and Cybersecurity. I design, manage, and secure reliable IT environments that improve performance, reduce downtime, and support business growth. Passionate about solving technical challenges, optimizing systems, and helping teams deploy faster, work smarter, and stay secure in modern digital environments.",
  experience: [
    {
      id: "e1",
      title: "IT Engineer",
      company: "Grain Milling Solutions Pvt Ltd",
      location: "Noida, Delhi",
      startDate: "2024-04",
      endDate: "",
      current: true,
      description:
        "Led end-to-end redesign of core dashboard.Managing office IT infrastructure and day-to-day technical operations.Administering Windows Server environments including Active Directory and Group Policy.",
    },
    {
      id: "e2",
      title: "Desktop Support Engineer",
      company: "Grain Milling Solutions Pvt Ltd",
      location: "Noida, Delhi",
      startDate: "2018-06",
      endDate: "2022-02",
      current: false,
      description:
        "Designed onboarding flow that reduced drop-off by 27%. Provided technical support for desktops, laptops, printers, and office IT infrastructure.",
     },
  ],
  education: [
    {
      id: "ed1",
      degree: "Computer Science",
      school: "Indira Gandhi Open University",
      location: "Noida,New Delhi",
      startDate: "2014-09",
      endDate: "2022-05",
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
        "Built a cross-platform design system adopted by 60+ engineers.",
    },
     {
      id: "p1",
      name: "Design System Toolkit",
      techStack: "Figma, React, TypeScript, Storybook",
      link: "github.com/alexm/design-toolkit",
      description:
        "Built a cross-platform design system adopted by 60+ engineers.",
    },
  ],
  skills: {
    technical: [
      "AWS",
      "Design Systems Networks",
      "WordPress",
      "CISCO",
      "GitHub",
      "Lovable AI",
      "HTML/CSS",
      "IT Security",
      "Fortinet Firewall",
      "Google Admin",
      "RDP",
      "Acronis",
      "Ai App Building"
,
    ],
    soft: ["Communication", "Mentorship", "Cross-functional Collaboration",],
  },
  certifications: [
    { id: "c1", name: "AWS Certification", issuer: "Simplilearn", date: "2025-08" },
    { id: "c1", name: "Networking Basics Certification", issuer: "CISCO", date: "2026-02" },
    { id: "c1", name: "CCNA Certification", issuer: "Simplilearn", date: "2026-04" },
    { id: "c1", name: "Azure Cloud Certification", issuer: "Simplilearn", date: "2025-06" },

  ],
};

export const DEFAULT_SETTINGS: ResumeSettings = {
  template: "modern",
  accentColor: "#2563eb",
  fontFamily: "jakarta",
  spacing: "normal",
};
