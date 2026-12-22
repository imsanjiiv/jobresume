import { Link } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import {
  User,
  Briefcase,
  Clock,
  MapPin,
  Sparkles,
  ServerCog,
  Network,
  Cloud,
  Headphones,
  Lightbulb,
  ArrowRight,
  Mail,
  ExternalLink,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SEO from "@/components/SEO";
import { CreatorProjects, CreatorSocials } from "@/components/CreatorSection";
import { CREATOR } from "@/lib/creator";

const CONTACT_EMAIL = CREATOR.email;
const PORTFOLIO_URL = CREATOR.portfolio;

const quickInfo = [
  { icon: User, label: "Name", value: "Sanjeev Kumar" },
  { icon: Briefcase, label: "Profession", value: "IT Engineer" },
  { icon: Clock, label: "Experience", value: "2+ Years" },
  { icon: MapPin, label: "Location", value: "India" },
];

const specializations = ["Windows Server", "Networking", "Cloud", "System Administration"];

const skills = [
  "Windows Server", "Active Directory", "Group Policy", "DNS", "DHCP",
  "Fortinet Firewall", "Networking", "AWS", "Microsoft Azure",
  "Google Workspace", "PowerShell", "Virtualization", "IT Support",
  "Troubleshooting", "Backup Solutions", "System Administration",
];

const whatIDo = [
  {
    icon: ServerCog,
    title: "System Administration",
    text: "Managing Windows Servers, Active Directory, Group Policies, DNS, DHCP, and enterprise IT infrastructure.",
  },
  {
    icon: Network,
    title: "Networking",
    text: "Configuring routers, switches, VLANs, firewalls, VPNs, and troubleshooting enterprise networks.",
  },
  {
    icon: Cloud,
    title: "Cloud Technologies",
    text: "Working with AWS and Microsoft Azure services for deployment, backup, monitoring, and cloud infrastructure.",
  },
  {
    icon: Headphones,
    title: "IT Support",
    text: "Providing technical support, troubleshooting hardware/software issues, and maintaining business continuity.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function About() {
  return (
    // People who ask their device for less motion get the page without the entrance animations.
    <MotionConfig reducedMotion="user">
      <SEO
        title="About Sanjeev Kumar — IT Engineer | Job Resume"
        description="Get to know the person behind Job Resume. Sanjeev Kumar — IT Engineer specializing in Windows Server, Networking, Cloud, and System Administration."
        path="/about"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About Sanjeev Kumar",
          url: "https://jobresume.lovable.app/about",
        }}
      />

      <div className="container max-w-5xl space-y-10 py-8 sm:py-12">
        {/* Hero */}
        <motion.section initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.4 }} aria-labelledby="about-heading">
          <div className="grid items-center gap-6 md:grid-cols-[1fr_auto] md:gap-10">
            <div className="order-2 text-center md:order-1 md:text-left">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-semibold text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary-strong" /> About Me
              </div>
              <p className="text-sm font-medium text-primary-strong">The person behind Job Resume</p>
              <h1 id="about-heading" className="mt-1 font-display text-4xl font-bold text-foreground md:text-5xl">
                <span className="block text-lg font-normal text-muted-foreground">Hi, I'm</span>
                Sanjeev Kumar
              </h1>
              <p className="mt-2 text-base text-muted-foreground md:text-lg">
                IT Engineer <span className="text-primary-strong">|</span> System Administrator{" "}
                <span className="text-primary-strong">|</span> Cloud & Network Enthusiast
              </p>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                I am an IT Engineer passionate about Windows Server Administration, Networking,
                Cloud Technologies, and IT Infrastructure. I enjoy solving technical problems,
                learning new technologies, and building reliable systems that improve business
                productivity.
              </p>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                I built Job Resume so anyone can make a clean, professional resume for free, without signing up.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">Get to know the person behind the resume.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <Button asChild size="lg">
                  <Link to="/builder">Build your resume <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={`mailto:${CONTACT_EMAIL}`}><Mail className="h-4 w-4" /> Contact Me</a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer"><Globe className="h-4 w-4" /> View my portfolio</a>
                </Button>
              </div>
              <CreatorSocials className="mt-4 justify-center md:justify-start" />
            </div>

            <div className="order-1 flex justify-center md:order-2 md:justify-end">
              <div className="h-40 w-40 overflow-hidden rounded-full shadow-elegant ring-4 ring-primary/30 ring-offset-4 ring-offset-background sm:h-48 sm:w-48 md:h-56 md:w-56">
                <img
                  src={CREATOR.photo}
                  alt="Portrait of Sanjeev Kumar, IT Engineer"
                  width={224}
                  height={224}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Quick Information */}
        <motion.section initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={fadeUp} transition={{ duration: 0.4 }}>
          <h2 className="mb-4 font-display text-xl font-bold md:text-2xl">Quick Information</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {quickInfo.map((item) => (
              <Card key={item.label} className="h-full rounded-xl shadow-sm">
                <CardContent className="p-4">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-primary-strong">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="text-xs text-muted-foreground">{item.label}</div>
                  <div className="mt-0.5 font-medium">{item.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="mt-3 rounded-xl shadow-sm">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-primary-strong">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Specialization</div>
                  <div className="font-medium">Core focus areas</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 sm:ml-auto">
                {specializations.map((s) => (
                  <Badge key={s} variant="secondary" className="rounded-full">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.section>

        {/* Core Skills */}
        <section>
          <h2 className="mb-4 font-display text-xl font-bold md:text-2xl">Core Skills</h2>
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li key={skill}>
                <Badge variant="secondary" className="cursor-default rounded-full border px-3 py-1 text-sm font-medium">{skill}</Badge>
              </li>
            ))}
          </ul>
        </section>

        {/* What I Do */}
        <section>
          <h2 className="mb-4 font-display text-xl font-bold md:text-2xl">What I Do</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {whatIDo.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.35 }}
              >
                <Card className="h-full rounded-xl shadow-sm">
                  <CardContent className="flex gap-4 p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary-strong">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* My Approach */}
        <section>
          <Card className="rounded-xl border-primary/30 bg-secondary/50 shadow-sm">
            <CardContent className="flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-background text-primary-strong">
                <Lightbulb className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold md:text-2xl">My Approach</h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  I believe technology should simplify work rather than complicate it. My goal
                  is to create secure, reliable, and efficient IT environments while
                  continuously improving my skills and staying updated with modern technologies.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Other projects */}
        <section aria-labelledby="projects-heading">
          <h2 id="projects-heading" className="mb-4 font-display text-xl font-bold md:text-2xl">My other projects</h2>
          <CreatorProjects />
        </section>

        {/* Know more + contact */}
        <section>
          <Card className="rounded-xl shadow-sm">
            <CardContent className="grid gap-6 p-6 md:grid-cols-2 md:divide-x">
              <div className="text-center md:text-left">
                <h2 className="font-display text-xl font-bold">Want to Know More?</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Explore my complete portfolio, projects, certifications, technical blogs,
                  achievements, and professional journey.
                </p>
                <Button asChild className="mt-4">
                  <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
                    Know More <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
              <div className="text-center md:pl-6 md:text-left">
                <h2 className="font-display text-xl font-bold">Let's Connect</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Interested in collaborating or discussing technology? Feel free to get in touch.
                </p>
                <Button asChild variant="outline" className="mt-4">
                  <a href={`mailto:${CONTACT_EMAIL}`}><Mail className="h-4 w-4" /> {CONTACT_EMAIL}</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </MotionConfig>
  );
}
