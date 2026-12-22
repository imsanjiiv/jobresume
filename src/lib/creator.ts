import portrait from "@/assets/sanjeev-kumar-portrait.webp.asset.json";
import lsgLogo from "@/assets/laptopscreenguard-logo.png.asset.json";
import toolForPdfLogo from "@/assets/toolforpdf-logo.png.asset.json";
import gmsLogo from "@/assets/gms-logo.png.asset.json";
import portraitFallback from "@/assets/sanjeev-kumar-portrait-fallback.webp";

/** Details of the person who built Job Resume — shown on the home page. */
export const CREATOR = {
  name: "Sanjeev Kumar",
  role: "IT Engineer · System Administrator · Developer",
  location: "Noida, India",
  photo: portrait.url,
  /** Copy bundled with the app, shown if the hosted photo cannot be loaded. */
  photoFallback: portraitFallback,
  portfolio: "https://imsanjiiv.github.io/",
  email: "sanjeev753304@gmail.com",
  bio: [
    "I'm passionate about technology, IT infrastructure, cybersecurity, cloud computing and building practical digital solutions. I enjoy developing applications and automation tools that simplify everyday tasks.",
    "I created Job Resume to make professional resume building accessible to everyone — free, simple and without registration.",
  ],
  skills: ["Windows Server", "Active Directory", "Networking", "AWS & Azure", "Cybersecurity", "IT Automation", "Web Development", "AI Integrations"],
  socials: [
    { id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/imsanjiiv/" },
    { id: "github", label: "GitHub", url: "https://github.com/imsanjiiv" },
    { id: "instagram", label: "Instagram", url: "https://www.instagram.com/imsanjiiv/" },
    { id: "youtube", label: "YouTube", url: "https://www.youtube.com/@imsanjiiv/" },
    { id: "x", label: "X (Twitter)", url: "https://x.com/imsanjiiv1" },
  ],
  projects: [
    { name: "LaptopScreenGuard", logo: lsgLogo.url, about: "Windows screen privacy and protection tool.", url: "https://laptopscreenguard.vercel.app/" },
    { name: "ToolForPDF", logo: toolForPdfLogo.url, about: "Easy-to-use browser-based PDF utilities.", url: "https://toolforpdf.lovable.app/" },
    { name: "GMS Website Redesign", logo: gmsLogo.url, about: "Industrial and corporate website development.", url: "http://www.gmsdelhi.com/" },
  ],
} as const;
