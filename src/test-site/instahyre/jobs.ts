import type { SiteJob } from "../shared/site-job";

export interface Question {
  id: string;
  label: string;
  kind: "text" | "radio";
  options?: string[];
}

export interface InstahyreJob extends SiteJob {
  experience: string;
  founded: string;
  employees: string;
  skills: string[];
  state?: "applied" | "closed";
  /** Asked after Apply. Nothing is sent until they are answered. */
  questions?: Question[];
  /** What the recruiter did with the application, as the Activity page names it. */
  activity?: "Viewed" | "Contacted" | "Not Shortlisted";
}

const BRIGHTPATH = {
  company: "Brightpath Labs",
  color: "#0f766e",
  founded: "Founded in 2017",
  employees: "50-200 employees",
};
const ABOUT = "Brightpath Labs builds scheduling software for clinics.";

export const INSTAHYRE_JOBS: InstahyreJob[] = [
  {
    ...BRIGHTPATH,
    id: "509101",
    title: "React Developer",
    location: "Bangalore",
    workplace: "Hybrid",
    experience: "3-6 Years",
    skills: ["React.js", "TypeScript", "REST API"],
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
    id: "509102",
    title: "Senior React Developer",
    location: "Bangalore",
    workplace: "Hybrid",
    experience: "6-9 Years",
    skills: ["React.js", "Architecture", "Mentoring"],
    about: `${ABOUT} You will lead the web team.`,
    responsibilities: ["Lead the design of our web apps", "Mentor three developers"],
    requirements: ["6+ years with React", "Experience leading a team"],
  },
  {
    ...BRIGHTPATH,
    id: "509103",
    title: "Backend Developer",
    location: "Pune",
    workplace: "On-site",
    experience: "4-8 Years",
    skills: ["Node.js", "PostgreSQL", "Docker"],
    questions: [
      {
        id: "question-0",
        label: "Can you join within 30 days?",
        kind: "radio",
        options: ["Yes", "No"],
      },
      { id: "question-1", label: "Why do you want to work here?", kind: "text" },
    ],
    about: `${ABOUT} You will own the booking API.`,
    responsibilities: ["Design and run the booking API", "Keep response times low"],
    requirements: ["4+ years with Node.js", "Experience with PostgreSQL"],
  },
  {
    ...BRIGHTPATH,
    id: "509104",
    title: "Data Engineer",
    location: "Bangalore, Chennai, Work From Home",
    workplace: "Remote",
    experience: "3-7 Years",
    skills: ["Python", "SQL", "Airflow"],
    about: `${ABOUT} You will own the pipelines behind our reports.`,
    responsibilities: ["Build data pipelines in Python", "Keep clinic reports accurate"],
    requirements: ["3+ years with Python and SQL", "Experience with Airflow"],
  },
  {
    ...BRIGHTPATH,
    id: "509105",
    title: "Platform Engineer",
    location: "Bangalore",
    workplace: "Hybrid",
    experience: "4-7 Years",
    skills: ["AWS", "Terraform"],
    state: "applied",
    activity: "Not Shortlisted",
    about: `${ABOUT} You will run our cloud setup.`,
    responsibilities: ["Run our AWS accounts", "Automate releases"],
    requirements: ["4+ years with AWS", "Experience with Terraform"],
  },
  {
    ...BRIGHTPATH,
    id: "509106",
    title: "Office Manager",
    location: "Pune",
    workplace: "On-site",
    experience: "2-5 Years",
    skills: ["Office administration"],
    state: "closed",
    about: `${ABOUT} You will run the Pune office.`,
    responsibilities: ["Plan office supplies and visits"],
    requirements: ["2+ years of office management"],
  },
  {
    id: "511201",
    title: "QA Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    founded: "Founded in 2009",
    employees: "200-500 employees",
    location: "Chennai",
    workplace: "Hybrid",
    experience: "2-4 Years",
    skills: ["Playwright", "Cypress"],
    descriptionDelay: 3000,
    about:
      "Harborline Systems tracks containers across twelve ports. You will test every message we show, including “Application sent!” and “Application successful”.",
    responsibilities: ["Write browser tests", "Test releases on slow connections"],
    requirements: ["2+ years of software testing", "Experience with Playwright or Cypress"],
  },
];

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const jobPath = (job: InstahyreJob) =>
  `/instahyre/job-${job.id}-${slug(`${job.title} at ${job.company} ${job.location}`)}`;

/** The job's ID is the number after "job-". */
export const findInstahyreJob = (name = "") =>
  INSTAHYRE_JOBS.find((job) => job.id === /^job-(\d+)/.exec(name)?.[1]);

export const LIST_PATH = "/instahyre/candidate/opportunities?matching=true";
export const loginPath = (next: string) => `/instahyre/login?next=${encodeURIComponent(next)}`;
