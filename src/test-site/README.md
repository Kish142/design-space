# ResKit test site

A practice job site for testing the ResKit browser extension. It has its own HTML page and shares no layout or styles with the design workspace.

Run `yarn dev` and open http://localhost:5180/test-site. To let the extension run here, add `http://localhost:5180/test-site/*` to its **development** build only.

| Path                                             | Page                                                   |
| ------------------------------------------------ | ------------------------------------------------------ |
| `/test-site`                                     | Every test case, with the expected result in ResKit    |
| `/test-site/linkedin/jobs/search?currentJobId=…` | Job list with details, switching jobs without a reload |
| `/test-site/linkedin/jobs/view/{jobId}/`         | A single job                                           |
| `/test-site/careers/jobs/{jobId}`                | Company site for jobs applied to elsewhere             |
| `/test-site/received`                            | Applications and files the test employers received     |

- `linkedin/` holds the LinkedIn-style pages, `shared/` holds the test controls. Add another job site as a folder beside `linkedin/`.
- `hub/cases.ts` lists the cases. A case is a job plus the settings it needs.
- The test controls sit in a closed shadow root, so the extension never reads their text as part of the page.
- Class names and labels follow LinkedIn's older, public markup as closely as we know it. Check the real site before relying on them.
- A static host must send `/test-site/*` to `/test-site/index.html`, as the plugin in `vite.config.ts` does locally.
