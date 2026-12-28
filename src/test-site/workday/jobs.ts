import type { SiteJob } from "../shared/site-job";
import type { Question } from "./questions";

export interface WorkdayJob extends SiteJob {
  /** The company's part of the address. */
  tenant: string;
  timeType: "Full time" | "Part time";
  postedOn: string;
  state?: "applied" | "draft";
  resumeRequired: boolean;
  questions?: Question[];
  /** Adds the page with personal questions and the consent box. */
  disclosures?: boolean;
}

const BRIGHTPATH = { tenant: "brightpathlabs", company: "Brightpath Labs", color: "#0f766e" };

export const WORKDAY_JOBS: WorkdayJob[] = [
  {
    ...BRIGHTPATH,
    id: "R-10101",
    title: "React Developer",
    location: "Bengaluru",
    workplace: "Hybrid",
    timeType: "Full time",
    postedOn: "Posted Today",
    resumeRequired: true,
    disclosures: true,
    questions: [
      {
        id: "primaryQuestionnaire--authorized",
        hook: "authorized",
        label: "Are you legally authorized to work in India?",
        kind: "dropdown",
        options: ["Yes", "No"],
        required: true,
      },
      {
        id: "primaryQuestionnaire--notice",
        hook: "notice",
        label: "What is your notice period?",
        kind: "dropdown",
        options: ["Immediate", "30 days", "60 days", "90 days"],
        required: true,
      },
      {
        id: "primaryQuestionnaire--project",
        hook: "project",
        label: "Describe a React project you are proud of",
        kind: "textarea",
      },
    ],
    about:
      "Brightpath Labs builds scheduling software for clinics. You will join the web team that owns the booking experience used by patients and front-desk staff.",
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
    id: "R-10102",
    title: "Support Engineer",
    location: "Pune",
    workplace: "On-site",
    timeType: "Full time",
    postedOn: "Posted Yesterday",
    resumeRequired: false,
    about:
      "Brightpath Labs builds scheduling software for clinics. You will help clinics set it up.",
    responsibilities: ["Answer technical questions from clinics", "Report bugs with clear steps"],
    requirements: ["1+ year in technical support", "Basic SQL"],
  },
  {
    ...BRIGHTPATH,
    id: "R-10103",
    title: "Data Engineer",
    location: "Hyderabad",
    workplace: "Remote",
    timeType: "Full time",
    postedOn: "Posted 5 Days Ago",
    descriptionDelay: 3000,
    resumeRequired: true,
    about:
      "Brightpath Labs builds scheduling software for clinics. You will own the pipelines behind our reports.",
    responsibilities: ["Build data pipelines in Python", "Keep clinic reports accurate"],
    requirements: ["3+ years with Python and SQL", "Experience with Airflow"],
  },
  {
    ...BRIGHTPATH,
    id: "R-10104",
    title: "Backend Developer",
    location: "Bengaluru",
    workplace: "Hybrid",
    timeType: "Full time",
    postedOn: "Posted 12 Days Ago",
    state: "applied",
    resumeRequired: true,
    about: "Brightpath Labs builds scheduling software for clinics. You will own the booking API.",
    responsibilities: ["Design and run the booking API", "Keep response times low"],
    requirements: ["4+ years with Node.js", "Experience with PostgreSQL"],
  },
  {
    ...BRIGHTPATH,
    id: "R-10105",
    title: "Product Designer",
    location: "Remote, India",
    workplace: "Remote",
    timeType: "Part time",
    postedOn: "Posted 30+ Days Ago",
    state: "draft",
    resumeRequired: true,
    about:
      "Brightpath Labs builds scheduling software for clinics. You will design the booking app.",
    responsibilities: ["Design booking and reminder screens", "Test ideas with clinic staff"],
    requirements: ["3+ years of product design", "A portfolio of shipped work"],
  },
  {
    id: "JR20201",
    tenant: "harborlinesystems",
    title: "QA Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    location: "Chennai",
    workplace: "Hybrid",
    timeType: "Full time",
    postedOn: "Posted 2 Days Ago",
    resumeRequired: true,
    about:
      "Harborline Systems tracks containers across twelve ports. You will test every page we have, including the one that says “Application Submitted”.",
    responsibilities: ["Write browser tests", "Test releases on slow connections"],
    requirements: ["2+ years of software testing", "Experience with Playwright or Cypress"],
  },
];

const slug = (text: string) => text.replace(/[^A-Za-z0-9]+/g, "-");

export const careersPath = (tenant: string) => `/workday/${tenant}/en-US/careers`;

export const jobPath = (job: WorkdayJob) =>
  `${careersPath(job.tenant)}/job/${slug(job.location)}/${slug(job.title)}_${job.id}`;

/** The job's ID is the part of the address after the last underscore. */
export const findWorkdayJob = (tenant: string | undefined, name: string | undefined) =>
  WORKDAY_JOBS.find((job) => job.tenant === tenant && job.id === name?.split("_").at(-1));
