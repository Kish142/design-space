import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

import { download, makeSamplePdf } from "../shared/files";
import { useTestSite } from "../shared/store";
import { CASE_SITES, type CaseDetails } from "./cases";
import "./hub.css";

export function HubPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const site = CASE_SITES.find(({ id }) => id === params.get("site")) ?? CASE_SITES[0];
  const groups = [...new Set(site.cases.map((testCase) => testCase.group))];
  const startCase = useTestSite((state) => state.startCase);

  useEffect(() => {
    document.title = "ResKit test site";
  }, []);

  const open = (testCase: CaseDetails) => {
    startCase(testCase.id, testCase.settings ?? {});
    navigate(testCase.path);
  };

  return (
    <main className="hub">
      <header>
        <h1>ResKit test site</h1>
        <p>
          Practice job sites for the browser extension. Every company is made up, and nothing leaves
          this browser. Opening a case sets the site up for it.
        </p>
        <nav>
          <Link to={site.jobsPath}>Browse {site.name} jobs</Link>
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
      <nav className="hub-sites" aria-label="Job site">
        {CASE_SITES.map(({ id, name, cases }) => (
          <Link key={id} to={`/?site=${id}`} aria-current={id === site.id ? "page" : undefined}>
            {name} ({cases.length})
          </Link>
        ))}
      </nav>
      {groups.map((group) => (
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
              {site.cases
                .filter((testCase) => testCase.group === group)
                .map((testCase) => (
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
