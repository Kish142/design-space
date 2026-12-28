import type { SiteJob } from "../shared/site-job";

export interface CardQuestion {
  /** The field's name inside its card, as in cards[id][field0]. */
  field: string;
  label: string;
  /** "yes-no" uses two checkboxes instead of radio buttons, as the real form does. */
  kind: "text" | "textarea" | "dropdown" | "radio" | "yes-no" | "file";
  options?: string[];
  required?: boolean;
}

export interface Posting extends SiteJob {
  /** The company's part of the address. */
  site: string;
  team: string;
  commitment: string;
  resumeRequired: boolean;
  /** Links the form asks for, by the name shown beside them. */
  links: string[];
  requiredLink?: string;
  card?: { id: string; title: string; questions: CardQuestion[] };
  equalOpportunity?: boolean;
  /** Sends the candidate to the company's home page instead of the thank-you page. */
  endsOnCompanySite?: boolean;
}

export const POSTINGS: Posting[] = [
  {
    id: "61a0c1e2-0001-4c1e-9a01-7d5e00000101",
    site: "brightpathlabs",
    title: "React Developer",
    company: "Brightpath Labs",
    color: "#0f766e",
    team: "Engineering",
    commitment: "Full-time",
    location: "Bengaluru",
    workplace: "Hybrid",
    resumeRequired: true,
    links: ["LinkedIn", "GitHub", "Portfolio"],
    card: {
      id: "7c1e0f52-3a77-4d0c-9d3e-000000000001",
      title: "About your experience",
      questions: [
        {
          field: "field0",
          label: "How many years have you worked with React?",
          kind: "radio",
          options: ["Less than 1", "1 to 3", "4 to 6", "More than 6"],
          required: true,
        },
        {
          field: "field1",
          label: "Are you authorized to work in India?",
          kind: "yes-no",
          options: ["Yes", "No"],
          required: true,
        },
        {
          field: "field2",
          label: "What is your notice period?",
          kind: "dropdown",
          options: ["Immediate", "30 days", "60 days", "90 days"],
          required: true,
        },
        { field: "field3", label: "Describe a project you are proud of", kind: "textarea" },
      ],
    },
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
    id: "61a0c1e2-0002-4c1e-9a01-7d5e00000102",
    site: "brightpathlabs",
    title: "Product Designer",
    company: "Brightpath Labs",
    color: "#0f766e",
    team: "Design",
    commitment: "Full-time",
    location: "Remote, India",
    workplace: "Remote",
    resumeRequired: true,
    links: ["LinkedIn", "Portfolio"],
    requiredLink: "Portfolio",
    equalOpportunity: true,
    card: {
      id: "7c1e0f52-3a77-4d0c-9d3e-000000000002",
      title: "Cover letter",
      questions: [
        { field: "field0", label: "Upload your cover letter", kind: "file", required: true },
      ],
    },
    about:
      "Brightpath Labs builds scheduling software for clinics. You will design the booking app.",
    responsibilities: ["Design booking and reminder screens", "Test ideas with clinic staff"],
    requirements: ["3+ years of product design", "A portfolio of shipped work"],
  },
  {
    id: "61a0c1e2-0003-4c1e-9a01-7d5e00000103",
    site: "brightpathlabs",
    title: "Support Engineer",
    company: "Brightpath Labs",
    color: "#0f766e",
    team: "Support",
    commitment: "Contract",
    location: "Pune",
    workplace: "On-site",
    resumeRequired: false,
    links: ["LinkedIn"],
    about:
      "Brightpath Labs builds scheduling software for clinics. You will help clinics set it up.",
    responsibilities: ["Answer technical questions from clinics", "Report bugs with clear steps"],
    requirements: ["1+ year in technical support", "Basic SQL"],
  },
  {
    id: "61a0c1e2-0004-4c1e-9a01-7d5e00000104",
    site: "brightpathlabs",
    title: "Growth Engineer",
    company: "Brightpath Labs",
    color: "#0f766e",
    team: "Marketing",
    commitment: "Full-time",
    location: "Bengaluru",
    workplace: "Hybrid",
    resumeRequired: false,
    endsOnCompanySite: true,
    links: ["LinkedIn"],
    about:
      "Brightpath Labs builds scheduling software for clinics. You will own the public website.",
    responsibilities: ["Run website experiments", "Keep the public site fast"],
    requirements: ["2+ years of web development", "Experience with analytics tools"],
  },
  {
    id: "61a0c1e2-0005-4c1e-9a01-7d5e00000201",
    site: "harborlinesystems",
    title: "QA Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    team: "Engineering",
    commitment: "Full-time",
    location: "Chennai",
    workplace: "Hybrid",
    resumeRequired: true,
    links: ["LinkedIn"],
    about:
      "Harborline Systems tracks containers across twelve ports. You will test every form we have, including the one that says “Application submitted!”.",
    responsibilities: ["Write browser tests", "Test releases on slow connections"],
    requirements: ["2+ years of software testing", "Experience with Playwright or Cypress"],
  },
];

export const findPosting = (site: string | undefined, id: string | undefined) =>
  POSTINGS.find((posting) => posting.site === site && posting.id === id);

export const postingPath = (posting: Posting) => `/lever/${posting.site}/${posting.id}`;
