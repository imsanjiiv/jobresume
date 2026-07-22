import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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
  Download,
  ExternalLink,
  ChevronRight,
  Home as HomeIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SEO from "@/components/SEO";

const CONTACT_EMAIL = "sanjeev753304@gmail.com";
const PORTFOLIO_URL = "https://isanjiiv.github.io/";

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
    <div className="min-h-screen bg-background text-foreground">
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

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur border-b">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-display font-bold">
            <img src="/app-icon.png" alt="Job Resume" className="w-7 h-7 rounded" />
            <span>Job Resume</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-smooth">Home</Link>
            <Link to="/builder" className="text-muted-foreground hover:text-foreground transition-smooth">Builder</Link>
            <Link to="/about" className="text-foreground font-medium">About</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10 md:py-16">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground flex items-center gap-1.5">
          <Link to="/" className="hover:text-foreground inline-flex items-center gap-1">
            <HomeIcon className="w-3.5 h-3.5" /> Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground">About</span>
        </nav>

        {/* Hero */}
        <motion.section
          initial="hidden"
          animate="show"
          variants={fadeUp}
          transition={{ duration: 0.5 }}
          className="py-8 md:py-14"
        >
          <div className="grid md:grid-cols-[1fr_auto] gap-8 md:gap-12 items-center">
            <div className="text-center md:text-left order-2 md:order-1">
              <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground mb-4">
                <Sparkles className="w-3.5 h-3.5 text-primary" /> About Me
              </div>
              <p className="text-muted-foreground text-lg">Hi, I'm</p>
              <h1 className="font-display text-4xl md:text-6xl font-bold mt-1 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Sanjeev Kumar
              </h1>
              <p className="text-base md:text-xl mt-3 text-muted-foreground">
                IT Engineer <span className="text-primary">|</span> System Administrator{" "}
                <span className="text-primary">|</span> Cloud & Network Enthusiast
              </p>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                I am an IT Engineer passionate about Windows Server Administration, Networking,
                Cloud Technologies, and IT Infrastructure. I enjoy solving technical problems,
                learning new technologies, and building reliable systems that improve business
                productivity.
              </p>
              <p className="text-sm text-muted-foreground mt-4">Get to know the person behind the resume.</p>
              <div className="mt-7 flex flex-wrap md:justify-start justify-center gap-3">
                <Button asChild size="lg" className="gradient-hero text-primary-foreground shadow-glow transition-transform hover:scale-[1.03]">
                  <Link to="/builder">View Resume <ArrowRight className="w-4 h-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="transition-transform hover:scale-[1.03]">
                  <a href={`mailto:${CONTACT_EMAIL}`}><Mail className="w-4 h-4" /> Contact Me</a>
                </Button>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="order-1 md:order-2 flex justify-center md:justify-end"
            >
              <div className="relative">
                <div aria-hidden className="absolute inset-0 rounded-full bg-primary/20 blur-3xl scale-110" />
                <div className="relative w-44 h-44 sm:w-52 sm:h-52 md:w-64 md:h-64 rounded-full overflow-hidden ring-4 ring-primary/30 ring-offset-4 ring-offset-background shadow-xl">
                  <img
                    src="/sanjeev.webp"
                    alt="Portrait of Sanjeev Kumar, IT Engineer"
                    width={256}
                    height={256}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>


        {/* Quick Information */}
        <motion.section
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          transition={{ duration: 0.5 }}
          className="py-10"
        >
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">Quick Information</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickInfo.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
              >
                <Card className="rounded-2xl h-full transition-all hover:-translate-y-1 hover:shadow-md">
                  <CardContent className="p-5">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs text-muted-foreground">{item.label}</div>
                    <div className="font-medium mt-0.5">{item.value}</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <Card className="rounded-2xl mt-4 transition-all hover:-translate-y-1 hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Specialization</div>
                  <div className="font-medium">Core focus areas</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {specializations.map((s) => (
                  <Badge key={s} variant="secondary" className="rounded-full">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.section>

        {/* Core Skills */}
        <section className="py-10">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">Core Skills</h2>
          <div className="flex flex-wrap gap-2.5">
            {skills.map((skill, i) => (
              <motion.div
                key={skill}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
              >
                <Badge
                  variant="secondary"
                  className="rounded-full px-4 py-1.5 text-sm border transition-all hover:bg-primary hover:text-primary-foreground hover:-translate-y-0.5 cursor-default"
                >
                  {skill}
                </Badge>
              </motion.div>
            ))}
          </div>
        </section>

        {/* What I Do */}
        <section className="py-10">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">What I Do</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {whatIDo.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.45 }}
              >
                <Card className="rounded-2xl h-full transition-all hover:-translate-y-1 hover:shadow-lg border-border/60">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <item.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{item.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* My Approach */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="py-10"
        >
          <Card className="rounded-2xl overflow-hidden border-primary/20 bg-primary/[0.03]">
            <CardContent className="p-8 md:p-10 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Lightbulb className="w-7 h-7" />
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold">My Approach</h2>
              <p className="text-muted-foreground mt-4 max-w-2xl mx-auto leading-relaxed">
                I believe technology should simplify work rather than complicate it. My goal
                is to create secure, reliable, and efficient IT environments while
                continuously improving my skills and staying updated with modern technologies.
              </p>
            </CardContent>
          </Card>
        </motion.section>

        {/* Know More */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="py-10"
        >
          <Card className="rounded-2xl border-primary/40 bg-primary/5 relative overflow-hidden">
            <div aria-hidden className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-primary/20 blur-3xl" />
            <CardContent className="p-8 md:p-10 text-center relative">
              <h2 className="font-display text-2xl md:text-3xl font-bold">Want to Know More?</h2>
              <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
                Explore my complete portfolio, projects, certifications, technical blogs,
                achievements, and professional journey.
              </p>
              <Button
                asChild
                size="lg"
                className="mt-6 gradient-hero text-primary-foreground shadow-glow transition-transform hover:scale-[1.04]"
              >
                <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
                  Know More <ArrowRight className="w-4 h-4" />
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </motion.section>

        {/* Contact CTA */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="py-10"
        >
          <Card className="rounded-2xl">
            <CardContent className="p-8 md:p-10 text-center">
              <h2 className="font-display text-2xl md:text-3xl font-bold">Let's Connect</h2>
              <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
                Interested in collaborating or discussing technology? Feel free to get in touch.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg" className="gradient-hero text-primary-foreground shadow-glow transition-transform hover:scale-[1.03]">
                  <a href={`mailto:${CONTACT_EMAIL}`}><Mail className="w-4 h-4" /> Contact Me</a>
                </Button>
                <Button asChild size="lg" variant="outline" className="transition-transform hover:scale-[1.03]">
                  <Link to="/builder"><Download className="w-4 h-4" /> Download Resume</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.section>
      </main>

      <footer className="border-t mt-8">
        <div className="max-w-5xl mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Job Resume — Built by{" "}
          <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-foreground hover:text-primary">
            Sanjeev Kumar
          </a>
        </div>
      </footer>
    </div>
  );
}
