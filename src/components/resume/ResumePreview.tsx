import { ResumeData, ResumeSettings, FONT_MAP, TemplateId } from "@/types/resume";

interface Props {
  data: ResumeData;
  settings: ResumeSettings;
}

/**
 * Template layout metadata used by ResumePaper to choose the right paginator.
 * - "flow"  → stacked sections (safe to split by top-level children across pages)
 * - "fixed" → 2-column / full-bleed layout that must render as a single A4 frame
 */
export const TEMPLATE_META: Record<TemplateId, "flow" | "fixed"> = {
  modern: "flow",
  professional: "flow",
  creative: "flow",
  minimal: "flow",
  executive: "flow",
  elegant: "flow",
  tech: "flow",
  compact: "flow",
  twoColumn: "fixed",
  classic: "flow",
  bold: "flow",
  monogram: "flow",
  sidebar: "fixed",
  timeline: "flow",
  gradient: "fixed",
  academic: "flow",
  infographic: "fixed",
};


const formatDate = (s: string) => {
  if (!s) return "";
  const [y, m] = s.split("-");
  if (!y) return s;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return m ? `${months[parseInt(m, 10) - 1]} ${y}` : y;
};

const dateRange = (a: string, b: string, current?: boolean) => {
  const left = formatDate(a);
  const right = current ? "Present" : formatDate(b);
  return [left, right].filter(Boolean).join(" – ");
};

const spacingMap = {
  compact: { sec: "mb-3", gap: "gap-1", line: "leading-snug" },
  normal: { sec: "mb-5", gap: "gap-1.5", line: "leading-relaxed" },
  relaxed: { sec: "mb-7", gap: "gap-2", line: "leading-loose" },
};

function bullets(text: string) {
  return text.split("\n").map((s) => s.trim()).filter(Boolean);
}

export function ResumePreview({ data, settings }: Props) {
  const accent = settings.accentColor;
  const font = FONT_MAP[settings.fontFamily];
  const sp = spacingMap[settings.spacing];
  const { personal, summary, experience, education, skills, certifications, projects } = data;
  const personalDetailItems = [
    { label: "Date of Birth", value: personal.dateOfBirth },
    { label: "Gender", value: personal.gender },
    { label: "Marital Status", value: personal.maritalStatus },
    { label: "Language Known", value: personal.languages },
  ].filter((x) => x.value);

  // Shared section heading helper — flex-centered so heading text is vertically
  // aligned inside any colored background / bordered strip, identical in preview & PDF.
  const SectionTitle = ({ children, variant = "modern" }: { children: React.ReactNode; variant?: string }) => {
    // Base: flex + line-height 1 + equal top/bottom padding, no margin/translate hacks.
    const base = "flex items-center leading-none";
    if (variant === "minimal")
      return (
        <h2 className={`${base} text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-500 mb-2 py-0.5`}>
          {children}
        </h2>
      );
    if (variant === "classic")
      return (
        <h2
          className={`${base} text-sm uppercase tracking-widest font-bold text-neutral-800 border-b border-neutral-300 mb-2 py-1`}
        >
          {children}
        </h2>
      );
    if (variant === "creative")
      return (
        <h2
          className={`${base} justify-start text-sm font-bold mb-2 rounded text-white self-start px-2 py-1`}
          style={{ background: accent }}
        >
          {children}
        </h2>
      );
    if (variant === "tech")
      return (
        <h2 className={`${base} text-xs font-mono uppercase tracking-wider mb-2 py-0.5`} style={{ color: accent }}>
          # {children}
        </h2>
      );
    if (variant === "elegant")
      return (
        <h2 className={`${base} text-lg italic mb-1 py-0.5`} style={{ color: accent }}>
          {children}
        </h2>
      );
    if (variant === "gradient")
      return (
        <h2
          className={`${base} font-bold border-b mb-1 py-1`}
          style={{ borderColor: accent }}
        >
          {children}
        </h2>
      );
    // modern default
    return (
      <h2 className={`${base} text-xs uppercase tracking-[0.18em] font-bold mb-2 py-0.5`} style={{ color: accent }}>
        {children}
      </h2>
    );
  };

  const ContactLine = () => {
    const items = [personal.email, personal.phone, personal.location, personal.website, personal.linkedin].filter(Boolean);
    return (
      <div className="text-[11px] text-neutral-600 flex flex-wrap gap-x-3 gap-y-1">
        {items.map((it, i) => (
          <span key={i}>{it}</span>
        ))}
      </div>
    );
  };

  const ProjectsBlock = ({ variant }: { variant?: string }) =>
    projects && projects.length > 0 ? (
      <section className={sp.sec}>
        <SectionTitle variant={variant}>Projects</SectionTitle>
        {projects.map((p) => (
          <div key={p.id} className="mb-2">
            <div className="flex justify-between items-baseline">
              <p className="font-semibold">
                {p.name}
                {p.techStack && <span className="font-normal text-neutral-600"> · {p.techStack}</span>}
              </p>
              {p.link && <p className="text-[11px] text-neutral-500">{p.link}</p>}
            </div>
            {p.description && (
              <ul className="mt-1 list-disc list-outside ml-4 space-y-0.5">
                {bullets(p.description).map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            )}
          </div>
        ))}
      </section>
    ) : null;

  const PersonalDetailsBlock = ({ variant }: { variant?: string }) =>
    personalDetailItems.length > 0 ? (
      <section className={sp.sec}>
        <SectionTitle variant={variant}>Personal Details</SectionTitle>
        <div className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1 text-[11px]">
          {personalDetailItems.map((it) => (
            <div key={it.label} className="contents">
              <span className="text-neutral-700">{it.label}</span>
              <span className="text-neutral-900">{it.value}</span>
            </div>
          ))}
        </div>
      </section>
    ) : null;

  // Wrapper sets fixed A4-like aspect at 8.5x11 (will be scaled by container)
  const wrapper = `bg-white text-neutral-900 ${font} ${sp.line} text-[12px] w-full h-full p-10 overflow-hidden`;


  // ============ TEMPLATES ============
  if (settings.template === "modern") {
    return (
      <div className={wrapper}>
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: accent }}>{personal.fullName || "Your Name"}</h1>
          <p className="text-sm text-neutral-700 mt-1">{personal.jobTitle}</p>
          <div className="mt-2"><ContactLine /></div>
          <div className="h-[3px] w-16 rounded mt-3" style={{ background: accent }} />
        </header>
        {summary && (
          <section className={sp.sec}>
            <SectionTitle>Summary</SectionTitle>
            <p>{summary}</p>
          </section>
        )}
        <PersonalDetailsBlock />
        {experience.length > 0 && (
          <section className={sp.sec}>
            <SectionTitle>Experience</SectionTitle>
            <div className={`flex flex-col ${sp.gap}`}>
              {experience.map((e) => (
                <div key={e.id} className="mb-2">
                  <div className="flex justify-between items-baseline">
                    <p className="font-semibold">{e.title} <span className="font-normal text-neutral-600">· {e.company}</span></p>
                    <p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p>
                  </div>
                  {e.location && <p className="text-[11px] text-neutral-500">{e.location}</p>}
                  <ul className="mt-1 list-disc list-outside ml-4 space-y-0.5">
                    {bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}
        {education.length > 0 && (
          <section className={sp.sec}>
            <SectionTitle>Education</SectionTitle>
            {education.map((ed) => (
              <div key={ed.id} className="mb-1.5">
                <div className="flex justify-between"><p className="font-semibold">{ed.degree}</p><p className="text-[11px] text-neutral-500">{dateRange(ed.startDate, ed.endDate)}</p></div>
                <p className="text-[11px] text-neutral-600">{ed.school}{ed.location ? ` · ${ed.location}` : ""}</p>
                {ed.description && <p className="text-[11px] text-neutral-600">{ed.description}</p>}
              </div>
            ))}
          </section>
        )}
        {(skills.technical.length + skills.soft.length) > 0 && (
          <section className={sp.sec}>
            <SectionTitle>Skills</SectionTitle>
            <div className="flex flex-wrap gap-1.5">
              {[...skills.technical, ...skills.soft].map((s: string) => (
                <span key={s} className="px-2 py-0.5 rounded text-[11px]" style={{ background: `${accent}15`, color: accent }}>{s}</span>
              ))}
            </div>
          </section>
        )}
        {certifications.length > 0 && (
          <section>
            <SectionTitle>Certifications</SectionTitle>
            {certifications.map((c) => (
              <div key={c.id} className="text-[11px] flex justify-between"><span><strong>{c.name}</strong> · {c.issuer}</span><span className="text-neutral-500">{formatDate(c.date)}</span></div>
            ))}
          </section>
        )}
      </div>
    );
  }

  if (settings.template === "twoColumn") {
    return (
      <div className={wrapper + " p-0"}>
        <div className="grid grid-cols-3 h-full">
          <aside className="col-span-1 p-6 text-white" style={{ background: accent }}>
            <h1 className="text-2xl font-bold leading-tight">{personal.fullName || "Your Name"}</h1>
            <p className="text-xs mt-1 opacity-90">{personal.jobTitle}</p>
            <div className="mt-5">
              <h3 className="text-[10px] uppercase tracking-widest opacity-80 mb-1">Contact</h3>
              <div className="text-[11px] space-y-0.5 opacity-95">
                {personal.email && <div>{personal.email}</div>}
                {personal.phone && <div>{personal.phone}</div>}
                {personal.location && <div>{personal.location}</div>}
                {personal.website && <div>{personal.website}</div>}
                {personal.linkedin && <div>{personal.linkedin}</div>}
              </div>
            </div>
            {(skills.technical.length + skills.soft.length) > 0 && (
              <div className="mt-5">
                <h3 className="text-[10px] uppercase tracking-widest opacity-80 mb-1">Skills</h3>
                <ul className="text-[11px] space-y-0.5">{[...skills.technical, ...skills.soft].map((s: string) => <li key={s}>• {s}</li>)}</ul>
              </div>
            )}
            {education.length > 0 && (
              <div className="mt-5">
                <h3 className="text-[10px] uppercase tracking-widest opacity-80 mb-1">Education</h3>
                {education.map((ed) => (
                  <div key={ed.id} className="mb-2 text-[11px]">
                    <p className="font-semibold">{ed.degree}</p>
                    <p className="opacity-90">{ed.school}</p>
                    <p className="opacity-80">{dateRange(ed.startDate, ed.endDate)}</p>
                  </div>
                ))}
              </div>
            )}
          </aside>
          <main className="col-span-2 p-8">
            {summary && (
              <section className={sp.sec}><SectionTitle>Profile</SectionTitle><p>{summary}</p></section>
            )}
            <PersonalDetailsBlock />
            {experience.length > 0 && (
              <section className={sp.sec}>
                <SectionTitle>Experience</SectionTitle>
                {experience.map((e) => (
                  <div key={e.id} className="mb-2">
                    <p className="font-semibold">{e.title}</p>
                    <p className="text-[11px] text-neutral-600">{e.company} · {dateRange(e.startDate, e.endDate, e.current)}</p>
                    <ul className="mt-1 list-disc ml-4 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
                  </div>
                ))}
              </section>
            )}
            {certifications.length > 0 && (
              <section><SectionTitle>Certifications</SectionTitle>
                {certifications.map((c) => <div key={c.id} className="text-[11px]"><strong>{c.name}</strong> · {c.issuer} · {formatDate(c.date)}</div>)}
              </section>
            )}
          </main>
        </div>
      </div>
    );
  }

  if (settings.template === "minimal") {
    return (
      <div className={wrapper}>
        <header className="mb-8">
          <h1 className="text-2xl font-light tracking-wide">{personal.fullName || "Your Name"}</h1>
          <p className="text-[11px] text-neutral-500 mt-1">{personal.jobTitle}</p>
          <div className="mt-3"><ContactLine /></div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle variant="minimal">Summary</SectionTitle><p className="text-neutral-700">{summary}</p></section>}
        <PersonalDetailsBlock variant="minimal" />
        {experience.length > 0 && (
          <section className={sp.sec}><SectionTitle variant="minimal">Experience</SectionTitle>
            {experience.map((e) => (
              <div key={e.id} className="mb-3">
                <div className="flex justify-between"><p className="font-medium">{e.title} · {e.company}</p><p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
                <ul className="mt-1 list-disc ml-4 text-neutral-700 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
              </div>
            ))}
          </section>
        )}
        {education.length > 0 && (
          <section className={sp.sec}><SectionTitle variant="minimal">Education</SectionTitle>
            {education.map((ed) => <div key={ed.id} className="text-neutral-700"><span className="font-medium">{ed.degree}</span>, {ed.school} · <span className="text-neutral-500">{dateRange(ed.startDate, ed.endDate)}</span></div>)}
          </section>
        )}
        {(skills.technical.length + skills.soft.length) > 0 && (
          <section><SectionTitle variant="minimal">Skills</SectionTitle><p className="text-neutral-700">{[...skills.technical, ...skills.soft].join(" · ")}</p></section>
        )}
      </div>
    );
  }

  if (settings.template === "creative") {
    return (
      <div className={wrapper}>
        <header className="mb-6 p-5 rounded-lg text-white" style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}>
          <h1 className="text-3xl font-extrabold">{personal.fullName || "Your Name"}</h1>
          <p className="opacity-90 mt-1">{personal.jobTitle}</p>
          <div className="text-[11px] mt-2 opacity-90 flex flex-wrap gap-x-3">{[personal.email, personal.phone, personal.location, personal.linkedin].filter(Boolean).map((x, i) => <span key={i}>{x}</span>)}</div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle variant="creative">About</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock variant="creative" />
        {experience.length > 0 && <section className={sp.sec}><SectionTitle variant="creative">Experience</SectionTitle>
          {experience.map((e) => (
            <div key={e.id} className="mb-2 pl-3 border-l-2" style={{ borderColor: accent }}>
              <p className="font-semibold">{e.title} · <span className="font-normal text-neutral-600">{e.company}</span></p>
              <p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p>
              <ul className="mt-1 list-disc ml-4 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        <div className="grid grid-cols-2 gap-4">
          {education.length > 0 && <section><SectionTitle variant="creative">Education</SectionTitle>
            {education.map((ed) => <div key={ed.id} className="text-[11px] mb-1"><p className="font-medium">{ed.degree}</p><p>{ed.school} · {dateRange(ed.startDate, ed.endDate)}</p></div>)}
          </section>}
          {(skills.technical.length + skills.soft.length) > 0 && <section><SectionTitle variant="creative">Skills</SectionTitle>
            <div className="flex flex-wrap gap-1">{[...skills.technical, ...skills.soft].map((s: string) => <span key={s} className="text-[11px] px-2 py-0.5 rounded-full border" style={{ borderColor: accent, color: accent }}>{s}</span>)}</div>
          </section>}
        </div>
      </div>
    );
  }

  if (settings.template === "tech") {
    return (
      <div className={wrapper + " font-mono"}>
        <header className="mb-5">
          <p className="text-[10px]" style={{ color: accent }}>~/resume.md</p>
          <h1 className="text-2xl font-bold">{personal.fullName || "Your Name"}</h1>
          <p className="text-sm" style={{ color: accent }}>&gt; {personal.jobTitle}</p>
          <div className="mt-1"><ContactLine /></div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle variant="tech">about</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock variant="tech" />
        {experience.length > 0 && <section className={sp.sec}><SectionTitle variant="tech">experience</SectionTitle>
          {experience.map((e) => (
            <div key={e.id} className="mb-2">
              <p><span style={{ color: accent }}>▸</span> <strong>{e.title}</strong> @ {e.company} <span className="text-neutral-500">[{dateRange(e.startDate, e.endDate, e.current)}]</span></p>
              <ul className="ml-4 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>- {b}</li>)}</ul>
            </div>
          ))}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section className={sp.sec}><SectionTitle variant="tech">skills</SectionTitle><p>{[...skills.technical, ...skills.soft].join(", ")}</p></section>}
        {education.length > 0 && <section><SectionTitle variant="tech">education</SectionTitle>
          {education.map((ed) => <p key={ed.id}>{ed.degree} — {ed.school} ({dateRange(ed.startDate, ed.endDate)})</p>)}
        </section>}
      </div>
    );
  }

  if (settings.template === "executive") {
    return (
      <div className={wrapper}>
        <header className="text-center mb-6 pb-4 border-b-2" style={{ borderColor: accent }}>
          <h1 className="text-3xl font-bold tracking-wide">{personal.fullName || "Your Name"}</h1>
          <p className="text-sm tracking-[0.3em] uppercase mt-1" style={{ color: accent }}>{personal.jobTitle}</p>
          <div className="mt-2 flex justify-center"><ContactLine /></div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle variant="classic">Executive Summary</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock variant="classic" />
        {experience.length > 0 && <section className={sp.sec}><SectionTitle variant="classic">Professional Experience</SectionTitle>
          {experience.map((e) => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between"><p><strong>{e.company}</strong>{e.location ? `, ${e.location}` : ""}</p><p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
              <p className="italic">{e.title}</p>
              <ul className="mt-1 list-disc ml-5 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        {education.length > 0 && <section className={sp.sec}><SectionTitle variant="classic">Education</SectionTitle>
          {education.map((ed) => <p key={ed.id}><strong>{ed.degree}</strong> — {ed.school} · {dateRange(ed.startDate, ed.endDate)}</p>)}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section><SectionTitle variant="classic">Core Competencies</SectionTitle><p>{[...skills.technical, ...skills.soft].join(" • ")}</p></section>}
      </div>
    );
  }

  if (settings.template === "elegant") {
    return (
      <div className={wrapper + " font-serif"}>
        <header className="mb-6">
          <h1 className="text-4xl" style={{ color: accent }}>{personal.fullName || "Your Name"}</h1>
          <p className="italic text-neutral-600 mt-1">{personal.jobTitle}</p>
          <div className="mt-2"><ContactLine /></div>
        </header>
        {summary && <section className={sp.sec}><h2 className="text-lg italic mb-1" style={{ color: accent }}>Summary</h2><p>{summary}</p></section>}
        <PersonalDetailsBlock />
        {experience.length > 0 && <section className={sp.sec}><h2 className="text-lg italic mb-1" style={{ color: accent }}>Experience</h2>
          {experience.map((e) => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between"><p><strong>{e.title}</strong>, {e.company}</p><p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
              <ul className="mt-1 list-disc ml-5 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        {education.length > 0 && <section className={sp.sec}><h2 className="text-lg italic mb-1" style={{ color: accent }}>Education</h2>
          {education.map((ed) => <p key={ed.id}>{ed.degree} — {ed.school}, {dateRange(ed.startDate, ed.endDate)}</p>)}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section><h2 className="text-lg italic mb-1" style={{ color: accent }}>Skills</h2><p>{[...skills.technical, ...skills.soft].join(", ")}</p></section>}
      </div>
    );
  }

  if (settings.template === "compact") {
    return (
      <div className={wrapper + " text-[11px] leading-snug"}>
        <header className="mb-3 flex justify-between items-end">
          <div>
            <h1 className="text-xl font-bold">{personal.fullName || "Your Name"}</h1>
            <p className="text-[11px]" style={{ color: accent }}>{personal.jobTitle}</p>
          </div>
          <div className="text-right text-[10px] text-neutral-600">
            {personal.email && <div>{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.location && <div>{personal.location}</div>}
          </div>
        </header>
        {summary && <p className="mb-3">{summary}</p>}
        <PersonalDetailsBlock />
        {experience.length > 0 && <section className="mb-3"><h2 className="font-bold border-b mb-1" style={{ borderColor: accent }}>EXPERIENCE</h2>
          {experience.map((e) => (
            <div key={e.id} className="mb-1.5">
              <p><strong>{e.title}</strong>, {e.company} <span className="text-neutral-500">({dateRange(e.startDate, e.endDate, e.current)})</span></p>
              <ul className="list-disc ml-4">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        {education.length > 0 && <section className="mb-3"><h2 className="font-bold border-b mb-1" style={{ borderColor: accent }}>EDUCATION</h2>
          {education.map((ed) => <p key={ed.id}>{ed.degree}, {ed.school} ({dateRange(ed.startDate, ed.endDate)})</p>)}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section><h2 className="font-bold border-b mb-1" style={{ borderColor: accent }}>SKILLS</h2><p>{[...skills.technical, ...skills.soft].join(" • ")}</p></section>}
      </div>
    );
  }

  if (settings.template === "classic") {
    return (
      <div className={wrapper}>
        <header className="text-center mb-5">
          <h1 className="text-2xl font-bold">{personal.fullName || "Your Name"}</h1>
          <p className="text-sm text-neutral-700">{personal.jobTitle}</p>
          <div className="mt-1 flex justify-center"><ContactLine /></div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle variant="classic">Objective</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock variant="classic" />
        {experience.length > 0 && <section className={sp.sec}><SectionTitle variant="classic">Experience</SectionTitle>
          {experience.map((e) => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between"><p><strong>{e.title}</strong> — {e.company}</p><p className="text-[11px]">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
              <ul className="list-disc ml-5 space-y-0.5 mt-1">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        {education.length > 0 && <section className={sp.sec}><SectionTitle variant="classic">Education</SectionTitle>
          {education.map((ed) => <p key={ed.id}>{ed.degree}, {ed.school} ({dateRange(ed.startDate, ed.endDate)})</p>)}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section><SectionTitle variant="classic">Skills</SectionTitle><p>{[...skills.technical, ...skills.soft].join(", ")}</p></section>}
      </div>
    );
  }

  if (settings.template === "bold") {
    return (
      <div className={wrapper}>
        <header className="mb-6 p-5 rounded" style={{ background: accent }}>
          <h1 className="text-4xl font-extrabold uppercase tracking-tight text-white">{personal.fullName || "Your Name"}</h1>
          <p className="text-white/90 font-semibold mt-1">{personal.jobTitle}</p>
          <div className="mt-2 text-white/90 text-[11px] flex flex-wrap gap-x-3">
            {[personal.email, personal.phone, personal.location, personal.linkedin].filter(Boolean).map((x, i) => <span key={i}>{x}</span>)}
          </div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle>Summary</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock />
        {experience.length > 0 && <section className={sp.sec}><SectionTitle>Experience</SectionTitle>
          {experience.map((e) => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between"><p className="font-bold uppercase text-sm">{e.title} · {e.company}</p><p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
              <ul className="mt-1 list-disc ml-5 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        <ProjectsBlock />
        {education.length > 0 && <section className={sp.sec}><SectionTitle>Education</SectionTitle>
          {education.map((ed) => <p key={ed.id}><strong>{ed.degree}</strong> — {ed.school} ({dateRange(ed.startDate, ed.endDate)})</p>)}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section><SectionTitle>Skills</SectionTitle>
          <div className="flex flex-wrap gap-1.5">{[...skills.technical, ...skills.soft].map((s) => <span key={s} className="text-[11px] px-2 py-0.5 font-bold text-white" style={{ background: accent }}>{s}</span>)}</div>
        </section>}
      </div>
    );
  }

  if (settings.template === "monogram") {
    const initials = (personal.fullName || "Y N").split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
    return (
      <div className={wrapper}>
        <header className="mb-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold" style={{ background: accent }}>{initials}</div>
          <div>
            <h1 className="text-3xl font-bold">{personal.fullName || "Your Name"}</h1>
            <p className="text-sm text-neutral-600">{personal.jobTitle}</p>
            <div className="mt-1"><ContactLine /></div>
          </div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle>Profile</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock />
        {experience.length > 0 && <section className={sp.sec}><SectionTitle>Experience</SectionTitle>
          {experience.map((e) => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between"><p className="font-semibold">{e.title} · {e.company}</p><p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
              <ul className="mt-1 list-disc ml-5 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        {education.length > 0 && <section className={sp.sec}><SectionTitle>Education</SectionTitle>
          {education.map((ed) => <p key={ed.id}>{ed.degree} — {ed.school} ({dateRange(ed.startDate, ed.endDate)})</p>)}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section><SectionTitle>Skills</SectionTitle>
          <p>{[...skills.technical, ...skills.soft].join(" · ")}</p>
        </section>}
      </div>
    );
  }

  if (settings.template === "sidebar") {
    return (
      <div className={wrapper + " p-0"}>
        <div className="grid grid-cols-[35%_65%] h-full">
          <aside className="p-6 bg-neutral-100">
            <h1 className="text-xl font-bold leading-tight">{personal.fullName || "Your Name"}</h1>
            <p className="text-[11px] mt-1" style={{ color: accent }}>{personal.jobTitle}</p>
            <div className="mt-4 text-[11px] space-y-0.5">
              {personal.email && <div>{personal.email}</div>}
              {personal.phone && <div>{personal.phone}</div>}
              {personal.location && <div>{personal.location}</div>}
              {personal.linkedin && <div>{personal.linkedin}</div>}
            </div>
            {(skills.technical.length + skills.soft.length) > 0 && (
              <div className="mt-5">
                <h3 className="text-[10px] uppercase tracking-widest font-bold mb-1" style={{ color: accent }}>Skills</h3>
                <ul className="text-[11px] space-y-0.5">{[...skills.technical, ...skills.soft].map(s => <li key={s}>• {s}</li>)}</ul>
              </div>
            )}
            {education.length > 0 && (
              <div className="mt-5">
                <h3 className="text-[10px] uppercase tracking-widest font-bold mb-1" style={{ color: accent }}>Education</h3>
                {education.map(ed => (
                  <div key={ed.id} className="text-[11px] mb-2">
                    <p className="font-semibold">{ed.degree}</p>
                    <p>{ed.school}</p>
                    <p className="text-neutral-500">{dateRange(ed.startDate, ed.endDate)}</p>
                  </div>
                ))}
              </div>
            )}
          </aside>
          <main className="p-7">
            {summary && <section className={sp.sec}><SectionTitle>Summary</SectionTitle><p>{summary}</p></section>}
            <PersonalDetailsBlock />
            {experience.length > 0 && <section className={sp.sec}><SectionTitle>Experience</SectionTitle>
              {experience.map(e => (
                <div key={e.id} className="mb-2">
                  <p className="font-semibold">{e.title}</p>
                  <p className="text-[11px] text-neutral-600">{e.company} · {dateRange(e.startDate, e.endDate, e.current)}</p>
                  <ul className="mt-1 list-disc ml-4 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
                </div>
              ))}
            </section>}
            <ProjectsBlock />
          </main>
        </div>
      </div>
    );
  }

  if (settings.template === "timeline") {
    return (
      <div className={wrapper}>
        <header className="mb-6">
          <h1 className="text-3xl font-bold">{personal.fullName || "Your Name"}</h1>
          <p className="text-sm" style={{ color: accent }}>{personal.jobTitle}</p>
          <div className="mt-2"><ContactLine /></div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle>Summary</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock />
        {experience.length > 0 && <section className={sp.sec}><SectionTitle>Experience</SectionTitle>
          <div className="relative pl-5 border-l-2" style={{ borderColor: accent }}>
            {experience.map(e => (
              <div key={e.id} className="mb-3 relative">
                <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full" style={{ background: accent }} />
                <p className="font-semibold">{e.title} · <span className="font-normal text-neutral-600">{e.company}</span></p>
                <p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p>
                <ul className="mt-1 list-disc ml-4 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>}
        {education.length > 0 && <section className={sp.sec}><SectionTitle>Education</SectionTitle>
          {education.map(ed => <p key={ed.id}>{ed.degree} — {ed.school} ({dateRange(ed.startDate, ed.endDate)})</p>)}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section><SectionTitle>Skills</SectionTitle>
          <div className="flex flex-wrap gap-1.5">{[...skills.technical, ...skills.soft].map(s => <span key={s} className="text-[11px] px-2 py-0.5 rounded" style={{ background: `${accent}20`, color: accent }}>{s}</span>)}</div>
        </section>}
      </div>
    );
  }

  if (settings.template === "gradient") {
    return (
      <div className={wrapper + " p-0"}>
        <header className="p-8 text-white" style={{ background: `linear-gradient(135deg, ${accent}, ${accent}80)` }}>
          <h1 className="text-4xl font-extrabold">{personal.fullName || "Your Name"}</h1>
          <p className="opacity-90 mt-1">{personal.jobTitle}</p>
          <div className="text-[11px] mt-3 opacity-90 flex flex-wrap gap-x-3">{[personal.email, personal.phone, personal.location, personal.linkedin].filter(Boolean).map((x, i) => <span key={i}>{x}</span>)}</div>
        </header>
        <div className="p-8">
          {summary && <section className={sp.sec}><SectionTitle>About</SectionTitle><p>{summary}</p></section>}
          <PersonalDetailsBlock />
          {experience.length > 0 && <section className={sp.sec}><SectionTitle>Experience</SectionTitle>
            {experience.map(e => (
              <div key={e.id} className="mb-2">
                <div className="flex justify-between"><p className="font-semibold">{e.title} · {e.company}</p><p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
                <ul className="mt-1 list-disc ml-5 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
              </div>
            ))}
          </section>}
          {education.length > 0 && <section className={sp.sec}><SectionTitle>Education</SectionTitle>
            {education.map(ed => <p key={ed.id}>{ed.degree} — {ed.school} ({dateRange(ed.startDate, ed.endDate)})</p>)}
          </section>}
          {(skills.technical.length + skills.soft.length) > 0 && <section><SectionTitle>Skills</SectionTitle>
            <div className="flex flex-wrap gap-1.5">{[...skills.technical, ...skills.soft].map(s => <span key={s} className="text-[11px] px-2 py-0.5 rounded-full text-white" style={{ background: accent }}>{s}</span>)}</div>
          </section>}
        </div>
      </div>
    );
  }

  if (settings.template === "academic") {
    return (
      <div className={wrapper + " font-serif"}>
        <header className="text-center mb-5 pb-3 border-b border-neutral-400">
          <h1 className="text-2xl font-bold">{personal.fullName || "Your Name"}</h1>
          <p className="text-xs italic">{personal.jobTitle}</p>
          <div className="text-[11px] mt-1 text-neutral-700">{[personal.email, personal.phone, personal.location].filter(Boolean).join(" · ")}</div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle variant="classic">Research Interests</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock variant="classic" />
        {education.length > 0 && <section className={sp.sec}><SectionTitle variant="classic">Education</SectionTitle>
          {education.map(ed => (
            <div key={ed.id} className="mb-1.5">
              <div className="flex justify-between"><p><strong>{ed.degree}</strong>, {ed.school}</p><p className="text-[11px]">{dateRange(ed.startDate, ed.endDate)}</p></div>
              {ed.description && <p className="text-[11px] italic text-neutral-600">{ed.description}</p>}
            </div>
          ))}
        </section>}
        {experience.length > 0 && <section className={sp.sec}><SectionTitle variant="classic">Experience</SectionTitle>
          {experience.map(e => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between"><p><strong>{e.title}</strong>, {e.company}</p><p className="text-[11px]">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
              <ul className="mt-1 list-disc ml-5 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        {certifications.length > 0 && <section className={sp.sec}><SectionTitle variant="classic">Certifications</SectionTitle>
          {certifications.map(c => <p key={c.id} className="text-[11px]"><strong>{c.name}</strong> — {c.issuer} ({formatDate(c.date)})</p>)}
        </section>}
        {(skills.technical.length + skills.soft.length) > 0 && <section><SectionTitle variant="classic">Skills</SectionTitle><p>{[...skills.technical, ...skills.soft].join(", ")}</p></section>}
      </div>
    );
  }

  if (settings.template === "infographic") {
    return (
      <div className={wrapper}>
        <header className="mb-5 pb-3 border-b-4" style={{ borderColor: accent }}>
          <h1 className="text-3xl font-extrabold" style={{ color: accent }}>{personal.fullName || "Your Name"}</h1>
          <p className="text-sm font-semibold">{personal.jobTitle}</p>
          <div className="mt-2"><ContactLine /></div>
        </header>
        {summary && <section className={sp.sec}><SectionTitle>Summary</SectionTitle><p>{summary}</p></section>}
        <PersonalDetailsBlock />
        {(skills.technical.length + skills.soft.length) > 0 && (
          <section className={sp.sec}>
            <SectionTitle>Skills</SectionTitle>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {[...skills.technical, ...skills.soft].map((s, i) => (
                <div key={s} className="text-[11px]">
                  <div className="flex justify-between mb-0.5"><span>{s}</span></div>
                  <div className="h-1.5 rounded-full bg-neutral-200">
                    <div className="h-full rounded-full" style={{ background: accent, width: `${70 + ((i * 7) % 30)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {experience.length > 0 && <section className={sp.sec}><SectionTitle>Experience</SectionTitle>
          {experience.map(e => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between"><p className="font-semibold">{e.title} · {e.company}</p><p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
              <ul className="mt-1 list-disc ml-5 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          ))}
        </section>}
        {education.length > 0 && <section><SectionTitle>Education</SectionTitle>
          {education.map(ed => <p key={ed.id}>{ed.degree} — {ed.school} ({dateRange(ed.startDate, ed.endDate)})</p>)}
        </section>}
      </div>
    );
  }

  // professional (default fallback)
  return (
    <div className={wrapper}>
      <header className="mb-5 pb-4 border-b" style={{ borderColor: accent }}>
        <h1 className="text-3xl font-bold">{personal.fullName || "Your Name"}</h1>
        <p className="text-sm font-medium mt-1" style={{ color: accent }}>{personal.jobTitle}</p>
        <div className="mt-2"><ContactLine /></div>
      </header>
      {summary && <section className={sp.sec}><SectionTitle>Professional Summary</SectionTitle><p>{summary}</p></section>}
      <PersonalDetailsBlock />
      {experience.length > 0 && <section className={sp.sec}><SectionTitle>Work Experience</SectionTitle>
        {experience.map((e) => (
          <div key={e.id} className="mb-2">
            <div className="flex justify-between"><p className="font-semibold">{e.title}</p><p className="text-[11px] text-neutral-500">{dateRange(e.startDate, e.endDate, e.current)}</p></div>
            <p className="text-[11px] text-neutral-600 italic">{e.company}{e.location ? ` · ${e.location}` : ""}</p>
            <ul className="mt-1 list-disc ml-5 space-y-0.5">{bullets(e.description).map((b, i) => <li key={i}>{b}</li>)}</ul>
          </div>
        ))}
      </section>}
      {education.length > 0 && <section className={sp.sec}><SectionTitle>Education</SectionTitle>
        {education.map((ed) => <div key={ed.id} className="mb-1"><div className="flex justify-between"><p className="font-medium">{ed.degree} — {ed.school}</p><p className="text-[11px] text-neutral-500">{dateRange(ed.startDate, ed.endDate)}</p></div></div>)}
      </section>}
      {(skills.technical.length + skills.soft.length) > 0 && <section className={sp.sec}><SectionTitle>Skills</SectionTitle>
        <div className="flex flex-wrap gap-1.5">{[...skills.technical, ...skills.soft].map((s: string) => <span key={s} className="text-[11px] px-2 py-0.5 rounded border" style={{ borderColor: accent, color: accent }}>{s}</span>)}</div>
      </section>}
      {certifications.length > 0 && <section><SectionTitle>Certifications</SectionTitle>
        {certifications.map((c) => <div key={c.id} className="text-[11px]"><strong>{c.name}</strong> — {c.issuer} ({formatDate(c.date)})</div>)}
      </section>}
    </div>
  );
}
