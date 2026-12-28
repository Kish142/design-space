import type { SiteJob } from "../shared/site-job";

export interface Question {
  /** The field's name and the end of its test ID. The real site uses a random code too. */
  name: string;
  label: string;
  kind: "number" | "text" | "textarea" | "select" | "radio" | "file";
  options?: string[];
  required?: boolean;
}

export interface IndeedJob extends SiteJob {
  salary: string;
  jobType: string;
  /** "form" opens the site's own steps, "external" opens the company site. */
  apply: "form" | "external";
  state?: "applied" | "expired" | "verify";
  /** Each inner list is one page of questions. */
  questionPages?: Question[][];
  /** Adds the page that asks for one relevant job. */
  asksExperience?: boolean;
}

const BRIGHTPATH = { company: "Brightpath Labs", color: "#0f766e" };
const ABOUT = "Brightpath Labs builds scheduling software for clinics.";

export const INDEED_JOBS: IndeedJob[] = [
  {
    ...BRIGHTPATH,
    id: "5a1c0e9b7d2f0101",
    title: "React Developer",
    location: "Bengaluru, Karnataka",
    workplace: "Hybrid",
    salary: "₹18,00,000 - ₹26,00,000 a year",
    jobType: "Full-time",
    apply: "form",
    asksExperience: true,
    questionPages: [
      [
        {
          name: "q_3f9a61",
          label: "How many years of React experience do you have?",
          kind: "number",
          required: true,
        },
        {
          name: "q_8b20c4",
          label: "Can you commute to Bengaluru three days a week?",
          kind: "radio",
          options: ["Yes", "No"],
          required: true,
        },
      ],
      [
        {
          name: "q_d175e2",
          label: "What is your notice period?",
          kind: "select",
          options: ["Immediate", "30 days", "60 days", "90 days"],
          required: true,
        },
        { name: "q_6c03ab", label: "What did you build last? (optional)", kind: "textarea" },
      ],
    ],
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
    id: "5a1c0e9b7d2f0102",
    title: "React Developer",
    location: "Pune, Maharashtra",
    workplace: "On-site",
    salary: "₹14,00,000 - ₹20,00,000 a year",
    jobType: "Full-time",
    apply: "form",
    about: `${ABOUT} You will build the clinic dashboard.`,
    responsibilities: ["Build dashboard screens in React", "Fix bugs reported by clinics"],
    requirements: ["2+ years of experience with React", "Experience with charts"],
  },
  {
    ...BRIGHTPATH,
    id: "5a1c0e9b7d2f0103",
    title: "Support Engineer",
    location: "Pune, Maharashtra",
    workplace: "On-site",
    salary: "₹6,00,000 - ₹9,00,000 a year",
    jobType: "Full-time",
    apply: "form",
    about: `${ABOUT} You will help clinics set it up.`,
    responsibilities: ["Answer technical questions from clinics", "Report bugs with clear steps"],
    requirements: ["1+ year in technical support", "Basic SQL"],
  },
  {
    ...BRIGHTPATH,
    id: "5a1c0e9b7d2f0104",
    title: "Data Engineer",
    location: "Hyderabad, Telangana",
    workplace: "Remote",
    salary: "₹20,00,000 - ₹30,00,000 a year",
    jobType: "Full-time",
    apply: "external",
    about: `${ABOUT} You will own the pipelines behind our reports.`,
    responsibilities: ["Build data pipelines in Python", "Keep clinic reports accurate"],
    requirements: ["3+ years with Python and SQL", "Experience with Airflow"],
  },
  {
    ...BRIGHTPATH,
    id: "5a1c0e9b7d2f0105",
    title: "Backend Developer",
    location: "Bengaluru, Karnataka",
    workplace: "Hybrid",
    salary: "₹22,00,000 - ₹32,00,000 a year",
    jobType: "Full-time",
    apply: "form",
    state: "applied",
    about: `${ABOUT} You will own the booking API.`,
    responsibilities: ["Design and run the booking API", "Keep response times low"],
    requirements: ["4+ years with Node.js", "Experience with PostgreSQL"],
  },
  {
    ...BRIGHTPATH,
    id: "5a1c0e9b7d2f0106",
    title: "Office Manager",
    location: "Pune, Maharashtra",
    workplace: "On-site",
    salary: "₹5,00,000 - ₹7,00,000 a year",
    jobType: "Full-time",
    apply: "form",
    state: "expired",
    about: `${ABOUT} You will run the Pune office.`,
    responsibilities: ["Plan office supplies and visits"],
    requirements: ["2+ years of office management"],
  },
  {
    ...BRIGHTPATH,
    id: "5a1c0e9b7d2f0107",
    title: "Product Designer",
    location: "Remote",
    workplace: "Remote",
    salary: "₹15,00,000 - ₹22,00,000 a year",
    jobType: "Contract",
    apply: "form",
    questionPages: [
      [
        { name: "q_a94e17", label: "Upload your cover letter", kind: "file", required: true },
        { name: "q_27fd50", label: "Link to your portfolio (optional)", kind: "text" },
      ],
    ],
    about: `${ABOUT} You will design the booking app.`,
    responsibilities: ["Design booking and reminder screens", "Test ideas with clinic staff"],
    requirements: ["3+ years of product design", "A portfolio of shipped work"],
  },
  {
    ...BRIGHTPATH,
    id: "5a1c0e9b7d2f0108",
    title: "Data Analyst",
    location: "Hyderabad, Telangana",
    workplace: "Hybrid",
    salary: "₹8,00,000 - ₹12,00,000 a year",
    jobType: "Full-time",
    apply: "form",
    state: "verify",
    about: `${ABOUT} You will report on how clinics use it.`,
    responsibilities: ["Build weekly reports", "Answer questions from the product team"],
    requirements: ["2+ years with SQL", "Clear writing"],
  },
  {
    id: "7e4b1d8c3a600201",
    title: "QA Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    location: "Chennai, Tamil Nadu",
    workplace: "Hybrid",
    salary: "₹9,00,000 - ₹14,00,000 a year",
    jobType: "Full-time",
    apply: "form",
    descriptionDelay: 3000,
    about:
      "Harborline Systems tracks containers across twelve ports. You will test every page we have, including the one that says “Your application has been submitted!”.",
    responsibilities: ["Write browser tests", "Test releases on slow connections"],
    requirements: ["2+ years of software testing", "Experience with Playwright or Cypress"],
  },
];

export const findIndeedJob = (id: string | null) => INDEED_JOBS.find((job) => job.id === id);

export const jobPath = (job: IndeedJob) => `/indeed/viewjob?jk=${job.id}`;
export const startPath = (job: IndeedJob) => `/indeed/smartapply/start?jk=${job.id}`;
