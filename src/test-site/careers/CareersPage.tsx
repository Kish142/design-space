import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router";

import { answerDelay, wasReceived } from "../shared/outcomes";
import { useTestSite } from "../shared/store";
import { receiveFile, RESUME_TYPES } from "../shared/upload";
import { findJob } from "./find-job";
import "./careers.css";

type StoredFile = { id: string; name: string };
type FileField = "resume" | "coverLetter";
type Phase = "form" | "submitting" | "sent" | "blank";

/** A plain company careers page, reached from jobs that are applied to outside the job site. */
export function CareersPage() {
  const job = findJob(useParams().jobId);
  const { settings, addSubmission } = useTestSite();
  const [phase, setPhase] = useState<Phase>("form");
  const [files, setFiles] = useState<Partial<Record<FileField, StoredFile>>>({});
  const [messages, setMessages] = useState<Partial<Record<FileField, string>>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = job ? `${job.title} - ${job.company} Careers` : "Careers";
  }, [job]);

  if (!job) return <main className="careers">This job is no longer open.</main>;

  const upload = async (field: FileField, file: File) => {
    const setMessage = (message: string | undefined) =>
      setMessages((current) => ({ ...current, [field]: message }));
    setFiles((current) => ({ ...current, [field]: undefined }));
    setMessage(settings.upload === "ignored" ? undefined : "Uploading…");
    try {
      const result = await receiveFile(file);
      if (result.status === "ignored") return;
      setMessage(result.status === "failed" ? result.message : `Attached: ${result.name}`);
      if (result.status === "done") setFiles((current) => ({ ...current, [field]: result }));
    } catch {
      setMessage("Your file couldn’t be uploaded. Please try again.");
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!files.resume) {
      setError("Please attach your resume.");
      return;
    }
    const { outcome } = settings;
    setError(null);
    setPhase("submitting");
    if (outcome === "hang") return;
    if (wasReceived(outcome)) {
      addSubmission({
        id: crypto.randomUUID(),
        at: Date.now(),
        jobId: job.id,
        title: job.title,
        company: job.company,
        site: "Company site",
        resumeId: files.resume.id,
        resumeName: files.resume.name,
        coverLetterId: files.coverLetter?.id ?? null,
        coverLetterName: files.coverLetter?.name ?? null,
        outcome,
      });
    }
    window.setTimeout(() => {
      if (outcome === "error") {
        setError("Something went wrong and your application wasn’t sent. Please try again.");
        setPhase("form");
      } else setPhase(outcome === "no-message" ? "blank" : "sent");
    }, answerDelay(outcome));
  };

  return (
    <div className="careers">
      <header>{job.company} Careers</header>
      <main>
        <h1>{job.title}</h1>
        <p>
          {job.location} · {job.workplace}
        </p>
        {phase === "sent" && (
          <section role="status">
            <h2>Thank you for applying!</h2>
            <p>We have received your application for {job.title}.</p>
          </section>
        )}
        {phase === "blank" && <p>See our other open jobs.</p>}
        {(phase === "form" || phase === "submitting") && (
          <>
            <section id="job-description">
              <p>{job.about}</p>
              <ul>
                {[...job.responsibilities, ...job.requirements].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <form onSubmit={submit}>
              <h2>Apply for this job</h2>
              <label>
                Full name
                <input name="name" required defaultValue="Test Candidate" />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue="test.candidate@example.com"
                />
              </label>
              {(["resume", "coverLetter"] as const).map((field) => (
                <label key={field}>
                  {field === "resume" ? "Resume/CV" : "Cover letter (optional)"}
                  <input
                    name={field === "resume" ? "resume" : "cover_letter"}
                    type="file"
                    accept={RESUME_TYPES.join(",")}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void upload(field, file);
                    }}
                  />
                  {messages[field] && <span role="status">{messages[field]}</span>}
                </label>
              ))}
              {error && <p role="alert">{error}</p>}
              <button type="submit" disabled={phase === "submitting"}>
                {phase === "submitting" ? "Submitting…" : "Submit application"}
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
