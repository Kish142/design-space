import type { TestSettings } from "../shared/store";
import { ASHBY_CASES } from "./ashby-cases";
import { FOUNDIT_CASES } from "./foundit-cases";
import { GREENHOUSE_CASES } from "./greenhouse-cases";
import { INDEED_CASES } from "./indeed-cases";
import { INSTAHYRE_CASES } from "./instahyre-cases";
import { LEVER_CASES } from "./lever-cases";
import { LINKEDIN_CASES } from "./linkedin-cases";
import { NAUKRI_CASES } from "./naukri-cases";
import { SMARTRECRUITERS_CASES } from "./smartrecruiters-cases";
import { SUCCESSFACTORS_CASES } from "./successfactors-cases";
import { ICIMS_CASES } from "./icims-cases";
import { TALEO_CASES } from "./taleo-cases";
import { WELLFOUND_CASES } from "./wellfound-cases";
import { WORKDAY_CASES } from "./workday-cases";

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

interface CaseSite {
  id: string;
  /** Whether it lists many companies' jobs, or takes applications for one company at a time. */
  kind: "board" | "system";
  name: string;
  jobsPath: string;
  cases: CaseDetails[];
}

export const CASE_SITES: CaseSite[] = [
  {
    id: "linkedin",
    kind: "board",
    name: "LinkedIn-style",
    jobsPath: "/linkedin/jobs/search",
    cases: LINKEDIN_CASES,
  },
  {
    id: "naukri",
    kind: "board",
    name: "Naukri-style",
    jobsPath: "/naukri/jobs",
    cases: NAUKRI_CASES,
  },
  {
    id: "greenhouse",
    kind: "system",
    name: "Greenhouse-style",
    jobsPath: "/greenhouse/brightpathlabs",
    cases: GREENHOUSE_CASES,
  },
  {
    id: "lever",
    kind: "system",
    name: "Lever-style",
    jobsPath: "/lever/brightpathlabs",
    cases: LEVER_CASES,
  },
  {
    id: "workday",
    kind: "system",
    name: "Workday-style",
    jobsPath: "/workday/brightpathlabs/en-US/careers",
    cases: WORKDAY_CASES,
  },
  {
    id: "ashby",
    kind: "system",
    name: "Ashby-style",
    jobsPath: "/ashby/brightpathlabs",
    cases: ASHBY_CASES,
  },
  {
    id: "indeed",
    kind: "board",
    name: "Indeed-style",
    jobsPath: "/indeed/jobs",
    cases: INDEED_CASES,
  },
  {
    id: "foundit",
    kind: "board",
    name: "Foundit-style",
    jobsPath: "/foundit/srp/results",
    cases: FOUNDIT_CASES,
  },
  {
    id: "instahyre",
    kind: "board",
    name: "Instahyre-style",
    jobsPath: "/instahyre/candidate/opportunities?matching=true",
    cases: INSTAHYRE_CASES,
  },
  {
    id: "wellfound",
    kind: "board",
    name: "Wellfound-style",
    jobsPath: "/wellfound/jobs",
    cases: WELLFOUND_CASES,
  },
  {
    id: "smartrecruiters",
    kind: "system",
    name: "SmartRecruiters-style",
    jobsPath: "/smartrecruiters/BrightpathLabs",
    cases: SMARTRECRUITERS_CASES,
  },
  {
    id: "successfactors",
    kind: "system",
    name: "SuccessFactors-style",
    jobsPath: "/successfactors/search",
    cases: SUCCESSFACTORS_CASES,
  },
  {
    id: "icims",
    kind: "system",
    name: "iCIMS-style",
    jobsPath: "/icims/jobs/search",
    cases: ICIMS_CASES,
  },
  {
    id: "taleo",
    kind: "system",
    name: "Taleo-style",
    jobsPath: "/taleo/careersection/2/jobsearch.ftl",
    cases: TALEO_CASES,
  },
];

export const TEST_CASES = CASE_SITES.flatMap((site) => site.cases);

/** The site a case belongs to, or the one named in an address. */
export const findCaseSite = (id: string | null) =>
  CASE_SITES.find((site) => site.id === id || site.cases.some((testCase) => testCase.id === id));
