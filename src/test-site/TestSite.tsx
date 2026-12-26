import { useLayoutEffect } from "react";
import { Route, Routes, useLocation } from "react-router";

import { AshbyBoardPage } from "./ashby/BoardPage";
import { AshbyCareersPage } from "./ashby/CareersPage";
import { AshbyJobPage } from "./ashby/JobPage";
import { CareersPage } from "./careers/CareersPage";
import { FounditJobPage } from "./foundit/JobPage";
import { LoginPage } from "./foundit/LoginPage";
import { FounditSearchPage } from "./foundit/SearchPage";
import { FounditAppliedPage, FounditProfilePage } from "./foundit/SeekerPages";
import { HubPage } from "./hub/HubPage";
import { ReceivedPage } from "./hub/ReceivedPage";
import { UnknownPage } from "./hub/UnknownPage";
import { IndeedApplyPage } from "./indeed/ApplyPage";
import { IndeedSearchPage } from "./indeed/JobSearchPage";
import { StartPage } from "./indeed/StartPage";
import { ViewJobPage } from "./indeed/ViewJobPage";
import { InstahyreJobPage } from "./instahyre/JobPage";
import { InstahyreLoginPage } from "./instahyre/LoginPage";
import { OpportunitiesPage } from "./instahyre/OpportunitiesPage";
import { ActivityPage, InstahyreProfilePage } from "./instahyre/ProfilePages";
import { ApplyPage } from "./lever/ApplyPage";
import { CompanyHomePage } from "./lever/CompanyHomePage";
import { PostingPage } from "./lever/PostingPage";
import { PostingsPage } from "./lever/PostingsPage";
import { ThanksPage } from "./lever/ThanksPage";
import { JobSearchPage } from "./linkedin/JobSearchPage";
import { JobViewPage } from "./linkedin/JobViewPage";
import { BoardPage } from "./greenhouse/BoardPage";
import { CompanyPage } from "./greenhouse/CompanyPage";
import { ConfirmationPage } from "./greenhouse/ConfirmationPage";
import { EmbeddedFormPage } from "./greenhouse/EmbeddedFormPage";
import { GreenhouseJobPage } from "./greenhouse/GreenhouseJobPage";
import { AppliedPage } from "./naukri/AppliedPage";
import { ApplyResultPage } from "./naukri/ApplyResultPage";
import { JobListPage } from "./naukri/JobListPage";
import { JobPage } from "./naukri/JobPage";
import { ProfilePage } from "./naukri/ProfilePage";
import { RecommendedPage } from "./naukri/RecommendedPage";
import { IcimsDashboardPage, IcimsJobPage, IcimsSearchPage } from "./icims/Pages";
import { SmartRecruitersApplyPage } from "./smartrecruiters/ApplyPage";
import { SmartRecruitersJobPage, SmartRecruitersListPage } from "./smartrecruiters/JobPages";
import {
  SuccessFactorsAppliedPage,
  SuccessFactorsApplyPage,
} from "./successfactors/ApplicationPages";
import {
  ApplyRedirectPage,
  SuccessFactorsJobPage,
  SuccessFactorsSearchPage,
} from "./successfactors/JobPages";
import { TaleoApplyPage, TaleoJobPage, TaleoSearchPage, TaleoSubmissionsPage } from "./taleo/Pages";
import { TestBar } from "./shared/TestBar";
import { ApplicationsPage } from "./wellfound/ApplicationsPage";
import { WellfoundJobPage } from "./wellfound/JobPage";
import { JobsPage as WellfoundJobsPage } from "./wellfound/JobsPage";
import { WellfoundLoginPage } from "./wellfound/LoginPage";
import { ProfileEditPage, ResumePage } from "./wellfound/ProfilePages";
import { ApplyPage as WorkdayApplyPage } from "./workday/ApplyPage";
import { CandidateHomePage } from "./workday/CandidateHomePage";
import { SearchPage } from "./workday/SearchPage";
import { WorkdayJobPage } from "./workday/WorkdayJobPage";

export function TestSite() {
  const { pathname } = useLocation();

  // A new page starts at the top. Changing only the query, such as the selected job, keeps the place.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Routes>
        <Route index element={<HubPage />} />
        <Route path="received" element={<ReceivedPage />} />
        <Route path="linkedin/jobs/search" element={<JobSearchPage />} />
        <Route path="linkedin/jobs/view/:jobId" element={<JobViewPage />} />
        <Route path="naukri/jobs" element={<JobListPage />} />
        <Route path="naukri/mnjuser/recommendedjobs" element={<RecommendedPage />} />
        <Route path="naukri/mnjuser/profile" element={<ProfilePage />} />
        <Route path="naukri/myapply/historypage" element={<AppliedPage />} />
        <Route path="naukri/myapply/saveApply" element={<ApplyResultPage />} />
        <Route path="naukri/myapply/showAcp" element={<ApplyResultPage redirected />} />
        <Route path="naukri/:listing" element={<JobPage />} />
        <Route path="greenhouse/embed/job_app" element={<EmbeddedFormPage />} />
        <Route path="greenhouse/embed/job_app/confirmation" element={<ConfirmationPage />} />
        <Route path="greenhouse/:board" element={<BoardPage />} />
        <Route path="greenhouse/:board/jobs/:jobId" element={<GreenhouseJobPage />} />
        <Route path="greenhouse/:board/jobs/:jobId/confirmation" element={<ConfirmationPage />} />
        <Route path="lever/:company" element={<PostingsPage />} />
        <Route path="lever/:company/:postingId" element={<PostingPage />} />
        <Route path="lever/:company/:postingId/apply" element={<ApplyPage />} />
        <Route path="lever/:company/:postingId/thanks" element={<ThanksPage />} />
        <Route path="workday/:tenant/en-US/careers">
          <Route index element={<SearchPage />} />
          <Route path="userHome" element={<CandidateHomePage />} />
          <Route path="job/:place/:jobName" element={<WorkdayJobPage />} />
          <Route path="job/:place/:jobName/apply/:method?" element={<WorkdayApplyPage />} />
        </Route>
        <Route path="ashby/:org" element={<AshbyBoardPage />} />
        <Route path="ashby/:org/:jobId" element={<AshbyJobPage tab="overview" />} />
        <Route path="ashby/:org/:jobId/application" element={<AshbyJobPage tab="application" />} />
        <Route path="indeed/jobs" element={<IndeedSearchPage />} />
        <Route path="indeed/viewjob" element={<ViewJobPage />} />
        <Route path="indeed/smartapply/start" element={<StartPage />} />
        <Route path="indeed/smartapply/form/*" element={<IndeedApplyPage />} />
        <Route path="foundit/srp/results" element={<FounditSearchPage />} />
        <Route path="foundit/job/:name" element={<FounditJobPage />} />
        <Route path="foundit/rio/login" element={<LoginPage />} />
        <Route path="foundit/seeker/profile" element={<FounditProfilePage />} />
        <Route path="foundit/seeker/applied-jobs" element={<FounditAppliedPage />} />
        <Route path="instahyre/login" element={<InstahyreLoginPage />} />
        <Route path="instahyre/candidate/opportunities" element={<OpportunitiesPage />} />
        <Route path="instahyre/candidate/activity" element={<ActivityPage />} />
        <Route path="instahyre/candidate/profile" element={<InstahyreProfilePage />} />
        <Route path="instahyre/:name" element={<InstahyreJobPage />} />
        <Route path="wellfound/login" element={<WellfoundLoginPage />} />
        <Route path="wellfound/jobs" element={<WellfoundJobsPage />} />
        <Route path="wellfound/jobs/applications" element={<ApplicationsPage />} />
        <Route path="wellfound/jobs/:name" element={<WellfoundJobPage />} />
        <Route path="wellfound/company/:company/jobs/:name" element={<WellfoundJobPage />} />
        <Route path="wellfound/profile/edit" element={<ProfileEditPage />} />
        <Route path="wellfound/profile/edit/resume" element={<ResumePage />} />
        <Route path="smartrecruiters/BrightpathLabs" element={<SmartRecruitersListPage />} />
        <Route path="smartrecruiters/BrightpathLabs/:name" element={<SmartRecruitersJobPage />} />
        <Route
          path="smartrecruiters/oneclick-ui/company/:company/publication/:publicationId/*"
          element={<SmartRecruitersApplyPage />}
        />
        <Route path="successfactors/search" element={<SuccessFactorsSearchPage />} />
        <Route path="successfactors/job/:name/:jobId" element={<SuccessFactorsJobPage />} />
        <Route path="successfactors/talentcommunity/apply/:jobId" element={<ApplyRedirectPage />} />
        <Route path="successfactors/career" element={<SuccessFactorsApplyPage />} />
        <Route path="successfactors/portalcareer" element={<SuccessFactorsAppliedPage />} />
        <Route path="icims/jobs/search" element={<IcimsSearchPage />} />
        <Route path="icims/jobs/dashboard" element={<IcimsDashboardPage />} />
        <Route path="icims/jobs/:id/:slug/:view" element={<IcimsJobPage />} />
        <Route path="taleo/careersection/2/jobsearch.ftl" element={<TaleoSearchPage />} />
        <Route path="taleo/careersection/2/jobdetail.ftl" element={<TaleoJobPage />} />
        <Route path="taleo/careersection/2/jobapply.ftl" element={<TaleoApplyPage />} />
        <Route path="taleo/careersection/2/mysubmissions.ftl" element={<TaleoSubmissionsPage />} />
        <Route path="company/:org/careers" element={<AshbyCareersPage />} />
        <Route path="company/:company/home" element={<CompanyHomePage />} />
        <Route path="company/:board/openings" element={<CompanyPage />} />
        <Route path="careers/jobs/:jobId" element={<CareersPage />} />
        <Route path="*" element={<UnknownPage />} />
      </Routes>
      {window.parent === window && pathname !== "/" && <TestBar />}
    </>
  );
}
