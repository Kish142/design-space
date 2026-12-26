import { useEffect } from "react";
import { Link, useNavigate } from "react-router";

import { download, makeSamplePdf } from "../shared/files";
import { useTestSite } from "../shared/store";
import { TEST_CASES, type TestCase } from "./cases";
import "./hub.css";

const GROUPS = [...new Set(TEST_CASES.map((testCase) => testCase.group))];

export function HubPage() {
  const navigate = useNavigate();
  const startCase = useTestSite((state) => state.startCase);

  useEffect(() => {
    document.title = "ResKit test site";
  }, []);

  const open = (testCase: TestCase) => {
    startCase(testCase.id, testCase.jobId, testCase.settings ?? {});
    navigate(
      testCase.inSearch
        ? `/linkedin/jobs/search?currentJobId=${testCase.jobId}`
        : `/linkedin/jobs/view/${testCase.jobId}/`,
    );
  };

  return (
    <main className="hub">
      <header>
        <h1>ResKit test site</h1>
        <p>
          A practice job site for the browser extension. Every company is made up, and nothing
          leaves this browser. Opening a case sets the site up for it.
        </p>
        <nav>
          <Link to="/linkedin/jobs/search">Browse all jobs</Link>
          <Link to="/received">Received applications</Link>
          <button
            type="button"
            onClick={() =>
              download(
                makeSamplePdf("Sample resume for the ResKit test site"),
                "Test_Candidate_React-Developer_Brightpath-Labs.pdf",
              )
            }
          >
            Download a sample resume
          </button>
        </nav>
      </header>
      {GROUPS.map((group) => (
        <section key={group}>
          <h2>{group}</h2>
          <table>
            <thead>
              <tr>
                <th>Case</th>
                <th>What to do</th>
                <th>Expected in ResKit</th>
                <th>
                  <span className="hub-hidden">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {TEST_CASES.filter((testCase) => testCase.group === group).map((testCase) => (
                <tr key={testCase.id}>
                  <th scope="row">{testCase.title}</th>
                  <td>{testCase.steps}</td>
                  <td>{testCase.expected}</td>
                  <td>
                    <button
                      type="button"
                      aria-label={`Open case: ${testCase.title}`}
                      onClick={() => open(testCase)}
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </main>
  );
}
