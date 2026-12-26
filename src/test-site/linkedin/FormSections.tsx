import { FileText } from "lucide-react";
import { useState } from "react";

import { formatSize, timeAgo } from "../shared/format";
import type { StoredResume } from "../shared/store";
import { RESUME_TYPES } from "../shared/upload";
import type { UploadField, UploadState } from "./EasyApplyDialog";
import { FIELDS, type FormField } from "./form-fields";
import type { FormSection, TestJob } from "./jobs";
import { useMarkup } from "../shared/useMarkup";

interface FormSectionsProps {
  job: TestJob;
  sections: FormSection[];
  values: Record<string, string>;
  errors: Record<string, string>;
  resumes: StoredResume[];
  resume: StoredResume | null;
  coverLetter: StoredResume | null;
  uploads: Record<UploadField, UploadState>;
  onValue: (name: string, value: string) => void;
  onSelectResume: (id: string) => void;
  onUpload: (field: UploadField, file: File) => void;
  onEdit: (screen: number) => void;
}

const TITLES: Partial<Record<FormSection, string>> = {
  contact: "Contact info",
  questions: "Additional questions",
};

export function FormSections(props: FormSectionsProps) {
  return props.sections.map((section) => {
    const fields = FIELDS[section];
    if (fields) {
      return (
        <section key={section} className="ln-section">
          <h3>{TITLES[section]}</h3>
          {fields.map((field) => (
            <Field
              key={field.name}
              field={field}
              value={props.values[field.name] ?? ""}
              error={props.errors[field.name]}
              onValue={props.onValue}
            />
          ))}
        </section>
      );
    }
    if (section === "photo") return <PhotoSection key={section} />;
    if (section === "resume") return <ResumeSection key={section} {...props} />;
    if (section === "cover-letter") return <CoverLetterSection key={section} {...props} />;
    return <ReviewSection key={section} {...props} />;
  });
}

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  const { cx } = useMarkup();
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className={cx("ln-field-error", "artdeco-inline-feedback artdeco-inline-feedback--error")}
    >
      <span className={cx("", "artdeco-inline-feedback__message")}>{message}</span>
    </p>
  );
}

interface FieldProps {
  field: FormField;
  value: string;
  error: string | undefined;
  onValue: (name: string, value: string) => void;
}

function Field({ field, value, error, onValue }: FieldProps) {
  const { cx } = useMarkup();
  const id = `apply-${field.name}`;
  const label = field.optional ? `${field.label} (optional)` : field.label;
  const shared = {
    id,
    name: field.name,
    value,
    required: !field.optional,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };

  if (field.kind === "radio") {
    return (
      <fieldset className={cx("ln-field", "fb-dash-form-element")}>
        <legend>{label}</legend>
        {field.options?.map((option) => (
          <label key={option} className="ln-radio">
            <input
              type="radio"
              name={field.name}
              value={option}
              checked={value === option}
              onChange={() => onValue(field.name, option)}
            />
            {option}
          </label>
        ))}
        <FieldError id={`${id}-error`} message={error} />
      </fieldset>
    );
  }

  return (
    <div className={cx("ln-field", "fb-dash-form-element")}>
      <label htmlFor={id}>{label}</label>
      {field.kind === "select" ? (
        <select {...shared} onChange={(event) => onValue(field.name, event.target.value)}>
          <option value="">Select an option</option>
          {field.options?.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : field.kind === "textarea" ? (
        <textarea
          {...shared}
          rows={3}
          onChange={(event) => onValue(field.name, event.target.value)}
        />
      ) : (
        <input
          {...shared}
          type={field.kind === "tel" ? "tel" : "text"}
          inputMode={field.kind === "number" ? "numeric" : undefined}
          onChange={(event) => onValue(field.name, event.target.value)}
        />
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function UploadButton({
  field,
  label,
  state,
  onUpload,
}: {
  field: UploadField;
  label: string;
  state: UploadState;
  onUpload: FormSectionsProps["onUpload"];
}) {
  const { cx } = useMarkup();
  const id = `apply-file-${field}`;
  const busy = state === "uploading";
  return (
    <div className={cx("ln-upload", "js-jobs-document-upload__container")}>
      <input
        id={id}
        type="file"
        name="file"
        accept={RESUME_TYPES.join(",")}
        className={cx("ln-visually-hidden", "jobs-document-upload__input")}
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onUpload(field, file);
          event.target.value = "";
        }}
      />
      <label
        htmlFor={id}
        className={cx("ln-button ln-upload__button", "jobs-document-upload__upload-button")}
      >
        {busy ? "Uploading…" : label}
      </label>
      <span className="ln-muted">DOC, DOCX, PDF (2 MB)</span>
      {typeof state === "object" && <FieldError id={`${id}-error`} message={state.error} />}
    </div>
  );
}

function ResumeSection({
  resumes,
  resume,
  errors,
  uploads,
  onSelectResume,
  onUpload,
}: FormSectionsProps) {
  const { cx } = useMarkup();
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? resumes : resumes.slice(0, 3);
  const hiddenCount = resumes.length - visible.length;

  return (
    <section className={cx("ln-section", "jobs-document-upload-redesign")}>
      <h3>Resume</h3>
      <p className="ln-muted">Be sure to include an updated resume</p>
      {visible.map((item) => {
        const selected = item.id === resume?.id;
        return (
          <label
            key={item.id}
            className={cx(
              `ln-resume ${selected ? "is-selected" : ""}`,
              `jobs-document-upload-redesign-card__container ${
                selected ? "jobs-document-upload-redesign-card__container--selected" : ""
              }`,
            )}
          >
            <span className="ln-resume__type" aria-hidden>
              {item.name.split(".").pop()?.toUpperCase()}
            </span>
            <span className="ln-resume__text">
              <strong className={cx("", "jobs-document-upload-redesign-card__file-name")}>
                {item.name}
              </strong>
              <span className="ln-muted">
                {formatSize(item.size)} · Last used {timeAgo(item.usedAt)}
              </span>
            </span>
            <input
              type="radio"
              name="resume"
              aria-label={`Select resume ${item.name}`}
              checked={selected}
              onChange={() => onSelectResume(item.id)}
            />
          </label>
        );
      })}
      {hiddenCount > 0 && (
        <button type="button" className="ln-link" onClick={() => setShowAll(true)}>
          Show {hiddenCount} more {hiddenCount === 1 ? "resume" : "resumes"}
        </button>
      )}
      <UploadButton
        field="resume"
        label="Upload resume"
        state={uploads.resume}
        onUpload={onUpload}
      />
      <FieldError id="apply-resume-error" message={errors.resume} />
    </section>
  );
}

function CoverLetterSection({ coverLetter, uploads, onUpload }: FormSectionsProps) {
  return (
    <section className="ln-section">
      <h3>Cover letter (optional)</h3>
      {coverLetter && (
        <p className="ln-file">
          <FileText size={18} aria-hidden /> {coverLetter.name}
        </p>
      )}
      <UploadButton
        field="cover-letter"
        label="Upload cover letter"
        state={uploads["cover-letter"]}
        onUpload={onUpload}
      />
    </section>
  );
}

/** Only here to check that a resume is never placed in the wrong upload field. */
function PhotoSection() {
  const [name, setName] = useState<string | null>(null);
  return (
    <section className="ln-section">
      <h3>Photo (optional)</h3>
      <div className="ln-upload">
        <input
          id="apply-file-photo"
          type="file"
          name="file"
          accept="image/png,image/jpeg"
          className="ln-visually-hidden"
          onChange={(event) => setName(event.target.files?.[0]?.name ?? null)}
        />
        <label htmlFor="apply-file-photo" className="ln-button ln-upload__button">
          Upload photo
        </label>
        <span className="ln-muted">JPG or PNG</span>
      </div>
      {name && <p className="ln-file">{name}</p>}
    </section>
  );
}

function ReviewSection({ job, values, resume, coverLetter, onEdit }: FormSectionsProps) {
  const { cx } = useMarkup();
  return (
    <>
      <h3>Review your application</h3>
      <p className="ln-muted">The employer will also receive a copy of your profile.</p>
      {job.screens.slice(0, -1).map((sections, screen) => (
        <section key={sections.join()} className="ln-section ln-review">
          <button
            type="button"
            className="ln-link"
            aria-label={`Edit step ${screen + 1}`}
            onClick={() => onEdit(screen)}
          >
            Edit
          </button>
          {sections.map((section) => (
            <dl key={section}>
              {FIELDS[section]?.map((field) => (
                <div key={field.name}>
                  <dt>{field.label}</dt>
                  <dd>{values[field.name] || "Not answered"}</dd>
                </div>
              ))}
              {section === "resume" && (
                <div>
                  <dt>Resume</dt>
                  <dd className={cx("", "jobs-document-upload-redesign-card__file-name")}>
                    {resume?.name ?? "None"}
                  </dd>
                </div>
              )}
              {section === "cover-letter" && (
                <div>
                  <dt>Cover letter</dt>
                  <dd>{coverLetter?.name ?? "None"}</dd>
                </div>
              )}
            </dl>
          ))}
        </section>
      ))}
    </>
  );
}
