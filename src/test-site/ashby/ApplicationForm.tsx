import { useEffect, useRef, useState, type ReactNode } from "react";

import { recordSubmission } from "../shared/embed-bridge";
import { answerDelay, wasReceived } from "../shared/outcomes";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { Field, FieldEntry } from "./fields";
import { AutofillBox, FileUpload, type UploadedFile } from "./FileUpload";
import { RESUME, type AshbyJob, type Question } from "./jobs";

/** What the autofill box finds in a resume. The wrong version mixes up the document and the person. */
const READ_FROM_RESUME = {
  correct: { Name: "Test Candidate", Email: "test.candidate@example.com", Phone: "9000000000" },
  wrong: { Name: "Curriculum Vitae", Email: "old.address@example.com", Phone: "20192023" },
};

const SURVEY: Question[] = [
  {
    path: "_systemfield_eeoc_gender",
    label: "Gender",
    kind: "radio",
    options: ["Male", "Female", "Decline to self-identify"],
  },
  {
    path: "_systemfield_eeoc_veteran_status",
    label: "Veteran Status",
    kind: "radio",
    options: ["I am a veteran", "I am not a veteran", "Decline to self-identify"],
  },
];

type Result = "submitted" | "failed" | "blocked" | "already-applied";

interface ApplicationFormProps {
  job: AshbyJob;
  isEmbedded: boolean;
}

export function ApplicationForm({ job, isEmbedded }: ApplicationFormProps) {
  const { cx } = useMarkup();
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (result) return <ResultBox job={job} result={result} />;
  return (
    <>
      <FormFields
        key={round}
        job={job}
        isEmbedded={isEmbedded}
        onResult={(next) => {
          setResult(next);
          window.scrollTo(0, 0);
        }}
        onCleared={(message) => {
          setRound(round + 1);
          setToast(message);
          window.scrollTo(0, 0);
        }}
        onMessage={setToast}
      />
      {toast && (
        <div className={cx("as-toast", "ashby-toast")} role="status">
          {toast}
        </div>
      )}
    </>
  );
}

/** Takes the place of the form. The address stays the same whether or not it was sent. */
function ResultBox({ job, result }: { job: AshbyJob; result: Result }) {
  const { cx } = useMarkup();
  if (result === "submitted") {
    return (
      <div className={cx("as-result is-good", "ashby-application-form-success-container")}>
        <div role="status">
          <h2>Success</h2>
          <p>
            {job.thanks ??
              "Your application was successfully submitted. We’ll contact you if there are next steps!"}
          </p>
        </div>
      </div>
    );
  }
  const [hook, text] = {
    failed: [
      "ashby-application-form-failure-container",
      "Your application submission was flagged as possible spam. Please reload the page and try again.",
    ],
    blocked: ["ashby-application-form-blocked-application-container", job.blocked],
    "already-applied": [
      "ashby-application-form-blocked-application-container",
      "You have already applied to this job.",
    ],
  }[result];
  return (
    <div className={cx("as-result is-bad", hook ?? "")} role="alert">
      <h2>We couldn’t submit your application</h2>
      <p>{text}</p>
    </div>
  );
}

interface FormFieldsProps extends ApplicationFormProps {
  onResult: (result: Result) => void;
  onCleared: (message: string) => void;
  onMessage: (message: string) => void;
}

function FormFields({ job, isEmbedded, onResult, onCleared, onMessage }: FormFieldsProps) {
  const { cx } = useMarkup();
  const { settings, setApplication } = useTestSite();
  const { appliedAt } = useApplication(job);
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, UploadedFile | null>>({});
  const [uploads, setUploads] = useState(0);
  const [corrections, setCorrections] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const { parsing } = settings;
  const fillFromResume = () => {
    if (parsing === "unreadable") return;
    const found = READ_FROM_RESUME[parsing];
    const phone = job.questions.find(({ kind }) => kind === "tel");
    setValues((current) => ({
      ...current,
      _systemfield_name: found.Name,
      _systemfield_email: found.Email,
      ...(phone && { [phone.path]: found.Phone }),
    }));
  };

  const change = (path: string, value: string) =>
    setValues((current) => ({ ...current, [path]: value }));
  const setBusy = (busy: boolean) => setUploads((count) => count + (busy ? 1 : -1));

  const answer = (): Result | "corrections" => {
    // The frame keeps its own record, which starting a case doesn't clear.
    if (appliedAt !== undefined && !isEmbedded) return "already-applied";
    if (job.blocked) return "blocked";
    const missing = job.questions
      .filter(
        ({ path, kind, required }) =>
          required && !(kind === "file" ? files[path] : values[path]?.trim()),
      )
      .map(({ label }) => `Missing entry for required field: ${label}`);
    setCorrections(missing);
    if (missing.length > 0) return "corrections";
    return settings.outcome === "error" ? "failed" : "submitted";
  };

  const receive = () => {
    const { outcome } = settings;
    const resume = files[RESUME];
    const coverLetter =
      files[job.questions.find(({ label }) => label === "Cover Letter")?.path ?? ""];
    void recordSubmission({
      id: crypto.randomUUID(),
      at: Date.now(),
      jobId: job.id,
      title: job.title,
      company: job.company,
      site: "Ashby-style",
      resumeId: resume?.id ?? null,
      resumeName: resume?.name ?? null,
      coverLetterId: coverLetter?.id ?? null,
      coverLetterName: coverLetter?.name ?? null,
      outcome,
    });
    setApplication(job.id, { appliedAt: Date.now() + answerDelay(outcome) });
  };

  const send = () => {
    const { outcome } = settings;
    const next = answer();
    if (next === "submitted" && wasReceived(outcome)) receive();
    setSending(true);
    if (next === "submitted" && outcome === "hang") return;

    timer.current = window.setTimeout(
      () => {
        setSending(false);
        if (next === "corrections") return;
        if (next === "submitted" && outcome === "toast") {
          onCleared("Your application was successfully submitted.");
        } else if (next === "submitted" && outcome === "no-message") onCleared("");
        else onResult(next);
      },
      next === "submitted" ? answerDelay(outcome) : answerDelay("success"),
    );
  };

  const entry = (question: Question): ReactNode => (
    <FieldEntry key={question.path} question={question}>
      {question.kind === "file" ? (
        <FileUpload
          path={question.path}
          label={question.label}
          required={question.required}
          file={files[question.path] ?? null}
          onChange={(file) => setFiles((current) => ({ ...current, [question.path]: file }))}
          onFailed={onMessage}
          onBusy={setBusy}
        />
      ) : (
        <Field
          question={question}
          value={values[question.path] ?? ""}
          onChange={(value) => change(question.path, value)}
        />
      )}
    </FieldEntry>
  );

  return (
    // Not a form element, so there is no submit event to listen for.
    <div className={cx("as-form", "ashby-application-form-container")}>
      <AutofillBox
        canRead={parsing !== "unreadable"}
        onRead={fillFromResume}
        onFailed={onMessage}
        onBusy={setBusy}
      />
      {job.questions.map(entry)}
      {job.survey && (
        <section className={cx("as-survey", "ashby-survey-form-container")}>
          <h2>Equal Employment Opportunity</h2>
          <p className="as-muted">Your answers are optional and won’t affect your application.</p>
          {SURVEY.map(entry)}
        </section>
      )}
      {corrections.length > 0 && !sending && (
        <div className="as-result is-bad" role="alert">
          <h2>Your form needs corrections</h2>
          <ul>
            {corrections.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        className={cx("as-button", "ashby-application-form-submit-button")}
        disabled={uploads > 0 || sending}
        aria-busy={sending}
        onClick={send}
      >
        Submit Application
      </button>
    </div>
  );
}
