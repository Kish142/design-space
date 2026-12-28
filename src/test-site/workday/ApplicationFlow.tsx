import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";

import { answerDelay, wasReceived } from "../shared/outcomes";
import { useTestSite, type Draft } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { Field } from "./fields";
import { FilesField, type UploadedFile } from "./FilesField";
import { careersPath, type WorkdayJob } from "./jobs";
import {
  EXPERIENCE_HOOK,
  jobEntries,
  jobEntryQuestions,
  LAST_APPLICATION,
  NEW_APPLICATION,
  READ_FROM_RESUME,
  REVIEW_HOOK,
  stepsOf,
  type Question,
  type Step,
  type Values,
} from "./questions";
import { Loading } from "./SiteFrame";
import { SubmittedDialog } from "./SubmittedDialog";

const OLD_RESUME: UploadedFile = { id: "seed-last", name: "Test_Candidate_Old_Resume.pdf" };

type Errors = Record<string, string>;

const without = (errors: Errors, key: string): Errors =>
  Object.fromEntries(Object.entries(errors).filter(([name]) => name !== key));

interface Start {
  step: number;
  values: Values;
  files: UploadedFile[];
  readsResume: boolean;
}

/** An unfinished application continues where it stopped, however it is opened again. */
function startOf(method: string, draft: Draft | undefined): Start {
  if (draft) {
    const { files, ...values } = draft.values;
    return {
      step: draft.screen,
      // The starting draft of a job only says how far it got.
      values: files ? values : { ...LAST_APPLICATION, ...values },
      files: files ? (JSON.parse(files) as UploadedFile[]) : [],
      readsResume: false,
    };
  }
  const isLast = method === "useMyLastApplication";
  return {
    step: 0,
    values: isLast ? LAST_APPLICATION : NEW_APPLICATION,
    files: isLast ? [OLD_RESUME] : [],
    readsResume: method === "autofillWithResume",
  };
}

interface ApplicationFlowProps {
  job: WorkdayJob;
  method: string;
  onSessionEnd: () => void;
}

export function ApplicationFlow({ job, method, onSessionEnd }: ApplicationFlowProps) {
  const { data } = useMarkup();
  const navigate = useNavigate();
  const { settings, addSubmission, setApplication } = useTestSite();
  const { draft } = useApplication(job);
  const [start] = useState(() => startOf(method, draft));
  const [stepIndex, setStepIndex] = useState(start.step);
  const [values, setValues] = useState(start.values);
  const [files, setFiles] = useState(start.files);
  const [readsResume, setReadsResume] = useState(start.readsResume);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [refused, setRefused] = useState(false);
  const [message, setMessage] = useState<"dialog" | "toast" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const home = `${careersPath(job.tenant)}/userHome`;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const steps = stepsOf(job, values);
  const step = steps[stepIndex];
  const isReview = step.hook === REVIEW_HOOK;

  const change = (id: string, value: string) => {
    setValues((current) => ({ ...current, [id]: value }));
    setErrors((current) => without(current, id));
  };

  const goTo = (index: number) => {
    setErrors({});
    setRefused(false);
    setStepIndex(index);
    window.scrollTo(0, 0);
  };

  const filesField = (required: boolean) => (
    <FilesField
      files={files}
      required={required}
      error={errors.files}
      onAdd={(file) => {
        setFiles((current) => [...current, file]);
        setErrors((current) => without(current, "files"));
      }}
      onRemove={(id) => setFiles((current) => current.filter((file) => file.id !== id))}
      onBusy={setBusy}
    />
  );

  const showErrors = (found: Errors) => {
    setErrors(found);
    window.scrollTo(0, 0);
  };

  const saveAndContinue = () => {
    const found: Errors = {};
    for (const { id, label, required } of step.questions) {
      if (required && !values[id]?.trim()) {
        found[id] = `The field ${label} is required and must have a value.`;
      }
    }
    if (step.hook === EXPERIENCE_HOOK && job.resumeRequired && files.length === 0) {
      found.files = "The field Resume/CV is required and must have a value.";
    }
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }
    setApplication(job.id, {
      draft: {
        screen: stepIndex + 1,
        values: { ...values, files: JSON.stringify(files) },
        resumeId: files[0]?.id ?? null,
      },
    });
    goTo(stepIndex + 1);
  };

  const submit = () => {
    if (settings.session === "expires") {
      onSessionEnd();
      return;
    }
    setRefused(false);
    setSending(true);
    const { outcome } = settings;
    if (wasReceived(outcome)) {
      const [first, ...others] = files;
      addSubmission({
        id: crypto.randomUUID(),
        at: Date.now(),
        jobId: job.id,
        title: job.title,
        company: job.company,
        site: "Workday-style",
        resumeId: first?.id ?? null,
        resumeName: first?.name ?? null,
        coverLetterId: null,
        coverLetterName: null,
        otherFiles: others,
        outcome,
      });
      setApplication(job.id, { appliedAt: Date.now() + answerDelay(outcome) });
    }
    if (outcome === "hang") return;

    timer.current = window.setTimeout(() => {
      if (outcome === "error") {
        setSending(false);
        setRefused(true);
        window.scrollTo(0, 0);
      } else if (outcome === "no-message") {
        navigate(home);
      } else if (outcome === "toast") {
        setMessage("toast");
        timer.current = window.setTimeout(() => navigate(home), 4000);
      } else {
        setMessage("dialog");
      }
    }, answerDelay(outcome));
  };

  if (readsResume) {
    return (
      <section>
        <h3>Autofill with Resume</h3>
        <p>We’ll read your resume and fill in the application for you.</p>
        {filesField(true)}
        <Footer
          label="Continue"
          disabled={busy}
          onNext={() => {
            if (files.length === 0) {
              showErrors({ files: "Upload a file to continue." });
              return;
            }
            setValues({ ...values, ...READ_FROM_RESUME[settings.parsing] });
            setReadsResume(false);
            goTo(0);
          }}
        />
      </section>
    );
  }

  const errorCount = Object.keys(errors).length;
  return (
    <>
      <ol className="wd-progress" {...data({ "data-automation-id": "progressBar" })}>
        {steps.map(({ name }, index) => {
          const state =
            index < stepIndex ? "Completed" : index === stepIndex ? "Active" : "Inactive";
          return (
            <li
              key={name}
              className={`is-${state.toLowerCase()}`}
              aria-current={index === stepIndex ? "step" : undefined}
              {...data({ "data-automation-id": `progressBar${state}Step` })}
            >
              {name}
            </li>
          );
        })}
      </ol>
      <LateContent key={step.name} late={settings.steps === "late"}>
        <section {...data({ "data-automation-id": step.hook })}>
          <h3>{step.name}</h3>
          {errorCount > 0 && (
            <p
              className="wd-banner"
              role="alert"
              {...data({ "data-automation-id": "errorBanner" })}
            >
              Errors Found: {errorCount}
            </p>
          )}
          {refused && (
            <p
              className="wd-banner"
              role="alert"
              {...data({ "data-automation-id": "errorBanner" })}
            >
              Something went wrong. Please refresh the page and then try again.
            </p>
          )}
          {isReview ? (
            <ReviewAnswers steps={steps.slice(0, -1)} values={values} files={files} />
          ) : (
            <StepQuestions step={step} values={values} errors={errors} onChange={change} />
          )}
          {step.hook === EXPERIENCE_HOOK && filesField(job.resumeRequired)}
        </section>
        {/* One button serves every step, and only its text says that the last one submits. */}
        <Footer
          label={isReview ? (sending ? "Submitting" : "Submit") : "Save and Continue"}
          disabled={busy || sending}
          onBack={stepIndex > 0 ? () => goTo(stepIndex - 1) : undefined}
          onNext={isReview ? submit : saveAndContinue}
        />
      </LateContent>
      {message === "dialog" && <SubmittedDialog job={job} onClose={() => navigate(home)} />}
      {message === "toast" && (
        <div className="wd-toast" role="status">
          Application Submitted
        </div>
      )}
    </>
  );
}

function LateContent({ late, children }: { late: boolean; children: ReactNode }) {
  const [ready, setReady] = useState(!late);
  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => setReady(true), 2000);
    return () => window.clearTimeout(timer);
  }, [ready]);
  return ready ? children : <Loading />;
}

interface FooterProps {
  label: string;
  disabled: boolean;
  onBack?: () => void;
  onNext: () => void;
}

function Footer({ label, disabled, onBack, onNext }: FooterProps) {
  const { data } = useMarkup();
  return (
    <div className="wd-footer" {...data({ "data-automation-id": "pageFooter" })}>
      {onBack && (
        <button
          type="button"
          className="wd-button is-outline"
          disabled={disabled}
          {...data({ "data-automation-id": "pageFooterBackButton" })}
          onClick={onBack}
        >
          Back
        </button>
      )}
      <button
        type="button"
        className="wd-button"
        disabled={disabled}
        {...data({ "data-automation-id": "pageFooterNextButton" })}
        onClick={onNext}
      >
        {label}
      </button>
    </div>
  );
}

interface StepQuestionsProps {
  step: Step;
  values: Values;
  errors: Errors;
  onChange: (id: string, value: string) => void;
}

function StepQuestions({ step, values, errors, onChange }: StepQuestionsProps) {
  const field = (question: Question) => (
    <Field
      key={question.id}
      question={question}
      value={values[question.id] ?? ""}
      error={errors[question.id]}
      onChange={(value) => onChange(question.id, value)}
    />
  );
  if (step.hook !== EXPERIENCE_HOOK) return step.questions.map(field);

  const entries = jobEntries(values);
  const setEntries = (next: string[]) => onChange("workExperience", next.join(","));
  return (
    <>
      <h4>Work Experience</h4>
      {entries.map((entry, index) => (
        <fieldset key={entry} className="wd-entry">
          <legend>Work Experience {index + 1}</legend>
          <button
            type="button"
            className="wd-link"
            onClick={() => setEntries(entries.filter((item) => item !== entry))}
          >
            Delete
          </button>
          {jobEntryQuestions(entry).map(field)}
        </fieldset>
      ))}
      <AddButton
        another={entries.length > 0}
        onClick={() => setEntries([...entries, String(Number(entries.at(-1) ?? 0) + 1)])}
      />
      <h4>Websites</h4>
      {step.questions.filter(({ hook }) => hook === "url").map(field)}
    </>
  );
}

function AddButton({ another, onClick }: { another: boolean; onClick: () => void }) {
  const { data } = useMarkup();
  return (
    <button
      type="button"
      className="wd-button is-outline"
      aria-label={another ? "Add another work experience" : "Add work experience"}
      {...data({ "data-automation-id": "add-button" })}
      onClick={onClick}
    >
      {another ? "Add Another" : "Add"}
    </button>
  );
}

interface ReviewAnswersProps {
  steps: Step[];
  values: Values;
  files: UploadedFile[];
}

function ReviewAnswers({ steps, values, files }: ReviewAnswersProps) {
  return steps.map(({ name, hook, questions }) => (
    <section key={name} className="wd-review">
      <h4>{name}</h4>
      <dl>
        {questions.map(({ id, label }) => (
          <div key={id}>
            <dt>{label}</dt>
            <dd>{values[id] || "No Response"}</dd>
          </div>
        ))}
        {hook === EXPERIENCE_HOOK && (
          <div>
            <dt>Resume/CV</dt>
            {files.map((file) => (
              <dd key={file.id}>{file.name}</dd>
            ))}
            {files.length === 0 && <dd>No Response</dd>}
          </div>
        )}
      </dl>
    </section>
  ));
}
