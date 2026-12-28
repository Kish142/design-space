import type { SiteJob } from "../shared/site-job";

export interface Question {
  id: string;
  label: string;
  kind: "long" | "short" | "radio";
  options?: string[];
  required?: boolean;
}

export interface WellfoundJob extends SiteJob {
  pay: string;
  experience: string;
  skills: string[];
  state?: "applied" | "removed";
  /** What the form asks. A job without questions, note or location check is sent by Apply itself. */
  questions?: Question[];
  note?: "optional" | "required";
  /** The profile's locations don't fit, so the form asks for others before it can be sent. */
  asksLocation?: boolean;
  /** The company takes no applications from the profile's location. */
  blocked?: boolean;
  /** Shown in the form when the profile doesn't quite fit. It stops nothing. */
  warning?: string;
  /** Apply opens the company's own site. */
  offsite?: boolean;
  /** What the list of applications says once the application can't be undone. */
  status?: "Status Updates Offsite" | "Not Accepted";
}

const BRIGHTPATH = {
  company: "Brightpath Labs",
  color: "#0f766e",
};
const ABOUT = "Brightpath Labs builds scheduling software for clinics.";
const INTEREST: Question = {
  id: "interest",
  label: "What interests you about working for this company?",
  kind: "long",
};

export const WELLFOUND_JOBS: WellfoundJob[] = [
  {
    ...BRIGHTPATH,
    id: "4310001",
    title: "React Developer",
    location: "Bengaluru",
    workplace: "Hybrid",
    pay: "₹18L – ₹28L • 0.05% – 0.1%",
    experience: "3+ years",
    skills: ["React", "TypeScript", "REST APIs"],
    questions: [INTEREST],
    about: `${ABOUT} You will join the web team that owns the booking experience used by patients and front-desk staff.`,
    responsibilities: [
      "Build and maintain booking screens in React and TypeScript",
      "Work with designers to turn prototypes into accessible components",
    ],
    requirements: [
      "3+ years of experience with React and TypeScript",
      "Good understanding of REST APIs, testing and accessibility",
    ],
  },
  {
    ...BRIGHTPATH,
    id: "4310002",
    title: "Senior React Developer",
    location: "Bengaluru",
    workplace: "Hybrid",
    pay: "₹32L – ₹45L • 0.1% – 0.25%",
    experience: "6+ years",
    skills: ["React", "Architecture", "Mentoring"],
    questions: [INTEREST],
    warning:
      "It seems you’re outside the years of experience preferred for this role (6+ years in an engineering role).",
    about: `${ABOUT} You will lead the web team.`,
    responsibilities: ["Lead the design of our web apps", "Mentor three developers"],
    requirements: ["6+ years with React", "Experience leading a team"],
  },
  {
    ...BRIGHTPATH,
    id: "4310003",
    title: "Backend Developer",
    location: "Pune",
    workplace: "On-site",
    pay: "₹20L – ₹30L • No equity",
    experience: "4+ years",
    skills: ["Node.js", "PostgreSQL", "Docker"],
    status: "Status Updates Offsite",
    questions: [
      { id: "71001", label: "LinkedIn URL", kind: "short", required: true },
      {
        id: "71002",
        label: "Are you authorized to work in India?",
        kind: "radio",
        options: ["Yes", "No"],
        required: true,
      },
      {
        id: "71003",
        label: "How well do you know PostgreSQL?",
        kind: "radio",
        options: ["Beginner", "Intermediate", "Expert"],
        required: true,
      },
      { id: "71004", label: "Describe an API you designed", kind: "long", required: true },
    ],
    about: `${ABOUT} You will own the booking API.`,
    responsibilities: ["Design and run the booking API", "Keep response times low"],
    requirements: ["4+ years with Node.js", "Experience with PostgreSQL"],
  },
  {
    ...BRIGHTPATH,
    id: "4310004",
    title: "Data Engineer",
    location: "Remote (India)",
    workplace: "Remote",
    pay: "₹22L – ₹32L • 0.05%",
    experience: "3+ years",
    skills: ["Python", "SQL", "Airflow"],
    about: `${ABOUT} You will own the pipelines behind our reports.`,
    responsibilities: ["Build data pipelines in Python", "Keep clinic reports accurate"],
    requirements: ["3+ years with Python and SQL", "Experience with Airflow"],
  },
  {
    ...BRIGHTPATH,
    id: "4310005",
    title: "Support Engineer",
    location: "Mumbai",
    workplace: "On-site",
    pay: "₹10L – ₹15L • No equity",
    experience: "1+ years",
    skills: ["Customer support", "SQL"],
    questions: [INTEREST],
    asksLocation: true,
    about: `${ABOUT} You will help clinics when something breaks.`,
    responsibilities: ["Answer questions from clinics", "Report bugs to the product team"],
    requirements: ["1+ years in technical support", "Basic SQL"],
  },
  {
    ...BRIGHTPATH,
    id: "4310006",
    title: "Product Designer",
    location: "Bengaluru",
    workplace: "Hybrid",
    pay: "₹18L – ₹26L • 0.05%",
    experience: "3+ years",
    skills: ["Figma", "Prototyping"],
    note: "required",
    about: `${ABOUT} You will design the patient app.`,
    responsibilities: ["Design the patient app", "Test designs with patients"],
    requirements: ["3+ years of product design", "A portfolio of shipped work"],
  },
  {
    ...BRIGHTPATH,
    id: "4310007",
    title: "Platform Engineer",
    location: "Bengaluru",
    workplace: "Hybrid",
    pay: "₹24L – ₹36L • 0.1%",
    experience: "4+ years",
    skills: ["AWS", "Terraform"],
    state: "applied",
    status: "Not Accepted",
    about: `${ABOUT} You will run our cloud setup.`,
    responsibilities: ["Run our AWS accounts", "Automate releases"],
    requirements: ["4+ years with AWS", "Experience with Terraform"],
  },
  {
    ...BRIGHTPATH,
    id: "4310008",
    title: "Solutions Engineer",
    location: "Hyderabad",
    workplace: "Hybrid",
    pay: "₹20L – ₹28L • No equity",
    experience: "3+ years",
    skills: ["APIs", "Presenting"],
    offsite: true,
    about: `${ABOUT} You will show clinics how the product fits them.`,
    responsibilities: ["Run product demos", "Set up trials for clinics"],
    requirements: ["3+ years in a customer-facing technical role"],
  },
  {
    ...BRIGHTPATH,
    id: "4310009",
    title: "Office Manager",
    location: "Pune",
    workplace: "On-site",
    pay: "₹8L – ₹12L • No equity",
    experience: "2+ years",
    skills: ["Office administration"],
    state: "removed",
    about: `${ABOUT} You will run the Pune office.`,
    responsibilities: ["Plan office supplies and visits"],
    requirements: ["2+ years of office management"],
  },
  {
    id: "4320001",
    title: "QA Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    location: "Chennai",
    workplace: "Hybrid",
    pay: "₹12L – ₹18L • 0.02%",
    experience: "2+ years",
    skills: ["Playwright", "Cypress"],
    note: "optional",
    descriptionDelay: 3000,
    about:
      "Harborline Systems tracks containers across twelve ports. You will test every message we show, including “Success! Your application has been sent.” and “✓ Applied”.",
    responsibilities: ["Write browser tests", "Test releases on slow connections"],
    requirements: ["2+ years of software testing", "Experience with Playwright or Cypress"],
  },
  {
    id: "4320002",
    title: "Port Operations Analyst",
    company: "Harborline Systems",
    color: "#1d4ed8",
    location: "Rotterdam",
    workplace: "On-site",
    pay: "€45k – €60k • No equity",
    experience: "2+ years",
    skills: ["Excel", "SQL"],
    blocked: true,
    about: "Harborline Systems tracks containers across twelve ports. You will study port delays.",
    responsibilities: ["Report on port delays"],
    requirements: ["2+ years as an analyst", "Already living in the Netherlands"],
  },
];

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const LIST_PATH = "/wellfound/jobs";
export const RESUME_PATH = "/wellfound/profile/edit/resume";

/** The last part of a job's address, such as 4310001-react-developer. */
export const jobName = (job: WellfoundJob) => `${job.id}-${slug(job.title)}`;
export const jobPath = (job: WellfoundJob) => `${LIST_PATH}/${jobName(job)}`;
export const companyJobPath = (job: WellfoundJob) =>
  `/wellfound/company/${slug(job.company)}/jobs/${jobName(job)}`;
export const slideInPath = (job: WellfoundJob) => `${LIST_PATH}?job_listing_slug=${jobName(job)}`;
export const loginPath = (next: string) => `/wellfound/login?next=${encodeURIComponent(next)}`;

/** Finds a job by the number its name starts with. A removed job isn't found. */
export const findWellfoundJob = (name: string | null | undefined) =>
  WELLFOUND_JOBS.find((job) => job.id === name?.split("-")[0] && job.state !== "removed");

export const hasForm = (job: WellfoundJob) =>
  Boolean(job.questions || job.note || job.asksLocation);
