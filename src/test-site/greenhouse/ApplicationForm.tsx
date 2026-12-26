import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";

import { recordSubmission } from "../shared/embed-bridge";
import { LOCATIONS } from "../shared/locations";
import { answerDelay, wasReceived } from "../shared/outcomes";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { Combobox } from "../shared/Combobox";
import { FileField, type Attachment } from "./FileField";
import { SELF_IDENTIFICATION, type FormQuestion, type GreenhouseJob } from "./jobs";
import { SecurityCode, TEST_CODE } from "./SecurityCode";

const REQUIRED = "This field is required.";

const CONTACT: (FormQuestion & { type?: string; autoComplete?: string })[] = [
  {
    id: "first_name",
    label: "First Name",
    kind: "text",
    required: true,
    autoComplete: "given-name",
  },
  {
    id: "last_name",
    label: "Last Name",
    kind: "text",
    required: true,
    autoComplete: "family-name",
  },
  { id: "preferred_name", label: "Preferred First Name", kind: "text" },
  {
    id: "email",
    label: "Email",
    kind: "text",
    required: true,
    type: "email",
    autoComplete: "email",
  },
  {
    id: "country",
    label: "Country",
    kind: "select",
    required: true,
    options: ["India +91", "United Kingdom +44", "United States +1"],
  },
  { id: "phone", label: "Phone", kind: "text", required: true, type: "tel", autoComplete: "tel" },
];

type Phase = "form" | "submitting";

interface ApplicationFormProps {
  job: GreenhouseJob;
  confirmationPath: string;
}

export function ApplicationForm({ job, confirmationPath }: ApplicationFormProps) {
  const settings = useTestSite((state) => state.settings);
  const [ready, setReady] = useState(settings.steps === "instant");
  const [round, setRound] = useState(0);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => setReady(true), 2000);
    return () => window.clearTimeout(timer);
  }, [ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(false), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <>
      {ready ? (
        <FormFields
          key={round}
          job={job}
          confirmationPath={confirmationPath}
          onCleared={(showMessage) => {
            setRound(round + 1);
            setToast(showMessage);
          }}
        />
      ) : (
        <p className="gh-muted" role="status">
          Loading the application form…
        </p>
      )}
      {toast && (
        <div className="gh-toast" role="status">
          Thank you for applying.
        </div>
      )}
    </>
  );
}

function FormFields({
  job,
  confirmationPath,
  onCleared,
}: ApplicationFormProps & { onCleared: (showMessage: boolean) => void }) {
  const { cx } = useMarkup();
  const navigate = useNavigate();
  const settings = useTestSite((state) => state.settings);
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, Attachment | null>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  const [askCode, setAskCode] = useState(false);
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<Phase>("form");
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const questions = [...job.questions, ...(job.selfIdentification ? SELF_IDENTIFICATION : [])];

  const clearError = (id: string) =>
    setErrors((current) =>
      Object.fromEntries(Object.entries(current).filter(([field]) => field !== id)),
    );

  const setValue = (id: string, value: string) => {
    setValues((current) => ({ ...current, [id]: value }));
    clearError(id);
  };

  const findErrors = () => {
    const found: Record<string, string> = {};
    for (const field of [...CONTACT, ...questions]) {
      if (field.required && !values[field.id]?.trim()) found[field.id] = REQUIRED;
    }
    if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) {
      found.email = "Enter a valid email address.";
    }
    if (!values["candidate-location"]) {
      found["candidate-location"] = `Please enter your location; ${REQUIRED}`;
    }
    if (job.resume === "required" && !files.resume) found.resume = REQUIRED;
    if (job.coverLetter === "required" && !files.cover_letter) found.cover_letter = REQUIRED;
    return found;
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = findErrors();
    setErrors(found);
    setFailed(false);
    if (Object.keys(found).length > 0) {
      formRef.current?.scrollIntoView({ block: "start" });
      return;
    }
    if (settings.securityCode === "on" && !askCode) {
      setPhase("submitting");
      timer.current = window.setTimeout(() => {
        setAskCode(true);
        setPhase("form");
      }, 900);
      return;
    }
    if (askCode && code !== TEST_CODE) {
      setErrors({ code: "That code isn’t right. Please try again." });
      return;
    }

    const { outcome } = settings;
    setPhase("submitting");
    if (wasReceived(outcome)) {
      const describe = (file: Attachment | null | undefined) => ({
        id: file && "id" in file ? file.id : null,
        name: file ? ("name" in file ? file.name : "Typed as text") : null,
      });
      const resume = describe(files.resume);
      const coverLetter = describe(files.cover_letter);
      void recordSubmission({
        id: crypto.randomUUID(),
        at: Date.now(),
        jobId: job.id,
        title: job.title,
        company: job.company,
        site: "Greenhouse-style",
        resumeId: resume.id,
        resumeName: resume.name,
        coverLetterId: coverLetter.id,
        coverLetterName: coverLetter.name,
        outcome,
      });
    }
    if (outcome === "hang") return;

    timer.current = window.setTimeout(() => {
      if (outcome === "error") {
        setFailed(true);
        setPhase("form");
      } else if (outcome === "no-message" || outcome === "toast") {
        onCleared(outcome === "toast");
      } else {
        navigate(confirmationPath);
      }
    }, answerDelay(outcome));
  };

  const renderField = (field: FormQuestion & { type?: string; autoComplete?: string }) => (
    <Field key={field.id} field={field} error={errors[field.id]}>
      {field.kind === "select" || field.kind === "multi" ? (
        <Combobox
          id={field.id}
          options={field.options ?? []}
          value={values[field.id] ?? ""}
          multiple={field.kind === "multi"}
          required={field.required}
          invalid={Boolean(errors[field.id])}
          onChange={(value) => setValue(field.id, value)}
        />
      ) : field.kind === "consent" ? (
        <label className="gh-consent">
          <input
            id={field.id}
            type="checkbox"
            checked={values[field.id] === "Yes"}
            onChange={(event) => setValue(field.id, event.target.checked ? "Yes" : "")}
          />
          {field.label}
          {field.required && <span aria-hidden>*</span>}
        </label>
      ) : (
        <TextControl
          field={field}
          value={values[field.id] ?? ""}
          invalid={Boolean(errors[field.id])}
          onChange={(value) => setValue(field.id, value)}
        />
      )}
    </Field>
  );

  const fileField = (id: "resume" | "cover_letter", label: string, required: boolean) => (
    <FileField
      id={id}
      label={label}
      required={required}
      value={files[id] ?? null}
      error={errors[id]}
      onChange={(value) => {
        setFiles((current) => ({ ...current, [id]: value }));
        clearError(id);
      }}
      onBusy={(busy) => setUploading((current) => ({ ...current, [id]: busy }))}
    />
  );

  return (
    <form
      ref={formRef}
      id="application-form"
      noValidate
      className={cx("gh-form", "application--form")}
      onSubmit={submit}
    >
      <h2>Apply for this job</h2>
      <p className="gh-muted">* indicates a required field</p>
      {failed && (
        <p role="alert" className={cx("gh-banner", "error-banner")}>
          Your application wasn’t submitted because something went wrong. Please try again.
        </p>
      )}
      {CONTACT.map(renderField)}
      <Field
        field={{
          id: "candidate-location",
          label: "Location (City)",
          kind: "select",
          required: true,
        }}
        error={errors["candidate-location"]}
      >
        <Combobox
          id="candidate-location"
          options={LOCATIONS}
          value={values["candidate-location"] ?? ""}
          required
          searchOnly
          invalid={Boolean(errors["candidate-location"])}
          onChange={(value) => setValue("candidate-location", value)}
        />
      </Field>
      {fileField("resume", "Resume/CV", job.resume === "required")}
      {job.coverLetter !== "hidden" &&
        fileField("cover_letter", "Cover Letter", job.coverLetter === "required")}
      {job.questions.map(renderField)}
      {job.selfIdentification && (
        <>
          <h3>Voluntary Self-Identification</h3>
          <p className="gh-muted">
            Your answers are optional and aren’t shown to the people who review your application.
          </p>
          {SELF_IDENTIFICATION.map(renderField)}
        </>
      )}
      {askCode && (
        <SecurityCode
          email={values.email}
          code={code}
          error={errors.code}
          onChange={(value) => {
            setCode(value);
            setErrors({});
          }}
        />
      )}
      <button
        type="submit"
        className={cx("gh-button", "btn btn--pill")}
        disabled={phase !== "form" || Object.values(uploading).includes(true)}
      >
        {phase === "submitting" ? "Submitting..." : "Submit application"}
      </button>
    </form>
  );
}

function Field({
  field,
  error,
  children,
}: {
  field: FormQuestion;
  error: string | undefined;
  children: ReactNode;
}) {
  const { cx } = useMarkup();
  return (
    <div className={cx("gh-field", "field-wrapper")}>
      {field.kind !== "consent" && (
        <label id={`${field.id}-label`} htmlFor={field.id} className={cx("gh-label", "label")}>
          {field.label}
          {field.required && <span aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error && (
        <p
          id={`${field.id}-error`}
          role="alert"
          className={cx("gh-error", "helper-text helper-text--error")}
        >
          {error}
        </p>
      )}
    </div>
  );
}

interface TextControlProps {
  field: FormQuestion & { type?: string; autoComplete?: string };
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}

function TextControl({ field, value, invalid, onChange }: TextControlProps) {
  const { cx } = useMarkup();
  const shared = {
    id: field.id,
    value,
    "aria-invalid": invalid,
    "aria-required": Boolean(field.required),
    "aria-describedby": `${field.id}-error`,
  };
  return field.kind === "textarea" ? (
    <textarea {...shared} rows={4} onChange={(event) => onChange(event.target.value)} />
  ) : (
    <input
      {...shared}
      type={field.type ?? "text"}
      autoComplete={field.autoComplete}
      className={cx("", "input input__single-line")}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
