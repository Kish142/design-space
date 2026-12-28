import type { TestSettings } from "../shared/store";
import type { WorkdayJob } from "./jobs";

export type Values = Record<string, string>;

export interface Question {
  /** The field's id. Answers are stored under it. */
  id: string;
  /** The end of the field's automation ID, as in formField-source. */
  hook: string;
  label: string;
  /** "prompt" is a search box where only a chosen option counts. */
  kind: "text" | "textarea" | "dropdown" | "radio" | "checkbox" | "prompt";
  options?: string[];
  required?: boolean;
}

export interface Step {
  name: string;
  hook: string;
  questions: Question[];
}

const MY_INFORMATION: Question[] = [
  {
    id: "source--source",
    hook: "source",
    label: "How Did You Hear About Us?",
    kind: "prompt",
    options: ["Company Website", "Employee Referral", "LinkedIn", "Naukri", "University"],
    required: true,
  },
  {
    id: "previousWorker--candidateIsPreviousWorker",
    hook: "candidateIsPreviousWorker",
    label: "Have you worked for this company before?",
    kind: "radio",
    options: ["Yes", "No"],
    required: true,
  },
  {
    id: "country--country",
    hook: "country",
    label: "Country",
    kind: "dropdown",
    options: ["India", "Singapore", "United Kingdom", "United States of America"],
    required: true,
  },
  {
    id: "name--legalName--firstName",
    hook: "legalName--firstName",
    label: "Given Name(s)",
    kind: "text",
    required: true,
  },
  {
    id: "name--legalName--lastName",
    hook: "legalName--lastName",
    label: "Family Name",
    kind: "text",
    required: true,
  },
  { id: "address--city", hook: "city", label: "City", kind: "text" },
  {
    id: "phoneNumber--phoneType",
    hook: "phoneType",
    label: "Phone Device Type",
    kind: "dropdown",
    options: ["Home", "Mobile", "Work"],
    required: true,
  },
  {
    id: "phoneNumber--phoneNumber",
    hook: "phoneNumber",
    label: "Phone Number",
    kind: "text",
    required: true,
  },
];

const DISCLOSURES: Question[] = [
  {
    id: "personalInfo--gender",
    hook: "gender",
    label: "Gender",
    kind: "dropdown",
    options: ["Female", "Male", "I don't wish to answer"],
  },
  {
    id: "termsAndConditions--acceptTermsAndAgreements",
    hook: "acceptTermsAndAgreements",
    label: "Yes, I have read and consent to the terms and conditions",
    kind: "checkbox",
    required: true,
  },
];

export const WEBSITE: Question = {
  id: "webAddress--url",
  hook: "url",
  label: "Website URL",
  kind: "text",
};

export const jobEntryQuestions = (entry: string): Question[] => {
  const field = (hook: string, label: string, required = false): Question => ({
    id: `workExperience-${entry}--${hook}`,
    hook,
    label,
    kind: "text",
    required,
  });
  return [
    field("jobTitle", "Job Title", true),
    field("companyName", "Company", true),
    field("location", "Location"),
    field("startDate-dateSectionMonth", "From Month (MM)", true),
    field("startDate-dateSectionYear", "From Year (YYYY)", true),
    { ...field("roleDescription", "Role Description"), kind: "textarea" },
  ];
};

/** The numbers of the added work experience blocks. */
export const jobEntries = (values: Values) =>
  values.workExperience ? values.workExperience.split(",") : [];

export const EXPERIENCE_HOOK = "applyFlowMyExpPage";
export const REVIEW_HOOK = "applyFlowReviewPage";

export function stepsOf(job: WorkdayJob, values: Values): Step[] {
  return [
    { name: "My Information", hook: "applyFlowMyInfoPage", questions: MY_INFORMATION },
    {
      name: "My Experience",
      hook: EXPERIENCE_HOOK,
      questions: [...jobEntries(values).flatMap(jobEntryQuestions), WEBSITE],
    },
    ...(job.questions
      ? [
          {
            name: "Application Questions",
            hook: "applyFlowPrimaryQuestionsPage",
            questions: job.questions,
          },
        ]
      : []),
    ...(job.disclosures
      ? [
          {
            name: "Voluntary Disclosures",
            hook: "applyFlowVoluntaryDisclosuresPage",
            questions: DISCLOSURES,
          },
        ]
      : []),
    { name: "Review", hook: REVIEW_HOOK, questions: [] },
  ];
}

export const NEW_APPLICATION: Values = { "country--country": "India" };

/** What the account remembers from an earlier application. */
export const LAST_APPLICATION: Values = {
  ...NEW_APPLICATION,
  "source--source": "Company Website",
  "previousWorker--candidateIsPreviousWorker": "No",
  "name--legalName--firstName": "Test",
  "name--legalName--lastName": "Candidate",
  "address--city": "Pune",
  "phoneNumber--phoneType": "Mobile",
  "phoneNumber--phoneNumber": "9000000000",
  workExperience: "1",
  "workExperience-1--jobTitle": "Junior Developer",
  "workExperience-1--companyName": "Kestrel Freight",
  "workExperience-1--startDate-dateSectionMonth": "6",
  "workExperience-1--startDate-dateSectionYear": "2021",
};

/** What the site finds in a resume. The wrong version swaps the job title and the company. */
export const READ_FROM_RESUME: Record<TestSettings["parsing"], Values> = {
  correct: {
    "name--legalName--firstName": "Test",
    "name--legalName--lastName": "Candidate",
    "phoneNumber--phoneNumber": "9000000000",
    workExperience: "1",
    "workExperience-1--jobTitle": "React Developer",
    "workExperience-1--companyName": "Kestrel Freight",
    "workExperience-1--startDate-dateSectionMonth": "6",
    "workExperience-1--startDate-dateSectionYear": "2021",
  },
  wrong: {
    "name--legalName--firstName": "Curriculum",
    "name--legalName--lastName": "Vitae",
    "phoneNumber--phoneNumber": "20192023",
    workExperience: "1",
    "workExperience-1--jobTitle": "Kestrel Freight",
    "workExperience-1--companyName": "React Developer",
  },
  unreadable: {},
};
