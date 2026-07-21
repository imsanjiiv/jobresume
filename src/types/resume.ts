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
};

export const DEFAULT_SETTINGS: ResumeSettings = {
  template: "modern",
  accentColor: "#2563eb",
  fontFamily: "jakarta",
  spacing: "normal",
};
