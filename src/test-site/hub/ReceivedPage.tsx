import { useEffect } from "react";
import { Link } from "react-router";

import { openFile } from "../shared/files";
import { useTestSite } from "../shared/store";
import "./hub.css";

function FileButton({ id, name }: { id: string | null; name: string | null }) {
  if (!name) return "None";
  if (!id) return name;
  return (
    <button type="button" className="hub-file" onClick={() => void openFile(id, name)}>
      {name}
    </button>
  );
}

export function ReceivedPage() {
  const submissions = useTestSite((state) => state.submissions);

  useEffect(() => {
    document.title = "Received applications | ResKit test site";
  }, []);

  return (
    <main className="hub hub-narrow">
      <header>
        <h1>Received applications</h1>
        <p>What the test employers received. Open a file to check that it is the right resume.</p>
        <nav>
          <Link to="/" className="hub-button">
            Back to all cases
          </Link>
        </nav>
      </header>
      {submissions.length === 0 ? (
        <p>Nothing received yet. Submit an application and it will be listed here.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Job</th>
              <th>Resume</th>
              <th>Cover letter</th>
              <th>Received</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((submission) => (
              <tr key={submission.id}>
                <th scope="row">
                  {submission.title}, {submission.company}
                  <small>
                    {submission.site} · Job {submission.jobId}
                  </small>
                </th>
                <td>
                  <FileButton id={submission.resumeId} name={submission.resumeName} />
                  {submission.otherFiles?.map((file) => (
                    <div key={file.id}>
                      <FileButton id={file.id} name={file.name} />
                    </div>
                  ))}
                </td>
                <td>
                  <FileButton id={submission.coverLetterId} name={submission.coverLetterName} />
                </td>
                <td>
                  {new Date(submission.at).toLocaleString()}
                  {submission.outcome === "no-message" && <small>No confirmation shown</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
