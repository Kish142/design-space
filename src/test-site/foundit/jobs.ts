import type { SiteJob } from "../shared/site-job";

export interface Question {
  id: string;
  label: string;
  kind: "number" | "text" | "radio" | "select";
  options?: string[];
}

export interface FounditJob extends SiteJob {
  experience: string;
  salary: string;
  posted: string;
  applicants: string;
  skills: string[];
  /** "quick" sends the profile, "external" opens the company site in a new tab. */
  apply: "quick" | "external";
  state?: "applied" | "expired";
  /** The pages of the pop-up after Quick Apply. "resume" shows the resume that will be sent. */
  steps?: (Question[] | "resume")[];
}

const BRIGHTPATH = { company: "Brightpath Labs", color: "#0f766e" };
const ABOUT = "Brightpath Labs builds scheduling software for clinics.";

export const FOUNDIT_JOBS: FounditJob[] = [
  {
    ...BRIGHTPATH,
    id: "45610101",
    title: "React Developer",
    location: "Bengaluru / Bangalore",
    workplace: "Hybrid",
    experience: "3-6 Years",
    salary: "INR 18 - 26 LPA",
    posted: "Posted a day ago",
    applicants: "Over 50 applicants",
    skills: ["React.js", "TypeScript", "REST API", "Jest"],
    apply: "quick",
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
    id: "45610102",
    title: "Backend Developer",
    location: "Pune",
    workplace: "On-site",
    experience: "4-8 Years",
    salary: "INR 20 - 30 LPA",
    posted: "Posted 3 days ago",
    applicants: "Over 10 applicants",
    skills: ["Node.js", "PostgreSQL", "Docker"],
    apply: "quick",
    steps: [
      [
        { id: "ques-0", label: "How many years have you worked with Node.js?", kind: "number" },
        {
          id: "ques-1",
          label: "Are you ready to work from the Pune office?",
          kind: "radio",
          options: ["Yes", "No"],
        },
      ],
      [
        {
          id: "ques-2",
          label: "What is your notice period?",
          kind: "select",
          options: ["Immediate", "30 days", "60 days", "90 days"],
        },
        { id: "ques-3", label: "What salary do you expect?", kind: "text" },
      ],
    ],
    about: `${ABOUT} You will own the booking API.`,
    responsibilities: ["Design and run the booking API", "Keep response times low"],
    requirements: ["4+ years with Node.js", "Experience with PostgreSQL"],
  },
  {
    ...BRIGHTPATH,
    id: "45610103",
    title: "Product Designer",
    location: "Remote",
    workplace: "Remote",
    experience: "3-5 Years",
    salary: "INR 15 - 22 LPA",
    posted: "Posted 5 days ago",
    applicants: "Over 10 applicants",
    skills: ["Figma", "Prototyping", "User research"],
    apply: "quick",
    steps: ["resume"],
    about: `${ABOUT} You will design the booking app.`,
    responsibilities: ["Design booking and reminder screens", "Test ideas with clinic staff"],
    requirements: ["3+ years of product design", "A portfolio of shipped work"],
  },
  {
    ...BRIGHTPATH,
    id: "45610104",
    title: "Data Engineer",
    location: "Hyderabad / Secunderabad, Telangana",
    workplace: "Hybrid",
    experience: "3-7 Years",
    salary: "Salary not disclosed",
    posted: "Posted 6 days ago",
    applicants: "Over 100 applicants",
    skills: ["Python", "SQL", "Airflow"],
    apply: "external",
    about: `${ABOUT} You will own the pipelines behind our reports.`,
    responsibilities: ["Build data pipelines in Python", "Keep clinic reports accurate"],
    requirements: ["3+ years with Python and SQL", "Experience with Airflow"],
  },
  {
    ...BRIGHTPATH,
    id: "45610105",
    title: "Support Engineer",
    location: "Pune",
    workplace: "On-site",
    experience: "1-3 Years",
    salary: "INR 6 - 9 LPA",
    posted: "Posted 9 days ago",
    applicants: "Over 50 applicants",
    skills: ["SQL", "Customer support"],
    apply: "quick",
    state: "applied",
    about: `${ABOUT} You will help clinics set it up.`,
    responsibilities: ["Answer technical questions from clinics", "Report bugs with clear steps"],
    requirements: ["1+ year in technical support", "Basic SQL"],
  },
  {
    ...BRIGHTPATH,
    id: "45610106",
    title: "Office Manager",
    location: "Pune",
    workplace: "On-site",
    experience: "2-5 Years",
    salary: "INR 5 - 7 LPA",
    posted: "Posted 2 months ago",
    applicants: "Over 100 applicants",
    skills: ["Office administration"],
    apply: "quick",
    state: "expired",
    about: `${ABOUT} You will run the Pune office.`,
    responsibilities: ["Plan office supplies and visits"],
    requirements: ["2+ years of office management"],
  },
  {
    id: "45620201",
    title: "Frontend Developer",
    company: "Confidential",
    color: "#6b7280",
    location: "Mumbai",
    workplace: "On-site",
    experience: "2-5 Years",
    salary: "INR 10 - 16 LPA",
    posted: "Posted 4 hours ago",
    applicants: "Be the first to apply",
    skills: ["React.js", "CSS", "JavaScript"],
    apply: "quick",
    about: "A consultant is hiring for a finance company that isn’t named in this post.",
    responsibilities: ["Build account screens in React"],
    requirements: ["2+ years with React and CSS"],
  },
  {
    id: "45630301",
    title: "QA Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    location: "Chennai",
    workplace: "Hybrid",
    experience: "2-4 Years",
    salary: "INR 9 - 14 LPA",
    posted: "Posted 2 days ago",
    applicants: "Over 10 applicants",
    skills: ["Playwright", "Cypress", "Testing"],
    apply: "quick",
    descriptionDelay: 3000,
    about:
      "Harborline Systems tracks containers across twelve ports. You will test every message we show, including “Application Sent” and “You have successfully applied”.",
    responsibilities: ["Write browser tests", "Test releases on slow connections"],
    requirements: ["2+ years of software testing", "Experience with Playwright or Cypress"],
  },
];

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const jobPath = (job: FounditJob) =>
  `/foundit/job/${slug(`${job.title} ${job.company} ${job.location}`)}-${job.id}`;

/** The job's ID is the number at the end of the address. */
export const findFounditJob = (name = "") =>
  FOUNDIT_JOBS.find((job) => job.id === name.split("-").at(-1));
