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
  {
    id: "workday",
    name: "Workday-style",
    jobsPath: "/workday/brightpathlabs/en-US/careers",
    cases: WORKDAY_CASES,
  },
  { id: "ashby", name: "Ashby-style", jobsPath: "/ashby/brightpathlabs", cases: ASHBY_CASES },
  { id: "indeed", name: "Indeed-style", jobsPath: "/indeed/jobs", cases: INDEED_CASES },
  {
    id: "foundit",
    name: "Foundit-style",
    jobsPath: "/foundit/srp/results",
    cases: FOUNDIT_CASES,
  },
  {
    id: "instahyre",
    name: "Instahyre-style",
    jobsPath: "/instahyre/candidate/opportunities?matching=true",
    cases: INSTAHYRE_CASES,
  },
  { id: "wellfound", name: "Wellfound-style", jobsPath: "/wellfound/jobs", cases: WELLFOUND_CASES },
  {
    id: "smartrecruiters",
    name: "SmartRecruiters-style",
    jobsPath: "/smartrecruiters/BrightpathLabs",
    cases: SMARTRECRUITERS_CASES,
  },
  {
    id: "successfactors",
    name: "SuccessFactors-style",
    jobsPath: "/successfactors/search",
    cases: SUCCESSFACTORS_CASES,
  },
  { id: "icims", name: "iCIMS-style", jobsPath: "/icims/jobs/search", cases: ICIMS_CASES },
  {
    id: "taleo",
    name: "Taleo-style",
    jobsPath: "/taleo/careersection/2/jobsearch.ftl",
    cases: TALEO_CASES,
  },
];

export const TEST_CASES = CASE_SITES.flatMap((site) => site.cases);
