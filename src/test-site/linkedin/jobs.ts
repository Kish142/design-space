import type { SiteJob } from "../shared/site-job";

export type FormSection = "contact" | "photo" | "resume" | "cover-letter" | "questions" | "review";

export interface TestJob extends SiteJob {
  salary?: string;
  posted: string;
  applicants: string;
  promoted?: boolean;
  /** "easy" opens the form here, "external" opens the company site in a new tab. */
  apply: "easy" | "external";
  state?: "applied" | "draft" | "closed" | "limit";
  /** Where Apply leads for an external job. Without it, a plain careers page opens. */
  applyPath?: string;
  /** The form's screens, each holding one or more sections. */
  screens: FormSection[][];
  /** Leaves required contact details empty, so Next shows errors. */
  emptyContact?: boolean;
}

const FULL_FORM: FormSection[][] = [["contact"], ["resume"], ["questions"], ["review"]];

export const JOBS: TestJob[] = [
  {
    id: "4100000101",
    title: "React Developer",
    company: "Brightpath Labs",
    color: "#0f766e",
    location: "Bengaluru, Karnataka, India",
    workplace: "Hybrid",
    salary: "₹18L/yr - ₹26L/yr",
    posted: "2 days ago",
    applicants: "64 applicants",
    promoted: true,
    apply: "easy",
    screens: FULL_FORM,
    about:
      "Brightpath Labs builds scheduling software for clinics. You will join the web team that owns the booking experience used by patients and front-desk staff.",
    responsibilities: [
      "Build and maintain booking screens in React and TypeScript",
      "Work with designers to turn prototypes into accessible components",
      "Improve loading speed on low-end mobile devices",
    ],
    requirements: [
      "3+ years of experience with React and TypeScript",
      "Good understanding of REST APIs, testing and accessibility",
      "Experience with Next.js is a plus",
    ],
  },
  {
    id: "4100000102",
    title: "React Developer",
    company: "Brightpath Labs",
    color: "#0f766e",
    location: "Pune, Maharashtra, India",
    workplace: "On-site",
    posted: "5 days ago",
    applicants: "31 applicants",
    apply: "easy",
    screens: FULL_FORM,
    about:
      "Brightpath Labs is opening a Pune office. This team builds the reporting dashboards that clinic owners use to follow appointments and revenue.",
    responsibilities: [
      "Build data-heavy dashboards in React",
      "Own chart performance and data loading",
      "Support the clinics that pilot new reports",
    ],
    requirements: [
      "2+ years of experience with React",
      "Experience with charting libraries and SQL",
      "Able to work from the Pune office five days a week",
    ],
  },
  {
    id: "4100000103",
    title: "Frontend Engineer",
    company: "Lumora",
    color: "#9333ea",
    location: "India",
    workplace: "Remote",
    salary: "₹22L/yr - ₹30L/yr",
    posted: "6 hours ago",
    applicants: "12 applicants",
    apply: "easy",
    screens: [["contact", "resume"]],
    about:
      "Lumora makes lighting design tools that run in the browser. The form for this job has one screen.",
    responsibilities: [
      "Build editor features with React and WebGL",
      "Write tests for shared components",
    ],
    requirements: ["4+ years of frontend experience", "Strong JavaScript and CSS skills"],
  },
  {
    id: "4100000104",
    title: "Full Stack Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    location: "Chennai, Tamil Nadu, India",
    workplace: "Hybrid",
    posted: "1 week ago",
    applicants: "Over 100 applicants",
    promoted: true,
    apply: "external",
    screens: [],
    about:
      "Harborline Systems tracks containers across twelve ports. Applications for this job are taken on the company site.",
    responsibilities: [
      "Build tracking features across Node.js and React",
      "Run and improve our PostgreSQL services",
    ],
    requirements: ["5+ years with Node.js and React", "Experience with PostgreSQL and AWS"],
  },
  {
    id: "4100000105",
    title: "UI Engineer",
    company: "Fernwood Studio",
    color: "#15803d",
    location: "Hyderabad, Telangana, India",
    workplace: "Hybrid",
    posted: "3 days ago",
    applicants: "48 applicants",
    apply: "easy",
    screens: [["contact"], ["photo"], ["resume", "cover-letter"], ["review"]],
    about:
      "Fernwood Studio designs learning apps for schools. This form asks for a photo, a resume and a cover letter.",
    responsibilities: [
      "Own the component library",
      "Pair with designers on motion and interaction",
    ],
    requirements: ["3+ years building user interfaces", "Portfolio of shipped work"],
  },
  {
    id: "4100000106",
    title: "Software Engineer, Applications",
    company: "Tallybird",
    color: "#c2410c",
    location: "Mumbai, Maharashtra, India",
    workplace: "On-site",
    posted: "4 days ago",
    applicants: "77 applicants",
    apply: "easy",
    screens: FULL_FORM,
    about:
      "Tallybird builds the tool that recruiters use to follow candidates. You will own the messages candidates see, such as “Application submitted”, “Your application was sent to the employer” and “Applied 2 days ago”.",
    responsibilities: [
      "Build the screen that shows “Application submitted” after a candidate applies",
      "Reduce the time between Submit and the confirmation email",
    ],
    requirements: ["3+ years with TypeScript", "Experience with email and notification systems"],
  },
  {
    id: "4100000107",
    title: "Senior JavaScript Developer",
    company: "Kestrel Freight",
    color: "#b45309",
    location: "Delhi, India",
    workplace: "Remote",
    posted: "2 weeks ago",
    applicants: "Over 100 applicants",
    apply: "easy",
    state: "applied",
    screens: FULL_FORM,
    about: "Kestrel Freight plans delivery routes for small transport companies.",
    responsibilities: ["Lead the route planner rebuild", "Mentor two junior developers"],
    requirements: ["6+ years with JavaScript", "Experience with maps or routing"],
  },
  {
    id: "4100000108",
    title: "Web Developer",
    company: "Oakline Retail",
    color: "#be123c",
    location: "Kochi, Kerala, India",
    workplace: "On-site",
    posted: "1 day ago",
    applicants: "19 applicants",
    apply: "easy",
    state: "draft",
    screens: FULL_FORM,
    about: "Oakline Retail sells furniture online and in twenty stores.",
    responsibilities: ["Build product and checkout pages", "Keep the store fast during sales"],
    requirements: ["2+ years with React or Vue", "Experience with online stores"],
  },
  {
    id: "4100000109",
    title: "Junior Frontend Developer",
    company: "Pinecrest Health",
    color: "#0369a1",
    location: "Coimbatore, Tamil Nadu, India",
    workplace: "Hybrid",
    posted: "1 month ago",
    applicants: "Over 100 applicants",
    apply: "easy",
    state: "closed",
    screens: FULL_FORM,
    about: "Pinecrest Health makes a medicine reminder app.",
    responsibilities: ["Build screens for the reminder app"],
    requirements: ["1+ year with HTML, CSS and JavaScript"],
  },
  {
    id: "4100000110",
    title: "Product Engineer",
    company: "Marlow Finance",
    color: "#4338ca",
    location: "Bengaluru, Karnataka, India",
    workplace: "Hybrid",
    salary: "₹30L/yr - ₹42L/yr",
    posted: "8 hours ago",
    applicants: "26 applicants",
    apply: "easy",
    state: "limit",
    screens: FULL_FORM,
    about:
      "Marlow Finance helps small shops manage invoices. This job shows the daily application limit.",
    responsibilities: ["Ship features across the invoicing product"],
    requirements: ["4+ years of product engineering experience"],
  },
  {
    id: "4100000111",
    title: "Frontend Developer (Contract)",
    company: "Quillstone Media",
    color: "#7c2d12",
    location: "India",
    workplace: "Remote",
    posted: "3 days ago",
    applicants: "40 applicants",
    apply: "easy",
    screens: [["contact"], ["questions"]],
    emptyContact: true,
    about: "Quillstone Media runs news sites in four languages. This form never asks for a resume.",
    responsibilities: ["Maintain article templates", "Fix layout bugs across browsers"],
    requirements: ["2+ years with HTML, CSS and JavaScript"],
  },
  {
    id: "4100000112",
    title: "React Native Developer",
    company: "Saltmarsh Travel",
    color: "#0e7490",
    location: "Goa, India",
    workplace: "On-site",
    posted: "5 days ago",
    applicants: "22 applicants",
    apply: "easy",
    screens: FULL_FORM,
    descriptionDelay: 5000,
    about: "Saltmarsh Travel plans weekend trips. This description takes five seconds to load.",
    responsibilities: ["Build booking screens in React Native"],
    requirements: ["3+ years with React Native", "Published apps on both stores"],
  },
  {
    id: "4100000113",
    title: "Platform Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    location: "Chennai, Tamil Nadu, India",
    workplace: "Hybrid",
    posted: "2 days ago",
    applicants: "35 applicants",
    apply: "external",
    applyPath: "/greenhouse/harborlinesystems/jobs/5200000201",
    screens: [],
    about:
      "Harborline Systems tracks containers across twelve ports. The platform team keeps those services running.",
    responsibilities: ["Run Kubernetes clusters in three regions", "Build tools for product teams"],
    requirements: ["4+ years in platform or DevOps work", "Experience with AWS and Terraform"],
  },
];

export const findJob = (id: string | null | undefined) => JOBS.find((job) => job.id === id);
