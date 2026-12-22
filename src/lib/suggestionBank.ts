import { ResumeData } from "@/types/resume";

/**
 * Ready-made writing suggestions by job title. They are shown through the same
 * review window as AI answers, so the person still edits and accepts them; the
 * AI service is only called when a title is not in this bank or the person asks
 * for a rewrite of their own text.
 */
export type BankMode = "summary" | "objective" | "bullets" | "skills-technical" | "skills-soft";

interface Role {
  id: string;
  /** Lower-case words or phrases that identify the role inside a job title. */
  keys: string[];
  /** "experience in <focus>" */
  focus: string;
  /** "a strong focus on <value>" */
  value: string;
  /** "working closely with <collab>" */
  collab: string;
  technical: string[];
  soft: string[];
  bullets: string[];
}

const list = (s: string) => s.split("|").map((x) => x.trim()).filter(Boolean);
const role = (id: string, keys: string, focus: string, value: string, collab: string, technical: string, soft: string, bullets: string): Role =>
  ({ id, keys: list(keys), focus, value, collab, technical: list(technical), soft: list(soft), bullets: list(bullets) });

const COMMON_SOFT = list("Communication|Teamwork|Problem Solving|Time Management|Adaptability|Attention to Detail|Critical Thinking|Ownership");

export const ROLES: Role[] = [
  role("frontend", "frontend|front end|front-end|react developer|angular developer|vue developer|ui developer|web developer|web designer|javascript developer",
    "building responsive, accessible web interfaces", "clean, reusable components and fast page loads", "designers, backend developers and testers",
    "HTML5|CSS3|JavaScript|TypeScript|React|Redux|Tailwind CSS|REST APIs|Git|Responsive Design|Web Accessibility|Jest|Webpack / Vite|Figma Handoff",
    "Attention to Detail|Collaboration|Problem Solving|Communication|Time Management|Adaptability",
    "Built responsive user interfaces from design files using reusable components|Connected front-end screens to REST APIs and handled loading and error states|Improved page performance by reducing bundle size and unnecessary re-renders|Fixed cross-browser and mobile layout issues reported by testers and users|Wrote unit tests for key components and user flows|Reviewed pull requests and followed team coding standards|Worked with designers to keep spacing, colours and typography consistent"),
  role("backend", "backend|back end|back-end|java developer|python developer|node developer|nodejs developer|node.js developer|php developer|.net developer|dotnet developer|api developer|golang developer",
    "designing and maintaining server-side applications and APIs", "reliable, secure and well-tested services", "front-end developers, testers and DevOps teams",
    "Java|Python|Node.js|REST APIs|SQL|PostgreSQL|MySQL|MongoDB|Git|Docker|Unit Testing|Authentication & Authorization|Microservices|API Documentation",
    "Problem Solving|Analytical Thinking|Collaboration|Communication|Ownership|Time Management",
    "Designed and built REST APIs used by web and mobile applications|Wrote database queries and schemas and tuned slow queries|Added input validation, authentication and role-based access checks|Wrote unit and integration tests for new features|Investigated production issues using logs and fixed their root causes|Documented endpoints so other teams could integrate quickly|Took part in code reviews and sprint planning"),
  role("fullstack", "full stack|fullstack|full-stack|mern|mean stack",
    "building web applications end to end, from database to user interface", "clean code and features that work reliably in production", "designers, testers and product owners",
    "JavaScript|TypeScript|React|Node.js|Express|REST APIs|SQL|MongoDB|HTML5|CSS3|Git|Docker|Unit Testing|Deployment",
    "Problem Solving|Ownership|Collaboration|Communication|Adaptability|Time Management",
    "Built features end to end, covering database, API and user interface|Developed reusable front-end components and connected them to back-end services|Designed database tables and wrote queries for new features|Fixed bugs across the stack and added tests to prevent repeats|Deployed releases and checked them in the live environment|Reviewed code from teammates and followed agreed standards|Turned business requirements into working features with the product team"),
  role("mobile", "android|ios developer|ios engineer|flutter|react native|mobile developer|mobile app|app developer|kotlin|swift developer",
    "developing mobile applications for Android and iOS", "smooth, stable apps and a consistent user experience", "designers, backend developers and QA",
    "Kotlin|Java|Swift|Flutter|React Native|Android SDK|REST APIs|Firebase|SQLite|Git|Push Notifications|App Store / Play Store Release|UI Layouts|Unit Testing",
    "Attention to Detail|Problem Solving|Collaboration|Communication|Adaptability|Time Management",
    "Developed mobile app screens and navigation from design files|Integrated REST APIs and handled offline and error states|Fixed crashes and performance issues found in testing and user reports|Published app releases to the store and managed version updates|Added push notifications and local data storage|Wrote unit tests for core app logic|Worked with designers to keep the app consistent across screen sizes"),
  role("software", "software engineer|software developer|sde|programmer|developer|software development engineer|application developer",
    "designing, building and maintaining software applications", "clean, maintainable code and dependable releases", "product, design and testing teams",
    "Data Structures & Algorithms|Object-Oriented Programming|Java|Python|JavaScript|SQL|REST APIs|Git|Unit Testing|Debugging|Agile / Scrum|Code Review|Linux|Software Design",
    "Problem Solving|Analytical Thinking|Collaboration|Communication|Ownership|Continuous Learning",
    "Developed and maintained application features according to requirements|Wrote clean, readable code and covered it with unit tests|Debugged and fixed defects reported by testers and users|Took part in code reviews and gave constructive feedback|Worked in agile sprints with daily stand-ups and planning sessions|Documented technical decisions and setup steps for the team|Collaborated with testers to reproduce and resolve issues"),
  role("data-analyst", "data analyst|business intelligence|bi developer|bi analyst|mis executive|mis analyst|reporting analyst|analytics",
    "turning raw data into clear reports and business insights", "accurate analysis and easy-to-read dashboards", "business, finance and operations teams",
    "SQL|Microsoft Excel|Power BI|Tableau|Python|Pandas|Data Cleaning|Data Visualization|Statistics|Dashboards|Pivot Tables|Reporting|Google Sheets|ETL",
    "Analytical Thinking|Attention to Detail|Communication|Problem Solving|Curiosity|Time Management",
    "Collected, cleaned and validated data from multiple sources|Built dashboards and recurring reports for business teams|Wrote SQL queries to answer questions from stakeholders|Analysed trends and presented findings in clear summaries|Automated manual reports to save time and reduce errors|Checked data quality and flagged inconsistencies|Worked with teams to define the metrics they needed"),
  role("data-science", "data scientist|machine learning|ml engineer|ai engineer|deep learning|nlp engineer|data science",
    "building and evaluating machine learning models on real-world data", "sound experiments and results that can be explained", "engineers, analysts and business stakeholders",
    "Python|Machine Learning|Scikit-learn|Pandas|NumPy|SQL|Statistics|Deep Learning|TensorFlow / PyTorch|Feature Engineering|Model Evaluation|Data Visualization|NLP|Jupyter",
    "Analytical Thinking|Problem Solving|Curiosity|Communication|Collaboration|Attention to Detail",
    "Prepared and explored datasets to understand patterns and data quality|Built and compared machine learning models for business problems|Engineered features and tuned model parameters|Evaluated models with suitable metrics and validation methods|Explained model results to non-technical stakeholders|Worked with engineers to put models into production|Documented experiments so results could be reproduced"),
  role("devops", "devops|cloud engineer|site reliability|sre|aws engineer|azure engineer|cloud architect|platform engineer|infrastructure engineer|cloud administrator",
    "automating deployments and running cloud infrastructure", "stable, secure and repeatable environments", "development, security and support teams",
    "AWS|Azure|Linux|Docker|Kubernetes|CI/CD|Jenkins|GitHub Actions|Terraform|Ansible|Bash Scripting|Monitoring & Logging|Networking Basics|Git",
    "Problem Solving|Ownership|Collaboration|Communication|Calm Under Pressure|Attention to Detail",
    "Built and maintained CI/CD pipelines for automated builds and deployments|Managed cloud servers, storage and networking resources|Wrote infrastructure-as-code to create repeatable environments|Set up monitoring and alerts and responded to incidents|Containerised applications and managed their deployment|Applied security patches and access controls|Documented runbooks for common operational tasks"),
  role("sysadmin", "system administrator|systems administrator|sysadmin|it engineer|it administrator|it support|it executive|desktop support|technical support|network engineer|network administrator|it technician|helpdesk|help desk|service desk|it officer|hardware engineer|system engineer|it specialist",
    "managing servers, networks and end-user IT systems", "reliable systems, quick issue resolution and data security", "users, vendors and internal teams",
    "Windows Server|Linux|Active Directory|Office 365 Administration|Networking (TCP/IP, DNS, DHCP)|Firewall & VPN|Hardware Troubleshooting|Backup & Recovery|Virtualization (VMware / Hyper-V)|Ticketing Systems|Patch Management|Endpoint Security|Remote Support Tools|Asset Management",
    "Troubleshooting|Customer Service|Communication|Patience|Time Management|Attention to Detail",
    "Installed, configured and maintained servers, desktops and network devices|Resolved hardware, software and network issues raised through support tickets|Managed user accounts, permissions and email in Active Directory and Microsoft Office|Performed regular backups and tested data recovery|Applied security patches and kept antivirus and firewalls up to date|Set up new users with laptops, access and required software|Maintained IT asset records and documentation of common fixes"),
  role("security", "cyber security|cybersecurity|security analyst|information security|soc analyst|penetration tester|ethical hacker|security engineer",
    "protecting systems and data from security threats", "careful investigation and clear reporting of risks", "IT, development and compliance teams",
    "Network Security|SIEM|Vulnerability Assessment|Incident Response|Firewalls|Linux|Threat Analysis|OWASP Top 10|Penetration Testing|Endpoint Security|Risk Assessment|Security Policies|Wireshark|Log Analysis",
    "Analytical Thinking|Attention to Detail|Integrity|Communication|Problem Solving|Calm Under Pressure",
    "Monitored security alerts and investigated suspicious activity|Carried out vulnerability scans and tracked fixes to closure|Responded to security incidents and documented findings|Reviewed firewall rules and user access rights|Tested applications for common security weaknesses|Helped write and update security policies and procedures|Ran security awareness sessions for staff"),
  role("qa", "qa engineer|quality assurance|test engineer|software tester|tester|automation engineer|sdet|qa analyst|manual testing|testing engineer",
    "testing software to find defects before release", "thorough test coverage and clear bug reports", "developers, product owners and business analysts",
    "Manual Testing|Test Case Design|Selenium|API Testing|Postman|Regression Testing|Bug Tracking (Jira)|SQL|Test Automation|Agile / Scrum|Smoke & Sanity Testing|Cross-Browser Testing|Test Planning|Java / Python Basics",
    "Attention to Detail|Analytical Thinking|Communication|Collaboration|Patience|Time Management",
    "Wrote and executed test cases based on requirements|Reported defects with clear steps to reproduce and tracked them to closure|Performed regression, smoke and sanity testing before each release|Tested APIs and verified data in the database|Automated repeated test scenarios to speed up regression cycles|Took part in requirement reviews to catch gaps early|Prepared test summary reports for stakeholders"),
  role("ux", "ui/ux|ux designer|ui designer|product designer|ux researcher|interaction designer|ui ux|visual designer|ux/ui",
    "designing clear, user-friendly digital products", "simple flows, consistency and decisions backed by user feedback", "product managers, developers and researchers",
    "Figma|Wireframing|Prototyping|User Research|Usability Testing|Design Systems|Information Architecture|Interaction Design|Visual Design|User Flows|Responsive Design|Accessibility|Adobe XD|Design Handoff",
    "Empathy|Communication|Collaboration|Creativity|Attention to Detail|Openness to Feedback",
    "Designed wireframes, user flows and high-fidelity screens for web and mobile|Built interactive prototypes to test ideas with users|Ran usability tests and turned findings into design changes|Maintained and extended the design system and component library|Worked with developers during handoff and reviewed built screens|Presented design decisions to stakeholders and gathered feedback|Simplified complex flows to reduce steps for users"),
  role("graphic", "graphic designer|graphics designer|creative designer|motion designer|video editor|illustrator|brand designer",
    "creating visual content for print, web and social media", "strong layouts, brand consistency and on-time delivery", "marketing teams, clients and printers",
    "Adobe Photoshop|Adobe Illustrator|Adobe InDesign|Canva|Typography|Layout Design|Branding|Social Media Creatives|Logo Design|Print Design|Colour Theory|Video Editing|Adobe Premiere Pro|After Effects",
    "Creativity|Attention to Detail|Communication|Time Management|Openness to Feedback|Collaboration",
    "Designed social media posts, banners and marketing material|Created logos and brand assets in line with brand guidelines|Prepared print-ready files for brochures, flyers and packaging|Edited photos and short videos for campaigns|Turned briefs from clients and marketing into visual concepts|Revised designs based on feedback and met deadlines|Kept design files organised for reuse by the team"),
  role("product", "product manager|product owner|associate product manager|apm|product lead",
    "defining product direction and delivering features users need", "clear priorities and decisions based on user and business data", "engineering, design, sales and support teams",
    "Product Roadmapping|User Research|Requirement Writing (PRDs)|Agile / Scrum|Backlog Prioritization|Data Analysis|A/B Testing|Stakeholder Management|Wireframing|Market Research|Go-to-Market Planning|Jira|SQL Basics|Product Metrics",
    "Leadership|Communication|Decision Making|Empathy|Problem Solving|Negotiation",
    "Defined product requirements and wrote clear user stories|Prioritised the backlog with engineering and design|Gathered feedback from users and turned it into improvements|Tracked product metrics and reported progress to stakeholders|Planned releases and coordinated launch activities|Researched competitors and market needs|Ran sprint planning and review meetings with the team"),
  role("project", "project manager|program manager|scrum master|project coordinator|delivery manager|project lead|pmo",
    "planning and delivering projects on time and within scope", "clear plans, risk control and regular communication", "clients, vendors and cross-functional teams",
    "Project Planning|Agile / Scrum|Risk Management|Stakeholder Management|Budgeting|Scheduling|MS Project|Jira|Resource Planning|Status Reporting|Scope Management|Vendor Management|Process Improvement|Documentation",
    "Leadership|Communication|Organisation|Problem Solving|Negotiation|Decision Making",
    "Planned project scope, timelines and resources with stakeholders|Tracked progress and reported status, risks and issues regularly|Coordinated work across teams and removed blockers|Ran daily stand-ups, sprint planning and retrospectives|Managed changes to scope and communicated their impact|Worked with vendors and clients to meet agreed deliverables|Maintained project documentation and lessons learned"),
  role("ba", "business analyst|functional consultant|systems analyst|process analyst|requirements analyst",
    "gathering requirements and turning business needs into clear solutions", "accurate documentation and practical recommendations", "business users, developers and testers",
    "Requirement Gathering|Business Process Mapping|User Stories|SQL|Microsoft Excel|Data Analysis|Stakeholder Management|UAT|Wireframing|Agile / Scrum|Documentation (BRD / FRD)|Jira|Gap Analysis|Power BI",
    "Analytical Thinking|Communication|Problem Solving|Attention to Detail|Collaboration|Facilitation",
    "Gathered and documented business requirements from stakeholders|Mapped current processes and identified gaps and improvements|Wrote user stories and acceptance criteria for the development team|Supported user acceptance testing and tracked issues to closure|Analysed data to support business decisions|Prepared functional documents and process flows|Acted as the link between business users and the technical team"),
  role("marketing", "digital marketing|marketing executive|marketing manager|seo|social media|performance marketing|marketing specialist|marketing associate|brand manager|growth marketer|ppc|marketing",
    "planning and running marketing campaigns across digital channels", "measurable results and consistent brand messaging", "sales, design and content teams",
    "SEO|Google Ads|Meta Ads|Social Media Marketing|Content Marketing|Email Marketing|Google Analytics|Keyword Research|Campaign Management|Copywriting|Marketing Automation|Lead Generation|Canva|Reporting",
    "Creativity|Communication|Analytical Thinking|Adaptability|Collaboration|Time Management",
    "Planned and ran campaigns across search, social media and email|Carried out keyword research and optimised website pages for search|Managed social media calendars and published content regularly|Tracked campaign performance and prepared reports|Wrote ad copy and coordinated creatives with designers|Managed advertising budgets and adjusted bids and targeting|Generated and qualified leads for the sales team"),
  role("sales", "sales executive|sales manager|business development|bde|bdm|sales associate|account executive|account manager|relationship manager|sales officer|inside sales|field sales|sales representative|sales",
    "finding new customers and building long-term client relationships", "understanding customer needs and following through on commitments", "marketing, operations and support teams",
    "Lead Generation|Cold Calling|Client Relationship Management|Negotiation|CRM (Salesforce / Zoho)|Sales Presentations|Product Demonstrations|Pipeline Management|Market Research|Account Management|Proposal Writing|Follow-ups|B2B / B2C Sales|MS Excel",
    "Communication|Persuasion|Relationship Building|Resilience|Active Listening|Time Management",
    "Identified and contacted potential customers through calls, emails and visits|Presented products and services and explained their benefits|Followed up with leads and moved them through the sales pipeline|Negotiated terms and closed deals with customers|Maintained customer records and activity in the CRM|Built relationships with existing clients to encourage repeat business|Shared customer feedback and market information with the team"),
  role("support", "customer service|customer support|customer care|call center|call centre|bpo|customer success|support executive|telecaller|voice process|chat support|client servicing",
    "helping customers and resolving their queries quickly and politely", "first-contact resolution and customer satisfaction", "sales, technical and operations teams",
    "Customer Handling|Call Handling|Email & Chat Support|CRM Tools|Complaint Resolution|Ticketing Systems|Product Knowledge|Data Entry|MS Office|Escalation Handling|Order Processing|Typing Speed|Upselling|Documentation",
    "Communication|Patience|Empathy|Active Listening|Problem Solving|Calm Under Pressure",
    "Answered customer queries by phone, email and chat|Resolved complaints and escalated complex cases to the right team|Recorded every interaction accurately in the CRM|Explained products, services and policies clearly|Followed up with customers until their issue was closed|Met quality and response-time standards set by the team|Shared recurring customer issues with supervisors"),
  role("hr", "human resources|hr executive|hr manager|recruiter|talent acquisition|hr generalist|hr assistant|hr coordinator|hr business partner|hrbp|hr",
    "recruitment, onboarding and day-to-day employee support", "fair processes, accurate records and confidentiality", "hiring managers, employees and leadership",
    "Recruitment|Sourcing|Screening & Interviewing|Onboarding|Employee Relations|HRMS|Payroll Coordination|Attendance & Leave Management|Performance Management|HR Policies|Job Portals (Naukri, LinkedIn)|Employee Engagement|Compliance|MS Excel",
    "Communication|Empathy|Confidentiality|Organisation|Negotiation|Relationship Building",
    "Sourced and screened candidates through job portals and referrals|Scheduled interviews and coordinated with hiring managers|Managed onboarding, documentation and induction of new joiners|Maintained employee records and attendance in the HR system|Answered employee questions on policies, leave and payroll|Organised employee engagement activities|Supported performance review and exit processes"),
  role("finance", "accountant|accounts executive|accounts assistant|finance executive|financial analyst|finance manager|auditor|chartered accountant|bookkeeper|accounts officer|accounting|tax consultant|finance",
    "maintaining accurate financial records and reports", "accuracy, compliance and meeting deadlines", "auditors, vendors and management",
    "Tally ERP / Prime|GST|TDS|Accounts Payable|Accounts Receivable|Bank Reconciliation|Financial Reporting|MS Excel|Invoicing|Journal Entries|Balance Sheet Preparation|Budgeting|Auditing|Taxation",
    "Attention to Detail|Integrity|Analytical Thinking|Time Management|Communication|Organisation",
    "Recorded day-to-day accounting entries and maintained ledgers|Prepared and filed GST and TDS returns on time|Reconciled bank statements and vendor accounts|Processed invoices, payments and receipts|Prepared monthly financial reports for management|Supported internal and statutory audits with required documents|Followed up on outstanding payments from customers"),
  role("teacher", "teacher|lecturer|professor|tutor|faculty|trainer|instructor|educator|teaching assistant",
    "teaching and guiding students to understand and apply what they learn", "clear explanations and a supportive classroom", "students, parents and fellow teachers",
    "Lesson Planning|Classroom Management|Curriculum Development|Student Assessment|Subject Knowledge|Online Teaching Tools|Presentation Skills|Activity-Based Learning|Parent Communication|MS Office|Exam Preparation|Mentoring|Record Keeping|Smart Class Tools",
    "Communication|Patience|Empathy|Creativity|Leadership|Organisation",
    "Planned and delivered lessons according to the curriculum|Used activities and examples to make topics easier to understand|Assessed students through tests, assignments and class participation|Gave regular feedback to students and parents|Maintained attendance and academic records|Supported students who needed extra help|Took part in school events and staff meetings"),
  role("content", "content writer|copywriter|content creator|technical writer|editor|content strategist|blogger|journalist|content executive",
    "writing clear, engaging content for web and marketing", "accuracy, a consistent voice and search-friendly writing", "marketing, design and product teams",
    "Content Writing|Copywriting|SEO Writing|Editing & Proofreading|Research|Blog Writing|Social Media Content|WordPress|Keyword Research|Grammar|Content Planning|Email Copy|Technical Writing|Google Docs",
    "Creativity|Attention to Detail|Communication|Time Management|Curiosity|Openness to Feedback",
    "Wrote blogs, website pages and social media content|Researched topics and keywords before writing|Edited and proofread content for grammar, clarity and tone|Followed brand voice and style guidelines|Optimised content for search engines|Worked with designers to pair content with visuals|Planned content calendars and met publishing deadlines"),
  role("admin", "office assistant|office administrator|administrative|admin executive|back office|data entry|receptionist|front office|office executive|computer operator|personal assistant|executive assistant|secretary|admin",
    "handling office administration, records and day-to-day coordination", "accuracy, organisation and timely follow-up", "management, staff and visitors",
    "MS Office|MS Excel|Data Entry|Typing|Record Keeping|Email Handling|Scheduling|Filing & Documentation|Front Desk Management|Inventory Tracking|Vendor Coordination|Travel Booking|Billing|Google Workspace",
    "Organisation|Communication|Attention to Detail|Time Management|Reliability|Multitasking",
    "Entered and updated records accurately in spreadsheets and software|Handled phone calls, emails and visitors politely|Scheduled meetings and maintained calendars|Prepared letters, reports and other office documents|Maintained physical and digital filing systems|Tracked office supplies and coordinated with vendors|Supported other departments with day-to-day administrative work"),
  role("operations", "operations executive|operations manager|operations|supply chain|logistics|warehouse|store manager|inventory|procurement|purchase executive|production supervisor",
    "running daily operations and keeping processes efficient", "smooth workflows, cost control and quality", "vendors, teams and management",
    "Operations Management|Inventory Management|Logistics Coordination|Vendor Management|Process Improvement|MS Excel|ERP Systems|Procurement|Scheduling|Quality Control|Reporting|Team Supervision|Order Processing|Documentation",
    "Organisation|Problem Solving|Leadership|Communication|Decision Making|Time Management",
    "Coordinated daily operations to meet service and delivery targets|Tracked inventory levels and raised purchase requests on time|Worked with vendors and transporters to ensure timely deliveries|Prepared daily and monthly operations reports|Identified process gaps and suggested improvements|Supervised staff schedules and task allocation|Ensured quality and safety procedures were followed"),
  role("mechanical", "mechanical engineer|mechanical|design engineer|production engineer|maintenance engineer|quality engineer|manufacturing engineer|automobile engineer",
    "design, production and maintenance of mechanical systems", "safety, quality standards and reduced downtime", "production, quality and maintenance teams",
    "AutoCAD|SolidWorks|CATIA|GD&T|Manufacturing Processes|Preventive Maintenance|Quality Control|Root Cause Analysis|Production Planning|Lean Manufacturing|5S|MS Excel|Engineering Drawings|Material Selection",
    "Problem Solving|Analytical Thinking|Teamwork|Attention to Detail|Communication|Time Management",
    "Prepared and reviewed 2D drawings and 3D models of components|Monitored production to meet quality and output targets|Carried out preventive maintenance and attended breakdowns|Inspected parts against drawings and quality standards|Analysed the root cause of defects and took corrective action|Followed safety procedures and 5S practices on the shop floor|Maintained production and maintenance records"),
  role("civil", "civil engineer|site engineer|structural engineer|site supervisor|quantity surveyor|construction|civil",
    "planning, supervising and checking construction work on site", "safety, quality of work and timely completion", "contractors, architects and clients",
    "AutoCAD|Site Supervision|Quantity Estimation|Bar Bending Schedule|Construction Planning|Quality Control|Surveying|MS Project|Structural Drawings|Billing|Material Testing|Safety Standards|Staad Pro|MS Excel",
    "Leadership|Problem Solving|Communication|Attention to Detail|Teamwork|Time Management",
    "Supervised daily site work and checked it against drawings|Prepared quantity estimates and bar bending schedules|Coordinated with contractors, suppliers and labour teams|Checked material quality and carried out site tests|Prepared daily progress reports and measurement records|Ensured safety rules were followed on site|Verified contractor bills against work completed"),
  role("electrical", "electrical engineer|electronics engineer|electrical|electronics|embedded engineer|instrumentation|electrician|plc",
    "installation, testing and maintenance of electrical and electronic systems", "safety, accuracy and reliable operation", "maintenance, production and project teams",
    "Electrical Circuit Design|PLC Programming|AutoCAD Electrical|Wiring & Installation|Testing & Commissioning|Preventive Maintenance|Control Panels|Troubleshooting|Embedded C|Microcontrollers|Power Systems|Multimeter & Test Equipment|Safety Standards|MS Excel",
    "Problem Solving|Attention to Detail|Teamwork|Analytical Thinking|Communication|Safety Awareness",
    "Installed, tested and commissioned electrical equipment and panels|Carried out preventive maintenance and attended breakdowns|Read and prepared electrical drawings and wiring diagrams|Diagnosed faults using test equipment and fixed them|Programmed and maintained PLC-based control systems|Followed electrical safety standards and procedures|Kept maintenance logs and equipment records up to date"),
  role("nurse", "nurse|nursing|staff nurse|healthcare assistant|medical assistant|pharmacist|lab technician|physiotherapist",
    "providing safe, compassionate patient care", "patient safety, hygiene and accurate records", "doctors, patients and their families",
    "Patient Care|Vital Signs Monitoring|Medication Administration|Wound Care|Infection Control|Patient Records|Emergency Care|IV Therapy|Patient Education|Clinical Documentation|First Aid|Ward Management|Medical Equipment Handling|Hygiene Standards",
    "Empathy|Communication|Patience|Attention to Detail|Teamwork|Calm Under Pressure",
    "Monitored patients' vital signs and recorded observations|Gave medication and treatment as prescribed by doctors|Assisted doctors during examinations and procedures|Maintained accurate and up-to-date patient records|Followed infection control and hygiene procedures|Explained care instructions to patients and their families|Responded quickly to emergencies and changes in patient condition"),
  role("banking", "bank|banking|loan officer|credit analyst|teller|cashier|insurance advisor|relationship officer",
    "handling customer accounts, transactions and banking services", "accuracy, compliance and helpful customer service", "customers, branch staff and back-office teams",
    "Customer Service|Cash Handling|KYC Compliance|Account Opening|Loan Processing|Banking Software|Cross-Selling|Documentation|Credit Assessment|MS Excel|Transaction Processing|Financial Products|Risk Awareness|Complaint Resolution",
    "Communication|Integrity|Attention to Detail|Relationship Building|Patience|Time Management",
    "Handled customer transactions accurately and balanced cash daily|Opened accounts and completed KYC checks and documentation|Explained banking products and helped customers choose suitable ones|Processed loan applications and verified supporting documents|Resolved customer queries and complaints|Followed bank policies and compliance requirements|Maintained records and prepared daily reports"),
];

const norm = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9+#./ -]/g, " ").replace(/\s+/g, " ").trim()} `;

/** The role whose longest keyword appears as a whole phrase in the job title, or null. */
export function findRole(jobTitle: string): Role | null {
  const t = norm(jobTitle || "");
  if (t.trim().length < 2) return null;
  let best: Role | null = null;
  let bestLen = 0;
  for (const r of ROLES) {
    for (const k of r.keys) {
      // The general "software" role only answers when no more specific role matches.
      const len = r.id === "software" ? 1 : k.length;
      if (len > bestLen && t.includes(` ${k} `)) {
        best = r;
        bestLen = len;
      }
    }
  }
  return best;
}

/** `count` items starting at a position that moves with each attempt, so "Try again" shows something new. */
function window<T>(items: T[], count: number, attempt: number): T[] {
  if (items.length <= count) return items;
  const start = (attempt * Math.max(1, Math.floor(count / 2))) % items.length;
  return Array.from({ length: count }, (_, i) => items[(start + i) % items.length]);
}

const joinAnd = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const cleanTitle = (t: string) => t.trim().replace(/\s+/g, " ");

/**
 * A ready-made suggestion for this job title, or null when the bank has nothing
 * suitable (the caller then asks the AI service). No years, numbers, employers
 * or results are ever claimed; skills named in a summary are the person's own
 * when they have listed some.
 */
export function bankSuggestion(mode: BankMode, jobTitle: string, data?: ResumeData, attempt = 0): string | null {
  const r = findRole(jobTitle);
  if (!r) return null;
  const title = cleanTitle(jobTitle);
  const own = data?.skills.technical.filter((s) => s.trim()) ?? [];
  const skills = joinAnd((own.length >= 3 ? own : window(r.technical, 3, attempt)).slice(0, 3));
  const experienced = !!data?.experience.some((e) => e.title.trim() || e.company.trim());

  switch (mode) {
    case "summary": {
      const opening = experienced ? `${title} with experience in ${r.focus}` : `${title} with a strong foundation in ${r.focus}`;
      const variants = [
        `${opening}. Skilled in ${skills}, with a strong focus on ${r.value}. Comfortable working closely with ${r.collab} to deliver work that meets expectations. Quick to learn new tools and committed to continuous improvement.`,
        `Detail-oriented ${title} focused on ${r.focus}. Brings working knowledge of ${skills} and a consistent approach to ${r.value}. Communicates clearly with ${r.collab} and takes ownership of tasks from start to finish.`,
        `${opening} and a practical, solution-minded approach. Core strengths include ${skills}. Values ${r.value} and works well with ${r.collab}. Looking to contribute to a team where quality and reliability matter.`,
      ];
      return variants[attempt % variants.length];
    }
    case "objective": {
      const variants = [
        `Motivated and detail-oriented candidate seeking a ${title} position to apply skills in ${skills}. Eager to contribute to ${r.focus} while learning from experienced colleagues. Committed to ${r.value} and steady professional growth.`,
        `To begin a career as a ${title} in an organisation that values learning and initiative. Keen to use knowledge of ${skills} in ${r.focus}, and to grow into a dependable member of the team.`,
        `Seeking an entry-level ${title} role where a foundation in ${skills} can be put to practical use. Looking forward to working with ${r.collab}, taking on new challenges and building strong professional skills.`,
      ];
      return variants[attempt % variants.length];
    }
    case "bullets":
      return window(r.bullets, 5, attempt).join("\n");
    case "skills-technical": {
      const have = new Set(own.map((s) => s.toLowerCase()));
      const fresh = r.technical.filter((s) => !have.has(s.toLowerCase()));
      return fresh.length >= 3 ? window(fresh, 10, attempt).join(", ") : null;
    }
    case "skills-soft": {
      const have = new Set((data?.skills.soft ?? []).map((s) => s.toLowerCase()));
      const pool = [...r.soft, ...COMMON_SOFT.filter((s) => !r.soft.includes(s))].filter((s) => !have.has(s.toLowerCase()));
      return pool.length >= 3 ? window(pool, 8, attempt).join(", ") : null;
    }
  }
}
