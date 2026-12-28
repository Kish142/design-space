import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";

import { Field } from "../ats/Field";
import { PERSONAL_FIELDS, READ_FROM_RESUME, type FieldSpec } from "../ats/fields";
import { FileField } from "../ats/FileField";
import type { AtsJob } from "../ats/jobs";
import { SendErrors } from "../ats/SendState";
import { useAtsForm, useStepReady, type AtsForm } from "../ats/useAtsForm";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { applyPath, findJob, jobPath, LIST_PATH } from "./jobs";
import { ShadowBox } from "./ShadowBox";

const EMAIL_AT = PERSONAL_FIELDS.findIndex(({ id }) => id === "email") + 1;

/** A resume fills in the email but never its repetition. */
const INFORMATION: FieldSpec[] = [
  ...PERSONAL_FIELDS.slice(0, EMAIL_AT),
  {
    id: "confirmEmail",
    label: "Confirm your email",
    kind: "email",
    required: true,
    repeats: "email",
  },
  ...PERSONAL_FIELDS.slice(EMAIL_AT),
];
const MESSAGE: FieldSpec = { id: "message", label: "Message to the Hiring Team", kind: "long" };
const CONSENT: FieldSpec = {
  id: "consent",
  label: "I agree to the processing of my data",
  kind: "checkbox",
  required: true,
};

export function SmartRecruitersApplyPage() {
  const job = findJob(useParams().publicationId);
  if (!job || job.state === "closed") return <Navigate to={LIST_PATH} replace />;
  return <ApplicationFlow key={job.id} job={job} />;
}

/** The whole form is in a shadow root, and every field in another one inside it. */
function ApplicationFlow({ job }: { job: AtsJob }) {
  const navigate = useNavigate();
  const step = useLocation().pathname.split("/publication/")[1].split("/")[1] ?? "";
  const { appliedAt } = useApplication(job);
  const form = useAtsForm(job, {
    site: "SmartRecruiters-style",
    onQuiet: () => navigate(jobPath(job)),
  });
  const { status } = form;
  const ready = useStepReady(step);

  useEffect(() => {
    document.title = "Easy apply";
  }, []);
  useEffect(() => {
    if (status === "sent") navigate(`${applyPath(job)}/success`, { replace: true });
  }, [status, job, navigate]);

  const sent = Boolean(appliedAt) && step === "success";
  return (
    <ShadowBox tag="oc-app">
      <div className="at-page sr-theme sr-form">
        <main className="at-content">
          {sent ? (
            <>
              <h1>Success</h1>
              <p role="status">Your application was successfully submitted.</p>
            </>
          ) : !ready ? (
            <p role="status">Loading</p>
          ) : (
            <Step key={step} job={job} form={form} step={step} />
          )}
        </main>
      </div>
    </ShadowBox>
  );
}

function Step({ job, form, step }: { job: AtsJob; form: AtsForm; step: string }) {
  const navigate = useNavigate();
  const { data } = useMarkup();
  const { values, errors, files, status } = form;
  const onScreening = step === "screening";
  const isLast = onScreening || job.questions.length === 0;
  const fields = [
    ...(onScreening ? job.questions : [...INFORMATION, MESSAGE]),
    ...(isLast ? [CONSENT] : []),
  ];

  const next = () => {
    if (!form.check(fields, onScreening ? [] : [["resume", "Resume"]])) return;
    if (isLast) form.submit({ resume: files.resume });
    else {
      form.save();
      navigate(`${applyPath(job)}/screening`);
    }
  };

  return (
    <div className="at-form">
      <h1>Easy apply</h1>
      <p className="at-muted">{job.title}</p>
      <h2>{onScreening ? "Preliminary questions" : "Personal information"}</h2>
      {!onScreening && <Uploads form={form} />}
      {fields.map((field) => (
        <ShadowBox key={field.id} tag={TAGS[field.kind] ?? "spl-input"} id={hookId(field)}>
          <Field
            field={field}
            value={values[field.id]}
            error={errors[field.id]}
            hookId={hookId(field)}
            onChange={(value) => form.change(field.id, value)}
          />
        </ShadowBox>
      ))}
      <SendErrors status={status} errors={errors} />
      <div className="at-actions">
        <button
          type="button"
          className="at-button"
          disabled={status === "applying"}
          {...data({ "data-test": isLast ? "footer-submit" : "footer-next" })}
          onClick={next}
        >
          {isLast ? (status === "applying" ? "Submitting" : "Submit") : "Next"}
        </button>
      </div>
    </div>
  );
}

const TAGS: Partial<Record<FieldSpec["kind"], string>> = {
  long: "spl-textarea",
  city: "spl-autocomplete",
  select: "spl-select",
  radio: "spl-radio-group",
  checkbox: "spl-checkbox",
};

const hookId = ({ id }: FieldSpec) =>
  `${id.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}-input`;

/** The first upload field is for a photo, not for the resume. */
function Uploads({ form }: { form: AtsForm }) {
  const [photo, setPhoto] = useState("");
  const parsing = useTestSite((state) => state.settings.parsing);
  const { files, errors } = form;
  return (
    <>
      <ShadowBox tag="oc-profile-image">
        <FileField
          hookId="profile-image-input"
          label="Profile photo (optional)"
          types={[".png", ".jpg", ".jpeg"]}
          onDone={({ name }) => setPhoto(name)}
        />
        {photo && <p>{photo}</p>}
      </ShadowBox>
      <ShadowBox tag="oc-resume-upload">
        <FileField
          hookId="file-input"
          label={files.resume ? "Replace resume" : "Resume *"}
          error={errors.resume}
          onDone={(file) => {
            form.setFile("resume", file);
            form.fill(READ_FROM_RESUME[parsing]);
          }}
        />
        {files.resume && <p className="sr-file">{files.resume.name}</p>}
      </ShadowBox>
    </>
  );
}
