import type { SiteJob } from "../shared/site-job";

export interface RecruiterQuestion {
  text: string;
  kind: "number" | "text" | "date" | "radio" | "chips" | "checkbox";
  options?: string[];
}

export interface NaukriJob extends SiteJob {
  experience: string;
  salary: string | null;
  posted: string;
  openings: number;
  applicants: string;
  rating?: string;
  skills: string[];
  role: string;
  industry: string;
  education: string;
  /** Text shown when a consultant posts the job for another company. */
  hiringFor?: string;
  /**
   * "direct" sends the profile, "company-tab" opens the company site in a new tab,
   * "company-redirect" shows a page that leads there, and "walk-in" only shares interest.
   */
  apply: "direct" | "company-tab" | "company-redirect" | "walk-in";
  questions?: RecruiterQuestion[];
  walkIn?: { time: string; venue: string; contact: string };
  /** "applied-elsewhere" still shows Apply, but the site refuses a second application. */
  state?: "applied" | "applied-elsewhere" | "expired";
}

const SOFTWARE = {
  industry: "Software Product",
  education: "UG: B.Tech/B.E. in Any Specialization",
};

export const NAUKRI_JOBS: NaukriJob[] = [
  {
    ...SOFTWARE,
    id: "261226001001",
    title: "React Developer",
    company: "Brightpath Labs",
    color: "#0f766e",
    location: "Bengaluru",
    workplace: "Hybrid",
    experience: "3 - 6 years",
    salary: "18-26 Lacs P.A.",
    posted: "2 Days Ago",
    openings: 3,
    applicants: "100+",
    rating: "4.1",
    skills: ["React.js", "TypeScript", "REST API", "Next.js", "Jest"],
    role: "Front End Developer",
    apply: "direct",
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
    ...SOFTWARE,
    id: "261226001002",
    title: "Frontend Developer",
    company: "Cedarvale Technologies",
    color: "#9333ea",
    location: "Hyderabad, Pune",
    workplace: "Hybrid",
    experience: "2 - 5 years",
    salary: "8-14 Lacs P.A.",
    posted: "Today",
    openings: 6,
    applicants: "50+",
    rating: "3.8",
    skills: ["React.js", "JavaScript", "Redux", "HTML", "CSS"],
    role: "Front End Developer",
    apply: "direct",
    questions: [
      { text: "How many years of experience do you have in React.js?", kind: "number" },
      { text: "What is your current CTC in Lacs per annum?", kind: "number" },
      {
        text: "What is your notice period?",
        kind: "radio",
        options: ["15 Days or less", "1 Month", "2 Months", "3 Months", "Serving Notice Period"],
      },
      { text: "Are you willing to relocate to Hyderabad?", kind: "chips", options: ["Yes", "No"] },
      {
        text: "Which of these have you used at work?",
        kind: "checkbox",
        options: ["Redux", "Next.js", "GraphQL", "Jest"],
      },
      { text: "What is your date of birth?", kind: "date" },
      { text: "Why are you looking for a change?", kind: "text" },
    ],
    about: "Cedarvale Technologies builds billing tools for telecom companies.",
    responsibilities: ["Build customer billing pages", "Write unit tests for shared components"],
    requirements: ["2+ years with React and Redux", "Able to join within two months"],
  },
  {
    ...SOFTWARE,
    id: "261226001003",
    title: "Full Stack Engineer",
    company: "Harborline Systems",
    color: "#1d4ed8",
    location: "Chennai",
    workplace: "Hybrid",
    experience: "5 - 9 years",
    salary: "25-38 Lacs P.A.",
    posted: "1 Week Ago",
    openings: 2,
    applicants: "100+",
    rating: "4.3",
    skills: ["Node.js", "React.js", "PostgreSQL", "AWS"],
    role: "Full Stack Developer",
    apply: "company-tab",
    about: "Harborline Systems tracks containers across twelve ports.",
    responsibilities: ["Build tracking features across Node.js and React"],
    requirements: ["5+ years with Node.js and React", "Experience with PostgreSQL and AWS"],
  },
  {
    ...SOFTWARE,
    id: "261226001004",
    title: "UI Developer",
    company: "Nimbus Retail",
    color: "#be123c",
    location: "Gurugram",
    workplace: "On-site",
    experience: "3 - 7 years",
    salary: null,
    posted: "3 Days Ago",
    openings: 1,
    applicants: "26",
    skills: ["HTML", "CSS", "JavaScript", "Figma"],
    role: "UI Developer",
    industry: "Retail",
    apply: "company-redirect",
    about: "Nimbus Retail runs a grocery app in nine cities.",
    responsibilities: ["Build offer and checkout screens", "Keep the design system up to date"],
    requirements: ["3+ years of UI development", "Strong CSS skills"],
  },
  {
    ...SOFTWARE,
    id: "261226001005",
    title: "Technical Support Engineer",
    company: "Bluefern Services",
    color: "#0369a1",
    location: "Noida",
    workplace: "On-site",
    experience: "0 - 2 years",
    salary: "3-4.5 Lacs P.A.",
    posted: "Just Now",
    openings: 40,
    applicants: "10+",
    rating: "3.4",
    skills: ["Technical Support", "Communication Skills", "Networking"],
    role: "Technical Support - Voice / Blended",
    industry: "BPM / BPO",
    education: "UG: Any Graduate",
    apply: "walk-in",
    walkIn: {
      time: "28th December - 2nd January, 10.00 AM - 4.00 PM",
      venue: "Bluefern Services, Test Tower, Sector 62, Noida",
      contact: "Test Recruiter",
    },
    about: "Bluefern Services answers support calls for internet providers.",
    responsibilities: ["Solve customer connection problems by phone and chat"],
    requirements: ["Good spoken English and Hindi", "Willing to work in rotating shifts"],
  },
  {
    ...SOFTWARE,
    id: "261226001006",
    title: "Angular Developer",
    company: "Talentmark Consultants",
    color: "#b45309",
    location: "Mumbai (All Areas)",
    workplace: "Hybrid",
    experience: "4 - 8 years",
    salary: null,
    posted: "5 Days Ago",
    openings: 5,
    applicants: "80+",
    hiringFor: "Leading private bank",
    skills: ["Angular", "TypeScript", "RxJS"],
    role: "Front End Developer",
    industry: "Banking",
    apply: "direct",
    about: "Our client, a leading private bank, is rebuilding its internet banking site.",
    responsibilities: ["Build account and payment pages in Angular"],
    requirements: ["4+ years with Angular", "Banking experience is a plus"],
  },
  {
    ...SOFTWARE,
    id: "261226001007",
    title: "Senior JavaScript Developer",
    company: "Kestrel Freight",
    color: "#c2410c",
    location: "Delhi / NCR",
    workplace: "Remote",
    experience: "6 - 10 years",
    salary: "28-40 Lacs P.A.",
    posted: "2 Weeks Ago",
    openings: 1,
    applicants: "100+",
    skills: ["JavaScript", "Maps", "Node.js"],
    role: "Full Stack Developer",
    apply: "direct",
    state: "applied",
    about: "Kestrel Freight plans delivery routes for small transport companies.",
    responsibilities: ["Lead the route planner rebuild"],
    requirements: ["6+ years with JavaScript"],
  },
  {
    ...SOFTWARE,
    id: "261226001008",
    title: "Junior Web Developer",
    company: "Pinecrest Health",
    color: "#15803d",
    location: "Coimbatore",
    workplace: "On-site",
    experience: "0 - 1 years",
    salary: "2.5-4 Lacs P.A.",
    posted: "30+ Days Ago",
    openings: 2,
    applicants: "100+",
    skills: ["HTML", "CSS", "JavaScript"],
    role: "Front End Developer",
    apply: "direct",
    state: "expired",
    about: "Pinecrest Health makes a medicine reminder app.",
    responsibilities: ["Build screens for the reminder app"],
    requirements: ["Good knowledge of HTML, CSS and JavaScript"],
  },
  {
    ...SOFTWARE,
    id: "261226001009",
    title: "Product Engineer",
    company: "Marlow Finance",
    color: "#4338ca",
    location: "Bengaluru",
    workplace: "Hybrid",
    experience: "4 - 7 years",
    salary: "30-42 Lacs P.A.",
    posted: "Today",
    openings: 2,
    applicants: "40+",
    skills: ["React.js", "Python", "Product Development"],
    role: "Full Stack Developer",
    apply: "direct",
    state: "applied-elsewhere",
    about: "Marlow Finance helps small shops manage invoices.",
    responsibilities: ["Ship features across the invoicing product"],
    requirements: ["4+ years of product engineering experience"],
  },
  {
    ...SOFTWARE,
    id: "261226001010",
    title: "Software Engineer",
    company: "Tallybird",
    color: "#7c2d12",
    location: "Mumbai",
    workplace: "On-site",
    experience: "3 - 5 years",
    salary: "15-20 Lacs P.A.",
    posted: "4 Days Ago",
    openings: 4,
    applicants: "70+",
    skills: ["TypeScript", "Node.js", "Email Systems"],
    role: "Back End Developer",
    apply: "direct",
    about:
      "Tallybird builds the tool that recruiters use to follow candidates. You will own messages such as “You have successfully applied” and “Already applied”.",
    responsibilities: ["Build the page that says “Applied to” after a candidate applies"],
    requirements: ["3+ years with TypeScript"],
  },
  {
    ...SOFTWARE,
    id: "261226001011",
    title: "React Native Developer",
    company: "Saltmarsh Travel",
    color: "#0e7490",
    location: "Goa",
    workplace: "On-site",
    experience: "3 - 6 years",
    salary: "12-18 Lacs P.A.",
    posted: "5 Days Ago",
    openings: 2,
    applicants: "22",
    skills: ["React Native", "iOS", "Android"],
    role: "Mobile / App Developer",
    apply: "direct",
    descriptionDelay: 5000,
    about: "Saltmarsh Travel plans weekend trips. This description takes five seconds to load.",
    responsibilities: ["Build booking screens in React Native"],
    requirements: ["3+ years with React Native"],
  },
  {
    ...SOFTWARE,
    id: "261226001012",
    title: "Frontend Developer",
    company: "Quillstone Media",
    color: "#a21caf",
    location: "Remote",
    workplace: "Remote",
    experience: "2 - 4 years",
    salary: null,
    posted: "3 Days Ago",
    openings: 1,
    applicants: "40+",
    skills: ["JavaScript"],
    role: "Front End Developer",
    industry: "Printing & Publishing",
    apply: "direct",
    about:
      "urgent opening for frontend developer 2 to 4 yrs exp html css javascript wordpress must, notice period max 30 days, wfh, interested candidates apply with updated profile",
    responsibilities: [],
    requirements: [],
  },
];

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Follows the address of a real listing, which ends in the job ID. */
export function listingPath(job: NaukriJob): string {
  const words = `${job.title} ${job.company} ${job.location} ${job.experience.replace("-", "to")}`;
  return `/naukri/job-listings-${slug(words)}-${job.id}`;
}

export const findNaukriJob = (id: string | undefined) => NAUKRI_JOBS.find((job) => job.id === id);

export const canApplyTogether = (job: NaukriJob) =>
  job.apply === "direct" && job.state !== "expired";
