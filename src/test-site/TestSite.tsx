import { Navigate, Route, Routes } from "react-router";

import { CareersPage } from "./careers/CareersPage";
import { HubPage } from "./hub/HubPage";
import { ReceivedPage } from "./hub/ReceivedPage";
import { JobSearchPage } from "./linkedin/JobSearchPage";
import { JobViewPage } from "./linkedin/JobViewPage";
import { TestBar } from "./shared/TestBar";

export function TestSite() {
  return (
    <>
      <Routes>
        <Route index element={<HubPage />} />
        <Route path="received" element={<ReceivedPage />} />
        <Route path="linkedin/jobs/search" element={<JobSearchPage />} />
        <Route path="linkedin/jobs/view/:jobId" element={<JobViewPage />} />
        <Route path="careers/jobs/:jobId" element={<CareersPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <TestBar />
    </>
  );
}
