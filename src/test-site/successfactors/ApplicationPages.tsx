import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";

import { Field } from "../ats/Field";
import { ACCOUNT_VALUES, PERSONAL_FIELDS, type FieldSpec } from "../ats/fields";
import { FileField } from "../ats/FileField";
import { SignIn } from "../ats/Frame";
import type { AtsJob } from "../ats/jobs";
import { MyApplications } from "../ats/MyApplications";
import { SendErrors } from "../ats/SendState";
import { useAtsForm, type AtsForm } from "../ats/useAtsForm";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import {
  applyPath,
  findRequisition,
  jobPath,
  LIST_PATH,
  requisitionId,
  SUCCESSFACTORS_JOBS,
} from "./jobs";
import { SiteFrame } from "./SiteFrame";

const SIGN_IN = "Career Opportunities: Sign In";
const DOCUMENTS = "My Documents";
const PROFILE = "Profile Information";
const QUESTIONS = "Job-Specific Information";

/** The form. It names the job, but not the company or anything of the description. */
export function SuccessFactorsApplyPage() {
  const [params] = useSearchParams();
  const job = findRequisition(params.get("career_job_req_id"));
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");

  if (!job || job.state === "closed") return <Navigate to={LIST_PATH} replace />;
  return (
    <SiteFrame title={signedIn ? "Career Opportunities" : SIGN_IN}>
      {signedIn ? <Application key={job.id} job={job} /> : <SignIn heading={SIGN_IN} />}
    </SiteFrame>
  );
}

function Application({ job }: { job: AtsJob }) {
  const navigate = useNavigate();
  const { appliedAt } = useApplication(job);
  const profileResume = useTestSite((state) => state.profiles[0].resume);
  const form = useAtsForm(job, {
    site: "SuccessFactors-style",
    onQuiet: () => navigate(LIST_PATH),
    startingValues: ACCOUNT_VALUES,
    startingFiles: profileResume ? { resume: profileResume } : {},
  });

  if (form.status === "sent") {
    return (
      <div role="status">
        <h1>Your application has been sent. Thank you!</h1>
      </div>
    );
  }
  if (appliedAt) {
    return (
      <>
        <h1>{job.title}</h1>
        <p className="at-notice">
          You applied for this job on {new Date(appliedAt).toLocaleDateString()}.
        </p>
      </>
    );
  }
  return <Sections job={job} form={form} />;
}

/** Only the documents are open at first. The other sections' fields aren't in the page yet. */
function Sections({ job, form }: { job: AtsJob; form: AtsForm }) {
  const { data } = useMarkup();
  const { files, errors, status } = form;
  const [open, setOpen] = useState([DOCUMENTS]);
  const [saved, setSaved] = useState(false);
  // The real form numbers its fields anew each time it is opened.
  const [firstNumber] = useState(() => 40 + Math.floor(Math.random() * 60));

  const sections: { title: string; fields: FieldSpec[] }[] = [
    { title: DOCUMENTS, fields: [] },
    { title: PROFILE, fields: PERSONAL_FIELDS },
    ...(job.questions.length > 0 ? [{ title: QUESTIONS, fields: job.questions }] : []),
  ];
  const allFields = sections.flatMap(({ fields }) => fields);
  const all = sections.map(({ title }) => title);

  const send = () => {
    setSaved(false);
    const documents: [string, string][] = [["resume", "Resume/CV"]];
    if (job.coverLetter) documents.push(["coverLetter", "Cover Letter"]);
    if (form.check(allFields, documents)) {
      form.submit({ resume: files.resume, coverLetter: files.coverLetter });
    } else setOpen(all);
  };

  return (
    <div className="at-form">
      <h1>
        {job.title} ({requisitionId(job)})
      </h1>
      <button
        type="button"
        className="sf-expand"
        {...data({ id: `${firstNumber}_expandAllSections` })}
        onClick={() => setOpen(all)}
      >
        Expand all sections
      </button>
      {sections.map(({ title, fields }) => (
        <section key={title} className="sf-section">
          <h2>
            <button
              type="button"
              aria-expanded={open.includes(title)}
              onClick={() =>
                setOpen(
                  open.includes(title) ? open.filter((name) => name !== title) : [...open, title],
                )
              }
            >
              {title}
            </button>
          </h2>
          {open.includes(title) && (
            <div className="sf-section-content">
              {title === DOCUMENTS && (
                <>
                  <DocumentSlot form={form} field="resume" label="Resume/CV" required />
                  <DocumentSlot
                    form={form}
                    field="coverLetter"
                    label="Cover Letter"
                    required={job.coverLetter}
                  />
                </>
              )}
              {fields.map((field) => (
                <Field
                  key={field.id}
                  field={field}
                  value={form.values[field.id]}
                  error={errors[field.id]}
                  hookId={`${firstNumber + allFields.indexOf(field) * 3 + 1}:_txtFld`}
                  onChange={(value) => form.change(field.id, value)}
                />
              ))}
            </div>
          )}
        </section>
      ))}
      <SendErrors status={status} errors={errors} />
      {saved && <p role="status">Your application was saved. It hasn’t been sent.</p>}
      <div className="at-actions">
        <button
          type="button"
          className="at-button is-plain"
          disabled={status === "applying"}
          onClick={() => {
            form.save();
            setSaved(true);
          }}
        >
          Save
        </button>
        <button
          type="button"
          className="at-button"
          disabled={status === "applying"}
          {...data({ id: `${firstNumber}_submitBtn` })}
          onClick={send}
        >
          {status === "applying" ? "Applying" : "Apply"}
        </button>
      </div>
    </div>
  );
}

interface DocumentSlotProps {
  form: AtsForm;
  field: "resume" | "coverLetter";
  label: string;
  required?: boolean;
}

/** The upload field comes into the page only when the slot's button is pressed. */
function DocumentSlot({ form, field, label, required }: DocumentSlotProps) {
  const { cx } = useMarkup();
  const [open, setOpen] = useState(false);
  const file = form.files[field];
  const error = form.errors[field];

  return (
    <div className={cx("sf-document", "RCMFormField attachmentField")}>
      <b>
        {label}
        {required && " *"}
      </b>
      {file && <span className={cx("", "attachWrapper")}>{file.name}</span>}
      <button
        type="button"
        className="at-button is-plain"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {file ? `Replace ${label}` : `Add ${label}`}
      </button>
      {error && <p className="at-error">{error}</p>}
      {open && (
        <div
          className={cx("sf-popup", "RCMV12AttachmentPopUpContent")}
          role="dialog"
          aria-label={`Upload ${label}`}
        >
          <FileField
            hookId={`${field}_fileUpload`}
            label="Upload from my computer"
            onDone={(uploaded) => {
              form.setFile(field, uploaded);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

export function SuccessFactorsAppliedPage() {
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");
  return (
    <SiteFrame title={signedIn ? "Jobs Applied" : SIGN_IN}>
      {signedIn ? (
        <>
          <h1>Jobs Applied</h1>
          <MyApplications
            jobs={SUCCESSFACTORS_JOBS}
            sentLabel="Application submitted"
            draftLabel="Saved, not submitted"
            jobPath={jobPath}
            applyPath={applyPath}
          />
        </>
      ) : (
        <SignIn heading={SIGN_IN} />
      )}
    </SiteFrame>
  );
}
