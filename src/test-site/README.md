# ResKit test site

A practice job site for testing the ResKit browser extension. It has its own HTML page and shares no layout or styles with the design workspace.

Run `yarn dev` and open http://localhost:5180/test-site. To let the extension run here, add `http://localhost:5180/test-site/*` to its **development** build only.

| Path                                                     | Page                                                                                               |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `/test-site`                                             | Every test case, with the expected result in ResKit                                                |
| `/test-site/linkedin/jobs/search?currentJobId=…`         | Job list with details, switching jobs without a reload                                             |
| `/test-site/linkedin/jobs/view/{jobId}/`                 | A single job                                                                                       |
| `/test-site/naukri/jobs`                                 | Naukri-style job list. Each job opens in a new tab                                                 |
| `/test-site/naukri/job-listings-…-{jobId}`               | A single Naukri-style job                                                                          |
| `/test-site/naukri/mnjuser/profile`                      | Profile with its resume upload                                                                     |
| `/test-site/naukri/mnjuser/recommendedjobs`              | Apply to up to five jobs together                                                                  |
| `/test-site/naukri/myapply/saveApply`                    | Result page after applying                                                                         |
| `/test-site/naukri/myapply/showAcp`                      | Result page that only leads to a company site                                                      |
| `/test-site/greenhouse/{board}`                          | Greenhouse-style job board of one company                                                          |
| `/test-site/greenhouse/{board}/jobs/{jobId}`             | A single Greenhouse-style job with its form                                                        |
| `/test-site/company/{board}/openings?gh_jid={jobId}`     | A company site with the form in an iframe                                                          |
| `/test-site/lever/{company}`                             | Lever-style list of open jobs                                                                      |
| `/test-site/lever/{company}/{postingId}`                 | A Lever-style job. Its form is at `/apply` and its thank-you page at `/thanks`                     |
| `/test-site/workday/{company}/en-US/careers`             | Workday-style job search. Jobs are under `/job/{place}/{title}_{jobId}`                            |
| `/test-site/workday/…_{jobId}/apply/{method}`            | The Workday-style form. Its address stays the same through every step                              |
| `/test-site/workday/{company}/en-US/careers/userHome`    | The candidate's applications at that company                                                       |
| `/test-site/ashby/{company}`                             | Ashby-style list of open jobs                                                                      |
| `/test-site/ashby/{company}/{jobId}`                     | An Ashby-style job. Its form is on a second tab at `/application`                                  |
| `/test-site/company/{company}/careers?ashby_jid={jobId}` | A company site with the Ashby-style job in an iframe                                               |
| `/test-site/indeed/jobs`                                 | Indeed-style search with the open job beside the list                                              |
| `/test-site/indeed/viewjob?jk={jobId}`                   | A single Indeed-style job                                                                          |
| `/test-site/indeed/smartapply/form/…`                    | The Indeed-style form, in its own tab. Its address never names the job                             |
| `/test-site/foundit/srp/results`                         | Foundit-style search. Its address never names the open job                                         |
| `/test-site/foundit/job/{title}-{jobId}`                 | A single Foundit-style job                                                                         |
| `/test-site/foundit/seeker/profile`                      | Profile with the one resume that every application sends                                           |
| `/test-site/foundit/seeker/applied-jobs`                 | Jobs the Foundit-style account applied to                                                          |
| `/test-site/instahyre/candidate/opportunities`           | Instahyre-style list. Jobs open in a pop-up and the address stays the same                         |
| `/test-site/instahyre/job-{jobId}-{slug}`                | A single Instahyre-style job                                                                       |
| `/test-site/instahyre/candidate/profile`                 | Profile with the one resume that every application sends                                           |
| `/test-site/instahyre/candidate/activity`                | What recruiters did with each application                                                          |
| `/test-site/wellfound/jobs`                              | Wellfound-style list. `?job_listing_slug={jobId}-{slug}` opens a job in a side panel               |
| `/test-site/wellfound/jobs/{jobId}-{slug}`               | A single Wellfound-style job, also found under `/wellfound/company/{company}/jobs/`                |
| `/test-site/wellfound/jobs/applications`                 | Applications and their status. New ones can be undone for a minute                                 |
| `/test-site/wellfound/profile/edit/resume`               | The one resume that every application sends                                                        |
| `/test-site/smartrecruiters/BrightpathLabs`              | SmartRecruiters-style jobs. The form is under `/smartrecruiters/oneclick-ui/`, inside shadow roots |
| `/test-site/successfactors/search`                       | SuccessFactors-style jobs. The form is at `/successfactors/career` with an ID of its own           |
| `/test-site/successfactors/portalcareer`                 | Jobs the SuccessFactors-style account applied to                                                   |
| `/test-site/icims/jobs/search`                           | iCIMS-style jobs. The job and its form are in an iframe on the same origin                         |
| `/test-site/icims/jobs/dashboard`                        | Applications of the iCIMS-style account                                                            |
| `/test-site/taleo/careersection/2/jobsearch.ftl`         | Taleo-style jobs. All pages of the form have the same address                                      |
| `/test-site/taleo/careersection/2/mysubmissions.ftl`     | Applications of the Taleo-style account                                                            |
| `/test-site/careers/jobs/{jobId}`                        | Company site for jobs applied to elsewhere                                                         |
| `/test-site/received`                                    | Applications and files the test employers received                                                 |

- `linkedin/`, `naukri/`, `greenhouse/`, `lever/`, `workday/`, `ashby/`, `indeed/`, `foundit/`, `instahyre/`, `wellfound/`, `smartrecruiters/`, `successfactors/`, `icims/` and `taleo/` hold one job site each. `ats/` holds the form parts that the last four share, and `shared/` holds the test controls. Add another job site as a folder beside them.
- `hub/*-cases.ts` list the cases of each site. A case is a job plus the settings it needs. Opening one clears earlier applications. "Open" is a normal link, so it loads the page from the start.
- `hub/UnknownPage.tsx` shows for an address that is not part of the test site. Restart `yarn dev` after pulling if you see it for a site that should exist.
- `shared/site-storage.ts` keeps the settings in localStorage, or in the tab's sessionStorage when localStorage is full.
- "Test site home" in the bottom bar returns to the case list of the current site.
- The embedded Greenhouse-style form is served from `http://embed.localhost:5180`, so it is on another origin, as on real company sites. Give the development build access to that address too.
- The test controls sit in a closed shadow root, so the extension never reads their text as part of the page.
- Class names, IDs and addresses follow what is publicly known about LinkedIn, Naukri, Greenhouse, Lever, Workday, Ashby, Indeed, Foundit, Instahyre, Wellfound, SmartRecruiters, SuccessFactors, iCIMS and Taleo. Check the real sites before relying on them.
- Choosing a profile while applying and the walk-in result are our best guess at how Naukri behaves.
- A static host must send `/test-site/*` to `/test-site/index.html`, as the plugin in `vite.config.ts` does locally.
