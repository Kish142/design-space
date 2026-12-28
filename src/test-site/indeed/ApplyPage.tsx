import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";

import { answerDelay, wasReceived } from "../shared/outcomes";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { rememberedJob } from "./apply-job";
import "./indeed.css";
import { findIndeedJob, INDEED_JOBS, jobPath, type IndeedJob } from "./jobs";
import { QuestionField } from "./QuestionField";
import { ResumeStep } from "./ResumeStep";
import { PROFILE_RESUME, SAVED_ANSWERS, stepsOf, type Step } from "./steps";

const FORM = "/indeed/smartapply/form";
const DONE = "post-apply";

/** The application, in its own tab. Each step has an address, and none of them names the job. */
export function IndeedApplyPage() {
  const [job] = useState(() => findIndeedJob(rememberedJob()));
  const path = useParams()["*"] ?? "";
  if (!job) return <Navigate to="/indeed/jobs" replace />;
  if (path === DONE) return <DonePage job={job} />;
  return <Application job={job} path={path} />;
}

function Application({ job, path }: { job: IndeedJob; path: string }) {
  const navigate = useNavigate();
  const { settings, resumes, changeSettings, addSubmission, setApplication } = useTestSite();
  const { appliedAt, draft } = useApplication(job);
  const [alreadyApplied] = useState(appliedAt !== undefined);
  const [reached, setReached] = useState(draft?.screen ?? 0);
  const [answers, setAnswers] = useState(draft?.values ?? SAVED_ANSWERS);
  const [resumeId, setResumeId] = useState(draft?.resumeId ?? resumes[0]?.id ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const [toast, setToast] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const steps = stepsOf(job);
  const index = steps.findIndex((step) => step.path === path);
  const step = steps[index];

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (step) document.title = `${step.heading} | Test Jobs`;
  }, [step]);

  if (alreadyApplied) {
    return (
      <Frame job={job}>
        <h1>You’ve already applied to this job</h1>
        <Link to={jobPath(job)}>Return to the job</Link>
      </Frame>
    );
  }
  if (settings.session === "signed-out") {
    return (
      <Frame job={job}>
        <h1>Sign in to continue your application</h1>
        <button
          type="button"
          className="in-button"
          onClick={() => changeSettings({ session: "signed-in" })}
        >
          Sign in as Test Candidate
        </button>
      </Frame>
    );
  }
  // A step can't be opened before the ones in front of it are done.
  if (!step || index > reached) return <Navigate to={`${FORM}/${steps[0].path}`} replace />;

  const { coverLetterId, coverLetterName } = answers;
  const coverLetter = coverLetterId ? { id: coverLetterId, name: coverLetterName } : null;
  const resume =
    resumeId === PROFILE_RESUME.id ? PROFILE_RESUME : resumes.find(({ id }) => id === resumeId);

  const answer = (question: string, change: Record<string, string>) => {
    setAnswers((current) => ({ ...current, ...change }));
    setErrors((current) => ({ ...current, [question]: "" }));
  };

  const next = () => {
    const missing = step.questions.filter(
      ({ name, kind, required }) =>
        required && !(kind === "file" ? coverLetter : answers[name]?.trim()),
    );
    setErrors(Object.fromEntries(missing.map(({ name }) => [name, "Answer this to continue."])));
    if (missing.length > 0) return;
    const screen = Math.max(reached, index + 1);
    setReached(screen);
    setApplication(job.id, { draft: { screen, values: answers, resumeId } });
    navigate(`${FORM}/${steps[index + 1].path}`);
  };

  const submit = () => {
    if (settings.session === "expires") {
      changeSettings({ session: "signed-out" });
      return;
    }
    const { outcome } = settings;
    setProblem("");
    setSending(true);
    if (wasReceived(outcome)) {
      addSubmission({
        id: crypto.randomUUID(),
        at: Date.now(),
        jobId: job.id,
        title: job.title,
        company: job.company,
        site: "Indeed-style",
        resumeId: resume?.id ?? null,
        resumeName: resume?.name ?? null,
        coverLetterId: coverLetter?.id ?? null,
        coverLetterName: coverLetter?.name ?? null,
        outcome,
      });
      setApplication(job.id, { appliedAt: Date.now() + answerDelay(outcome) });
    }
    if (outcome === "hang") return;

    timer.current = window.setTimeout(() => {
      if (outcome === "error") {
        setSending(false);
        setProblem("Something went wrong and we couldn’t submit your application. Try again.");
        return;
      }
      if (outcome === "no-message") navigate(jobPath(job));
      else if (outcome === "toast") {
        setToast(true);
        timer.current = window.setTimeout(() => navigate("/indeed/jobs"), 4000);
      } else navigate(`${FORM}/${DONE}`, { replace: true });
    }, answerDelay(outcome));
  };

  return (
    <Frame job={job} progress={Math.round(((index + 1) / steps.length) * 100)}>
      {index > 0 && (
        <button type="button" className="in-link" disabled={sending} onClick={() => navigate(-1)}>
          Back
        </button>
      )}
      <h1>{step.heading}</h1>
      {step.kind === "resume" && (
        <ResumeStep selected={resumeId} onSelect={setResumeId} onBusy={setBusy} />
      )}
      {step.kind === "review" && (
        <Review
          steps={steps}
          answers={answers}
          resumeName={resume?.name}
          coverLetterName={coverLetter?.name}
        />
      )}
      {step.questions.map((question) => (
        <QuestionField
          key={question.name}
          question={question}
          value={answers[question.name] ?? ""}
          file={coverLetter}
          error={errors[question.name]}
          onChange={(value) => answer(question.name, { [question.name]: value })}
          onFile={({ id, name }) =>
            answer(question.name, { coverLetterId: id, coverLetterName: name })
          }
          onBusy={setBusy}
        />
      ))}
      {problem && (
        <p className="in-error" role="alert">
          {problem}
        </p>
      )}
      <NextButton
        step={step}
        disabled={busy || sending || (step.kind === "resume" && !resume)}
        sending={sending}
        onClick={step.kind === "review" ? submit : next}
      />
      {toast && (
        <div className="in-toast" role="status">
          Your application has been submitted!
        </div>
      )}
    </Frame>
  );
}

interface NextButtonProps {
  step: Step;
  disabled: boolean;
  sending: boolean;
  onClick: () => void;
}

/** The page also holds hidden Continue buttons that do nothing, as the real one does. */
function NextButton({ step, disabled, sending, onClick }: NextButtonProps) {
  const { data } = useMarkup();
  const isReview = step.kind === "review";
  // On question pages the visible button has a code instead of a readable test ID.
  const testId = isReview
    ? "submit-application-button"
    : step.kind === "questions"
      ? "c41f7e9a20bd"
      : "continue-button";
  return (
    <div>
      {!isReview &&
        [0, 1, 2].map((number) => (
          <button
            key={number}
            type="button"
            hidden
            tabIndex={-1}
            {...data({ "data-testid": `hp-continue-button-${number}` })}
          >
            Continue
          </button>
        ))}
      <button
        type="button"
        className="in-button is-wide"
        disabled={disabled}
        {...data({ "data-testid": testId })}
        onClick={onClick}
      >
        {isReview ? (sending ? "Submitting" : "Submit your application") : "Continue"}
      </button>
    </div>
  );
}

interface FrameProps {
  job: IndeedJob;
  progress?: number;
  children: ReactNode;
}

function Frame({ job, progress, children }: FrameProps) {
  const { cx, data } = useMarkup();
  return (
    <div className={cx("in-page", "ia-BasePage")}>
      <header className="in-header">
        <span className="in-brand">testjobs</span>
        <Link to={jobPath(job)}>Exit</Link>
      </header>
      {progress !== undefined && (
        <progress
          className="in-progress"
          aria-label="Application progress"
          max={100}
          value={progress}
        />
      )}
      <main className="in-apply">
        <div className="in-job-header" {...data({ "data-testid": "ia-JobHeader-headerContainer" })}>
          <b>{job.title}</b>
          <span>
            {job.company} - {job.location}
          </span>
        </div>
        {children}
      </main>
    </div>
  );
}

interface ReviewProps {
  steps: Step[];
  answers: Record<string, string>;
  resumeName?: string;
  coverLetterName?: string;
}

function Review({ steps, answers, resumeName, coverLetterName }: ReviewProps) {
  return (
    <dl className="in-review">
      {steps.map((step) =>
        step.kind === "resume" ? (
          <div key={step.path}>
            <dt>Resume</dt>
            <dd>{resumeName}</dd>
          </div>
        ) : (
          step.questions.map(({ name, label, kind }) => (
            <div key={name}>
              <dt>{label}</dt>
              <dd>{(kind === "file" ? coverLetterName : answers[name]) || "No answer"}</dd>
            </div>
          ))
        ),
      )}
    </dl>
  );
}

/** Confirms the application, and advertises other jobs right below. */
function DonePage({ job }: { job: IndeedJob }) {
  const submitted = useTestSite((state) => state.applications[job.id]?.appliedAt);

  useEffect(() => {
    document.title = "Your application has been submitted | Test Jobs";
  }, []);

  if (!submitted) return <Navigate to={jobPath(job)} replace />;
  const others = INDEED_JOBS.filter(
    (other) => other.id !== job.id && other.apply === "form" && !other.state,
  );
  return (
    <div className="in-page">
      <header className="in-header">
        <span className="in-brand">testjobs</span>
      </header>
      <main className="in-apply">
        <h1>Your application has been submitted!</h1>
        <p>You will get an email confirmation at test.candidate@example.com.</p>
        <Link to="/indeed/jobs">Return to job search</Link>
        <h2>Jobs you might like</h2>
        <ul className="in-others">
          {others.slice(0, 3).map((other) => (
            <li key={other.id}>
              <Link to={jobPath(other)}>{other.title}</Link>
              <p>
                {other.company} · {other.location}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
