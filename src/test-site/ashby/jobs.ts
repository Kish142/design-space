import type { SiteJob } from "../shared/site-job";

export interface Question {
  /** The field's id and name. Only the standard fields have readable ones. */
  path: string;
  label: string;
  kind: "text" | "email" | "tel" | "url" | "textarea" | "yes-no" | "radio" | "location" | "file";
  options?: string[];
  required?: boolean;
}

export interface AshbyJob extends SiteJob {
  /** The company's part of the address. */
  org: string;
  department: string;
  employmentType: string;
  questions: Question[];
  /** Adds the optional equal opportunity survey below the form. */
  survey?: boolean;
  /** The company's own words after applying. */
  thanks?: string;
  /** Why the company accepts no application from this person. */
  blocked?: string;
  /** Listed on the company's own site, with the job and its form in an iframe. */
  embedded?: boolean;
}

export const RESUME = "_systemfield_resume";

const NAME: Question = {
  path: "_systemfield_name",
  label: "Name",
  kind: "text",
  required: true,
};
const EMAIL: Question = {
  path: "_systemfield_email",
  label: "Email",
  kind: "email",
  required: true,
};
const resumeField = (required: boolean): Question => ({
  path: RESUME,
  label: "Resume",
  kind: "file",
  required,
});
const PHONE: Question = {
  path: "3f0c2a51-7b1e-4a0b-9a65-0000000000a1",
  label: "Phone Number",
  kind: "tel",
};

const BRIGHTPATH = { org: "brightpathlabs", company: "Brightpath Labs", color: "#0f766e" };

export const ASHBY_JOBS: AshbyJob[] = [
  {
    ...BRIGHTPATH,
    id: "b7a1d0c4-1001-4f5e-8c21-5e0000000101",
    title: "React Developer",
    department: "Engineering",
    employmentType: "Full time",
    location: "Bengaluru",
    workplace: "Hybrid",
    questions: [
      NAME,
      EMAIL,
      resumeField(true),
      PHONE,
      {
        path: "_systemfield_location",
        label: "Where are you based?",
        kind: "location",
        required: true,
      },
      {
        path: "91d2e7b0-52c4-4d1a-8a1f-0000000000b1",
        label: "Are you authorized to work in India?",
        kind: "yes-no",
        required: true,
      },
      {
        path: "91d2e7b0-52c4-4d1a-8a1f-0000000000b2",
        label: "How many years have you worked with React?",
        kind: "radio",
        options: ["Less than 1", "1 to 3", "4 to 6", "More than 6"],
        required: true,
      },
      {
        path: "91d2e7b0-52c4-4d1a-8a1f-0000000000b3",
        label: "What did you build last?",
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
    id: "b7a1d0c4-1002-4f5e-8c21-5e0000000102",
    title: "Product Designer",
    department: "Design",
    employmentType: "Full time",
    location: "Remote, India",
    workplace: "Remote",
    survey: true,
    questions: [
      NAME,
      EMAIL,
      resumeField(true),
      {
        path: "91d2e7b0-52c4-4d1a-8a1f-0000000000c1",
        label: "Cover Letter",
        kind: "file",
        required: true,
      },
      { path: "91d2e7b0-52c4-4d1a-8a1f-0000000000c2", label: "Portfolio", kind: "url" },
    ],
    about:
      "Brightpath Labs builds scheduling software for clinics. You will design the booking app.",
    responsibilities: ["Design booking and reminder screens", "Test ideas with clinic staff"],
    requirements: ["3+ years of product design", "A portfolio of shipped work"],
  },
  {
    ...BRIGHTPATH,
    id: "b7a1d0c4-1003-4f5e-8c21-5e0000000103",
    title: "Support Engineer",
    department: "Support",
    employmentType: "Contract",
    location: "Pune",
    workplace: "On-site",
    questions: [NAME, EMAIL, resumeField(false), PHONE],
    about:
      "Brightpath Labs builds scheduling software for clinics. You will help clinics set it up.",
    responsibilities: ["Answer technical questions from clinics", "Report bugs with clear steps"],
    requirements: ["1+ year in technical support", "Basic SQL"],
  },
  {
    ...BRIGHTPATH,
    id: "b7a1d0c4-1004-4f5e-8c21-5e0000000104",
    title: "Growth Engineer",
    department: "Marketing",
    employmentType: "Full time",
    location: "Bengaluru",
    workplace: "Hybrid",
    questions: [NAME, EMAIL, resumeField(false)],
    thanks: "Your note is with our team now. A person reads every one, and we reply within a week.",
    about:
      "Brightpath Labs builds scheduling software for clinics. You will own the public website.",
    responsibilities: ["Run website experiments", "Keep the public site fast"],
    requirements: ["2+ years of web development", "Experience with analytics tools"],
  },
  {
    ...BRIGHTPATH,
    id: "b7a1d0c4-1005-4f5e-8c21-5e0000000105",
    title: "Data Analyst",
    department: "Operations",
    employmentType: "Full time",
    location: "Hyderabad",
    workplace: "Hybrid",
    questions: [NAME, EMAIL, resumeField(false)],
    blocked:
      "You have reached the maximum number of applications to Brightpath Labs. You can apply again in 90 days.",
    about:
      "Brightpath Labs builds scheduling software for clinics. You will report on how clinics use it.",
    responsibilities: ["Build weekly reports", "Answer questions from the product team"],
    requirements: ["2+ years with SQL", "Clear writing"],
  },
  {
    ...BRIGHTPATH,
    id: "b7a1d0c4-1006-4f5e-8c21-5e0000000106",
    title: "Mobile Developer",
    department: "Engineering",
    employmentType: "Full time",
    location: "Bengaluru",
    workplace: "Hybrid",
    embedded: true,
    questions: [NAME, EMAIL, resumeField(true), PHONE],
    about:
      "Brightpath Labs builds scheduling software for clinics. You will build the app patients use.",
    responsibilities: ["Build booking screens in React Native", "Ship to both app stores"],
    requirements: ["2+ years with React Native", "A published app"],
  },
  {
    id: "b7a1d0c4-2001-4f5e-8c21-5e0000000201",
    org: "harborlinesystems",
    title: "QA Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    department: "Engineering",
    employmentType: "Full time",
    location: "Chennai",
    workplace: "Hybrid",
    questions: [NAME, EMAIL, resumeField(true)],
    about:
      "Harborline Systems tracks containers across twelve ports. You will test every form we have, including the one that says “Your application was successfully submitted”.",
    responsibilities: ["Write browser tests", "Test releases on slow connections"],
    requirements: ["2+ years of software testing", "Experience with Playwright or Cypress"],
  },
];

export const findAshbyJob = (org: string | undefined, id: string | null | undefined) =>
  ASHBY_JOBS.find((job) => job.org === org && job.id === id);

/** The job's address on the hosted board. The iframe uses it too. */
export const hostedPath = (job: AshbyJob) => `/ashby/${job.org}/${job.id}`;

export const jobPath = (job: AshbyJob) =>
  job.embedded ? `/company/${job.org}/careers?ashby_jid=${job.id}` : hostedPath(job);
