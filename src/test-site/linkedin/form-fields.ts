import type { FormSection, TestJob } from "./jobs";

export interface FormField {
  name: string;
  label: string;
  kind: "text" | "tel" | "number" | "select" | "radio" | "textarea";
  options?: string[];
  optional?: boolean;
}

export const FIELDS: Partial<Record<FormSection, FormField[]>> = {
  contact: [
    { name: "firstName", label: "First name", kind: "text" },
    { name: "lastName", label: "Last name", kind: "text" },
    {
      name: "email",
      label: "Email address",
      kind: "select",
      options: ["test.candidate@example.com", "candidate.work@example.com"],
    },
    {
      name: "phoneCountry",
      label: "Phone country code",
      kind: "select",
      options: ["India (+91)", "United States (+1)", "United Kingdom (+44)"],
    },
    { name: "phone", label: "Mobile phone number", kind: "tel" },
  ],
  questions: [
    {
      name: "years",
      label: "How many years of work experience do you have with React.js?",
      kind: "number",
    },
    {
      name: "commute",
      label: "Are you comfortable commuting to this job’s location?",
      kind: "radio",
      options: ["Yes", "No"],
    },
    {
      name: "notice",
      label: "What is your notice period?",
      kind: "select",
      options: ["Immediate", "15 days", "30 days", "60 days", "90 days"],
    },
    {
      name: "motivation",
      label: "Why are you interested in this job?",
      kind: "textarea",
      optional: true,
    },
  ],
};

export function startingValues(job: TestJob): Record<string, string> {
  if (job.emptyContact) return {};
  return {
    firstName: "Test",
    lastName: "Candidate",
    email: "test.candidate@example.com",
    phoneCountry: "India (+91)",
    phone: "9000000000",
  };
}

export function findErrors(
  sections: FormSection[],
  values: Record<string, string>,
  hasResume: boolean,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of sections.flatMap((section) => FIELDS[section] ?? [])) {
    const value = values[field.name]?.trim() ?? "";
    if (!value && !field.optional) {
      errors[field.name] =
        field.kind === "select" || field.kind === "radio"
          ? "Please make a selection"
          : "Please enter a valid answer";
    } else if (field.kind === "number" && !/^\d{1,2}$/.test(value)) {
      errors[field.name] = "Enter a whole number between 0 and 99";
    } else if (field.kind === "tel" && !/^\d{7,15}$/.test(value.replace(/[\s-]/g, ""))) {
      errors[field.name] = "Please enter a valid phone number";
    }
  }
  if (sections.includes("resume") && !hasResume) errors.resume = "A resume is required";
  return errors;
}
