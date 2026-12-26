import { useNavigate } from "react-router";

import { Field } from "../ats/Field";
import { PERSONAL_FIELDS, READ_FROM_RESUME, type FieldSpec } from "../ats/fields";
import { FileField } from "../ats/FileField";
import type { AtsJob } from "../ats/jobs";
import { SendErrors } from "../ats/SendState";
import { useAtsForm } from "../ats/useAtsForm";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import type { StoredFile } from "../shared/useUpload";
import { inFrame, jobPath, viewPath } from "./jobs";

/** The portal keeps an uploaded resume under a name of its own. */
function rename(file: StoredFile): StoredFile {
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 12);
  return { ...file, name: `Resume${stamp}${file.name.slice(file.name.lastIndexOf("."))}` };
}

const capitalize = (id: string) => id[0].toUpperCase() + id.slice(1);

interface CandidateFormProps {
  job: AtsJob;
  onQuestions: boolean;
}

/** "Submit Profile" sends the application only when the job asks no questions. */
export function CandidateForm({ job, onQuestions }: CandidateFormProps) {
  const navigate = useNavigate();
  const { cx, data } = useMarkup();
  const { appliedAt } = useApplication(job);
  const { profiles, settings } = useTestSite();
  const profileResume = profiles[0].resume;
  const form = useAtsForm(job, {
    site: "iCIMS-style",
    onQuiet: () => navigate(inFrame(jobPath(job))),
    startingFiles: profileResume ? { resume: profileResume } : {},
  });
  const { values, errors, files, status } = form;

  if (status === "sent") {
    return (
      <>
        <h1>{job.title}</h1>
        <p className={cx("at-notice", "iCIMS_InfoMsg")} role="status">
          Your application was submitted successfully.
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

  const fields: FieldSpec[] = onQuestions ? job.questions : PERSONAL_FIELDS;
  const isLast = onQuestions || job.questions.length === 0;

  const next = () => {
    const documents: [string, string][] = onQuestions ? [] : [["resume", "Resume"]];
    if (job.coverLetter) documents.push(["coverLetter", "Cover letter"]);
    if (!form.check(fields, documents)) return;
    if (isLast) form.submit({ resume: files.resume, coverLetter: files.coverLetter });
    else {
      form.save();
      navigate(inFrame(viewPath(job, "questions")));
    }
  };

  /** The page loads again after an upload, without what had been typed. */
  const upload = (file: StoredFile) => {
    form.save({
      values: READ_FROM_RESUME[settings.parsing],
      files: { ...files, resume: rename(file) },
    });
    window.location.reload();
  };

  return (
    <div className="at-form">
      <h1>{onQuestions ? "Job Specific Questions" : "Candidate Profile"}</h1>
      <p className="at-muted">Applying for {job.title}</p>
      {!onQuestions && (
        <>
          <FileField
            hookId="PortalProfileFields.Resume_File"
            label={files.resume ? "Replace Resume" : "Resume *"}
            error={errors.resume}
            onDone={upload}
          />
          {files.resume && <p className="ic-file">{files.resume.name}</p>}
          {job.coverLetter && (
            <>
              <FileField
                hookId="-1_PersonProfileFields.rcf2014_File"
                label="Cover letter *"
                error={errors.coverLetter}
                onDone={(file) => form.setFile("coverLetter", file)}
              />
              {files.coverLetter && <p className="ic-file">{files.coverLetter.name}</p>}
            </>
          )}
        </>
      )}
      {fields.map((field, index) => (
        <Field
          key={field.id}
          field={field}
          value={values[field.id]}
          error={errors[field.id]}
          hookId={
            onQuestions ? `rcf${3048 + index}` : `PersonProfileFields.${capitalize(field.id)}`
          }
          onChange={(value) => form.change(field.id, value)}
        />
      ))}
      <SendErrors status={status} errors={errors} />
      <div className="at-actions">
        <button
          type="button"
          className="at-button"
          disabled={status === "applying"}
          {...data({ id: onQuestions ? "quesp_form_submit_i" : "cp_form_submit_i" })}
          onClick={next}
        >
          {status === "applying" ? "Submitting" : onQuestions ? "Submit" : "Submit Profile"}
        </button>
        <button
          type="button"
          className="at-button is-plain"
          disabled={status === "applying"}
          onClick={() => {
            form.save();
            navigate(inFrame(jobPath(job)));
          }}
        >
          Finish Later
        </button>
      </div>
    </div>
  );
}
