import { useState } from "react";
import { useNavigate } from "react-router";

import { Field } from "../ats/Field";
import { ACCOUNT_VALUES, PERSONAL_FIELDS, READ_FROM_RESUME, type FieldSpec } from "../ats/fields";
import { FileField } from "../ats/FileField";
import type { AtsJob } from "../ats/jobs";
import { SendErrors } from "../ats/SendState";
import { useAtsForm, useStepReady, type AtsForm } from "../ats/useAtsForm";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { SUBMISSIONS_PATH } from "./jobs";

type Step =
  | "Resume Upload"
  | "Personal Information"
  | "Job Specific Questions"
  | "Attachments"
  | "Review and Submit";

const FORM = "et-ef-content-ftf";
const relevant = (fileId: string) => `relevant-${fileId}`;
const isResume = (fileId: string) => `resume-${fileId}`;

export function ApplicationFlow({ job }: { job: AtsJob }) {
  const navigate = useNavigate();
  const { data } = useMarkup();
  const { appliedAt } = useApplication(job);
  const { profiles, settings } = useTestSite();
  const profileResume = profiles[0].resume;
  const [disqualified, setDisqualified] = useState(false);
  const form = useAtsForm(job, {
    site: "Taleo-style",
    onQuiet: () => navigate(SUBMISSIONS_PATH),
    startingValues: {
      ...ACCOUNT_VALUES,
      ...(profileResume && {
        [relevant(profileResume.id)]: "yes",
        [isResume(profileResume.id)]: "yes",
      }),
    },
    startingFiles: profileResume ? { [profileResume.id]: profileResume } : {},
  });
  const { values, status } = form;

  const steps: Step[] = [
    "Resume Upload",
    "Personal Information",
    ...(job.questions.length > 0 ? (["Job Specific Questions"] as const) : []),
    "Attachments",
    "Review and Submit",
  ];
  const step = steps[form.screen] ?? steps[0];
  const ready = useStepReady(step);

  if (disqualified) {
    return (
      <>
        <h1>Thank you</h1>
        <p>You have not met the minimum requirements for this position.</p>
      </>
    );
  }
  if (status === "sent") {
    return (
      <>
        <h1>Thank you</h1>
        <p className="at-notice" role="status">
          Process completed. Your submission for {job.title} is complete.
        </p>
      </>
    );
  }
  if (appliedAt) {
    return (
      <>
        <h1>{job.title}</h1>
        <p className="at-notice">You have already applied for this job.</p>
      </>
    );
  }
  if (!ready) return <p role="status">Loading</p>;

  const fields: FieldSpec[] =
    step === "Personal Information"
      ? PERSONAL_FIELDS
      : step === "Job Specific Questions"
        ? job.questions
        : [];

  const submit = () => {
    if (values.authorized === "No") return setDisqualified(true);
    const sent = Object.values(form.files).filter(({ id }) => values[relevant(id)]);
    // The newest file marked as a resume is the one the recruiter sees first.
    const resume = sent.findLast(({ id }) => values[isResume(id)]);
    form.submit({ resume, otherFiles: sent.filter((file) => file !== resume) });
  };
  const next = () => {
    if (step === "Review and Submit") submit();
    else if (form.check(fields)) form.save({ screen: form.screen + 1 });
  };

  return (
    <div className="at-form">
      <ol className="ta-steps" aria-label="Steps">
        {steps.map((name) => (
          <li key={name} aria-current={name === step ? "step" : undefined}>
            {name}
          </li>
        ))}
      </ol>
      <h1>{step}</h1>
      <p className="at-muted">
        {job.title} ({job.id})
      </p>
      {step === "Resume Upload" && (
        <>
          <p>Upload a resume to fill in the next pages, or continue without one.</p>
          <FileField
            hookId={`${FORM}-resumeUpload-uploadedFile`}
            label="Select the resume file to upload"
            onDone={(file) => {
              form.setFile(file.id, file);
              form.fill({
                ...READ_FROM_RESUME[settings.parsing],
                [relevant(file.id)]: "yes",
                [isResume(file.id)]: "yes",
              });
            }}
          />
          <ul className="ta-files">
            {Object.values(form.files).map((file) => (
              <li key={file.id}>{file.name}</li>
            ))}
          </ul>
        </>
      )}
      {fields.map((field) => (
        <Field
          key={field.id}
          field={field}
          value={values[field.id]}
          error={form.errors[field.id]}
          hookId={`${FORM}-cpi-cfrmsub-frm-dv_cs_candidate_personal_info_${field.id[0].toUpperCase()}${field.id.slice(1)}`}
          onChange={(value) => form.change(field.id, value)}
        />
      ))}
      {step === "Attachments" && <Attachments form={form} />}
      {step === "Review and Submit" && (
        <dl className="at-facts">
          {[...PERSONAL_FIELDS, ...job.questions].map(({ id, label }) => (
            <ReviewLine key={id} label={label} value={values[id]} />
          ))}
          <ReviewLine
            label="Files"
            value={Object.values(form.files)
              .filter(({ id }) => values[relevant(id)])
              .map(({ name }) => name)
              .join(", ")}
          />
        </dl>
      )}
      <SendErrors status={status} errors={form.errors} />
      <div className="at-actions">
        <button
          type="button"
          className="at-button"
          disabled={status === "applying"}
          {...data({
            id: `${FORM}-${step === "Review and Submit" ? "submitCmdBottom" : "saveContinueCmdBottom"}`,
          })}
          onClick={next}
        >
          {status === "applying"
            ? "Submitting"
            : step === "Review and Submit"
              ? "Submit"
              : "Save and Continue"}
        </button>
        <button
          type="button"
          className="at-button is-plain"
          disabled={status === "applying"}
          onClick={() => {
            form.save();
            navigate(SUBMISSIONS_PATH);
          }}
        >
          Save as Draft
        </button>
        {form.screen > 0 && (
          <button
            type="button"
            className="at-button is-plain"
            disabled={status === "applying"}
            onClick={() => form.save({ screen: form.screen - 1 })}
          >
            Previous
          </button>
        )}
      </div>
    </div>
  );
}

function ReviewLine({ label, value }: { label: string; value: string | undefined }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value || "Not answered"}</dd>
    </>
  );
}

/** A file is sent only if it is marked as relevant, and counts as the resume only if marked so. */
function Attachments({ form }: { form: AtsForm }) {
  const { data } = useMarkup();
  const { values } = form;
  const mark = (id: string, checked: boolean) => form.change(id, checked ? "yes" : "");

  return (
    <>
      <FileField
        hookId={`${FORM}-AttachedFilesBlock-uploadedFile`}
        label="Attach a file"
        types={[".pdf", ".doc", ".docx", ".txt"]}
        onDone={(file) => {
          form.setFile(file.id, file);
          form.fill({ [relevant(file.id)]: "yes" });
        }}
      />
      <ul className="ta-files" {...data({ id: `${FORM}-AttachedFilesBlock` })}>
        {Object.values(form.files).map(({ id, name }) => (
          <li key={id}>
            <b>{name}</b>
            <label className="at-choice">
              <input
                type="checkbox"
                aria-label={`Relevant file: ${name}`}
                checked={Boolean(values[relevant(id)])}
                onChange={(event) => mark(relevant(id), event.target.checked)}
              />
              Relevant file
            </label>
            <label className="at-choice">
              <input
                type="checkbox"
                aria-label={`Resume: ${name}`}
                checked={Boolean(values[isResume(id)])}
                onChange={(event) => mark(isResume(id), event.target.checked)}
              />
              Resume
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
