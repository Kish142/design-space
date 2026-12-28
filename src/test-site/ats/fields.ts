import { LOCATIONS } from "../shared/locations";
import type { TestSettings } from "../shared/store";

export interface FieldSpec {
  id: string;
  label: string;
  kind: "text" | "email" | "tel" | "long" | "select" | "radio" | "checkbox" | "city";
  options?: string[];
  required?: boolean;
  /** The field whose answer this one has to repeat. */
  repeats?: string;
}

export type Values = Record<string, string>;

export const PERSONAL_FIELDS: FieldSpec[] = [
  { id: "firstName", label: "First name", kind: "text", required: true },
  { id: "lastName", label: "Last name", kind: "text", required: true },
  { id: "email", label: "Email", kind: "email", required: true },
  { id: "phone", label: "Phone number", kind: "tel", required: true },
  { id: "city", label: "City", kind: "city", options: LOCATIONS, required: true },
];

/** The details of the made-up account. */
export const ACCOUNT_VALUES: Values = {
  firstName: "Test",
  lastName: "Candidate",
  email: "test.candidate@example.com",
  phone: "9000000000",
  city: LOCATIONS[0],
};

/** What the form takes from an uploaded resume. It doesn't really read the file. */
export const READ_FROM_RESUME: Record<TestSettings["parsing"], Values> = {
  correct: ACCOUNT_VALUES,
  wrong: { firstName: "Curriculum", lastName: "Vitae", email: "", phone: "2019 2023" },
  unreadable: {},
};

/** Finds what is missing or wrong, by field. */
export function findErrors(fields: FieldSpec[], values: Values): Values {
  const errors: Values = {};
  for (const { id, label, required, repeats } of fields) {
    const value = values[id]?.trim() ?? "";
    if (required && !value) errors[id] = `${label} is required`;
    else if (repeats && value !== (values[repeats]?.trim() ?? "")) {
      errors[id] = `${label} doesn’t match`;
    }
  }
  return errors;
}
