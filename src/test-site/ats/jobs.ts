import type { SiteJob } from "../shared/site-job";
import type { FieldSpec } from "./fields";

export interface AtsJob extends SiteJob {
  experience: string;
  /** Asked besides the personal details. */
  questions: FieldSpec[];
  /** The form also has a field for a cover letter, which has to be filled. */
  coverLetter?: boolean;
  state?: "applied" | "closed";
}

const BASE = { company: "Brightpath Labs", color: "#0f766e", questions: [] };
const ABOUT = "Brightpath Labs builds scheduling software for clinics.";

const QUESTIONS: FieldSpec[] = [
  {
    id: "authorized",
    label: "Are you authorized to work in India?",
    kind: "radio",
    options: ["Yes", "No"],
    required: true,
  },
  {
    id: "notice",
    label: "What is your notice period?",
    kind: "select",
    options: ["Immediate", "30 days", "60 days", "90 days"],
    required: true,
  },
  { id: "why", label: "Why do you want to work here?", kind: "long" },
];

/**
 * The jobs that each of the larger application systems lists, in the same order.
 * The site gives them its own IDs, and one description quotes its confirmation message.
 */
export function sampleJobs(firstId: number, confirmation: string): AtsJob[] {
  const jobs: Omit<AtsJob, "id">[] = [
    {
      ...BASE,
      title: "React Developer",
      location: "Bengaluru",
      workplace: "Hybrid",
      experience: "3+ years",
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
      ...BASE,
      title: "Senior React Developer",
      location: "Bengaluru",
      workplace: "Hybrid",
      experience: "6+ years",
      about: `${ABOUT} You will lead the web team.`,
      responsibilities: ["Lead the design of our web apps", "Mentor three developers"],
      requirements: ["6+ years with React", "Experience leading a team"],
    },
    {
      ...BASE,
      title: "Backend Developer",
      location: "Pune",
      workplace: "On-site",
      experience: "4+ years",
      questions: QUESTIONS,
      about: `${ABOUT} You will own the booking API.`,
      responsibilities: ["Design and run the booking API", "Keep response times low"],
      requirements: ["4+ years with Node.js", "Experience with PostgreSQL"],
    },
    {
      ...BASE,
      title: "Data Engineer",
      location: "Chennai",
      workplace: "Remote",
      experience: "3+ years",
      coverLetter: true,
      about: `${ABOUT} You will own the pipelines behind our reports.`,
      responsibilities: ["Build data pipelines in Python", "Keep clinic reports accurate"],
      requirements: ["3+ years with Python and SQL", "Experience with Airflow"],
    },
    {
      ...BASE,
      title: "Platform Engineer",
      location: "Bengaluru",
      workplace: "Hybrid",
      experience: "4+ years",
      state: "applied",
      about: `${ABOUT} You will run our cloud setup.`,
      responsibilities: ["Run our AWS accounts", "Automate releases"],
      requirements: ["4+ years with AWS", "Experience with Terraform"],
    },
    {
      ...BASE,
      title: "Office Manager",
      location: "Pune",
      workplace: "On-site",
      experience: "2+ years",
      state: "closed",
      about: `${ABOUT} You will run the Pune office.`,
      responsibilities: ["Plan office supplies and visits"],
      requirements: ["2+ years of office management"],
    },
    {
      ...BASE,
      title: "QA Engineer",
      location: "Chennai",
      workplace: "Hybrid",
      experience: "2+ years",
      descriptionDelay: 3000,
      about: `${ABOUT} You will test every message we show, including “${confirmation}”.`,
      responsibilities: ["Write browser tests", "Test releases on slow connections"],
      requirements: ["2+ years of software testing", "Experience with Playwright or Cypress"],
    },
  ];
  return jobs.map((job, index) => ({ ...job, id: String(firstId + index) }));
}

export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
