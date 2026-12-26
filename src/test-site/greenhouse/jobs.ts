import type { SiteJob } from "../shared/site-job";

export interface FormQuestion {
  id: string;
  label: string;
  kind: "text" | "textarea" | "select" | "multi" | "consent";
  options?: string[];
  required?: boolean;
}

export interface GreenhouseJob extends SiteJob {
  /** The company's part of the address. */
  board: string;
  department: string;
  resume: "required" | "optional";
  coverLetter: "required" | "optional" | "hidden";
  questions: FormQuestion[];
  /** Adds the voluntary questions about gender, veteran status and disability. */
  selfIdentification?: boolean;
  /** Listed on the company's own site, which shows the form in an iframe. */
  embedded?: boolean;
}

const YES_NO = ["Yes", "No"];

export const GREENHOUSE_JOBS: GreenhouseJob[] = [
  {
    id: "5100000101",
    board: "brightpathlabs",
    title: "React Developer",
    company: "Brightpath Labs",
    color: "#0f766e",
    department: "Engineering",
    location: "Bengaluru, India",
    workplace: "Hybrid",
    resume: "required",
    coverLetter: "optional",
    questions: [
      { id: "question_71001", label: "LinkedIn Profile", kind: "text" },
      {
        id: "question_71002",
        label: "Are you legally authorized to work in India?",
        kind: "select",
        options: YES_NO,
        required: true,
      },
      {
        id: "question_71003",
        label: "Which of these have you used at work?",
        kind: "multi",
        options: ["React", "TypeScript", "Next.js", "GraphQL"],
        required: true,
      },
      { id: "question_71004", label: "Why do you want to join us?", kind: "textarea" },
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
    id: "5100000102",
    board: "brightpathlabs",
    title: "Backend Engineer",
    company: "Brightpath Labs",
    color: "#0f766e",
    department: "Engineering",
    location: "Remote, India",
    workplace: "Remote",
    resume: "required",
    coverLetter: "required",
    selfIdentification: true,
    questions: [
      {
        id: "question_72001",
        label: "I agree that Brightpath Labs may store my details for this application",
        kind: "consent",
        required: true,
      },
    ],
    about:
      "Brightpath Labs builds scheduling software for clinics. This team owns the booking API.",
    responsibilities: [
      "Build APIs in Node.js and PostgreSQL",
      "Keep booking data correct and private",
    ],
    requirements: ["4+ years of backend experience", "Strong SQL skills"],
  },
  {
    id: "5100000103",
    board: "brightpathlabs",
    title: "General Application",
    company: "Brightpath Labs",
    color: "#0f766e",
    department: "Other",
    location: "India",
    workplace: "Hybrid",
    resume: "optional",
    coverLetter: "hidden",
    questions: [],
    about:
      "Don’t see a job that fits? Send us your details and we will contact you when one opens.",
    responsibilities: [],
    requirements: [],
  },
  {
    id: "5200000201",
    board: "harborlinesystems",
    title: "Platform Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    department: "Infrastructure",
    location: "Chennai, India",
    workplace: "Hybrid",
    resume: "required",
    coverLetter: "optional",
    questions: [
      {
        id: "question_81001",
        label: "What is your notice period?",
        kind: "select",
        options: ["Immediate", "30 days", "60 days", "90 days"],
        required: true,
      },
    ],
    about:
      "Harborline Systems tracks containers across twelve ports. The platform team keeps those services running.",
    responsibilities: ["Run Kubernetes clusters in three regions", "Build tools for product teams"],
    requirements: ["4+ years in platform or DevOps work", "Experience with AWS and Terraform"],
  },
  {
    id: "5200000202",
    board: "harborlinesystems",
    title: "Data Analyst",
    company: "Harborline Systems",
    color: "#1d4ed8",
    department: "Data",
    location: "Mumbai, India",
    workplace: "On-site",
    resume: "required",
    coverLetter: "optional",
    embedded: true,
    questions: [],
    about:
      "Harborline Systems tracks containers across twelve ports. You will report on every step, including the “Thank you for applying” email sent to candidates.",
    responsibilities: ["Build port delay reports", "Explain the numbers to operations teams"],
    requirements: ["2+ years with SQL", "Experience with a reporting tool"],
  },
];

export const findGreenhouseJob = (id: string | null | undefined) =>
  GREENHOUSE_JOBS.find((job) => job.id === id);

export const jobPath = (job: GreenhouseJob) =>
  job.embedded
    ? `/company/${job.board}/openings?gh_jid=${job.id}`
    : `/greenhouse/${job.board}/jobs/${job.id}`;

export const LOCATIONS = [
  "Bengaluru, Karnataka, India",
  "Chennai, Tamil Nadu, India",
  "Hyderabad, Telangana, India",
  "Mumbai, Maharashtra, India",
  "Pune, Maharashtra, India",
];

const DECLINE = "I don't wish to answer";

export const SELF_IDENTIFICATION: FormQuestion[] = [
  { id: "gender", label: "Gender", kind: "select", options: ["Female", "Male", DECLINE] },
  {
    id: "veteran_status",
    label: "Veteran Status",
    kind: "select",
    options: ["I am not a protected veteran", "I identify as a protected veteran", DECLINE],
  },
  {
    id: "disability_status",
    label: "Disability Status",
    kind: "select",
    options: ["Yes, I have a disability", "No, I do not have a disability", DECLINE],
  },
];
