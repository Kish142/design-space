import type { TestSettings } from "../shared/store";
import { GREENHOUSE_CASES } from "./greenhouse-cases";
import { LEVER_CASES } from "./lever-cases";
import { LINKEDIN_CASES } from "./linkedin-cases";
import { NAUKRI_CASES } from "./naukri-cases";

export interface CaseDetails {
  id: string;
  group: string;
  title: string;
  steps: string;
  expected: string;
  jobId: string;
  settings?: Partial<TestSettings>;
  path: string;
}

export const CASE_SITES = [
  {
    id: "linkedin",
    name: "LinkedIn-style",
    jobsPath: "/linkedin/jobs/search",
    cases: LINKEDIN_CASES,
  },
  { id: "naukri", name: "Naukri-style", jobsPath: "/naukri/jobs", cases: NAUKRI_CASES },
  {
    id: "greenhouse",
    name: "Greenhouse-style",
    jobsPath: "/greenhouse/brightpathlabs",
    cases: GREENHOUSE_CASES,
  },
  { id: "lever", name: "Lever-style", jobsPath: "/lever/brightpathlabs", cases: LEVER_CASES },
];

export const TEST_CASES = CASE_SITES.flatMap((site) => site.cases);
