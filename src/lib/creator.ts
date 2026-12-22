import portrait from "@/assets/sanjeev-kumar-portrait.webp.asset.json";
import portraitFallback from "@/assets/sanjeev-kumar-portrait-fallback.webp";

/** Details of the person who built Job Resume — shown on the home page. */
export const CREATOR = {
  name: "Sanjeev Kumar",
  role: "IT Engineer & Developer",
  photo: portrait.url,
  /** Copy bundled with the app, shown if the hosted photo cannot be loaded. */
  photoFallback: portraitFallback,
  portfolio: "https://imsanjiiv.github.io/",
  email: "sanjeev753304@gmail.com",
  bio: "Building practical digital tools that simplify everyday tasks.",
  socials: [
    { id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/imsanjiiv/" },
    { id: "github", label: "GitHub", url: "https://github.com/imsanjiiv" },
    { id: "instagram", label: "Instagram", url: "https://www.instagram.com/imsanjiiv/" },
    { id: "youtube", label: "YouTube", url: "https://www.youtube.com/@imsanjiiv/" },
    { id: "x", label: "X (Twitter)", url: "https://x.com/imsanjiiv1" },
  ],
  projects: [
    { name: "LaptopScreenGuard", url: "https://laptopscreenguard.vercel.app/" },
    { name: "ToolForPDF", url: "https://toolforpdf.lovable.app/" },
    { name: "GMS Website", url: "http://www.gmsdelhi.com/" },
  ],
} as const;
