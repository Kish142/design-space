import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import type { FounditJob, Question } from "./jobs";
import { ProfileResume } from "./ProfileResume";

interface ApplyDialogProps {
  title: string;
  steps: NonNullable<FounditJob["steps"]>;
  onClose: () => void;
  onComplete: () => void;
}

/** The recruiter's questions. Nothing is sent until the last step is done. */
export function ApplyDialog({ title, steps, onClose, onComplete }: ApplyDialogProps) {
  const { cx } = useMarkup();
  const hasResume = useTestSite((state) => state.profiles[0].resume !== null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [incomplete, setIncomplete] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const step = steps[index];
  const isLast = index === steps.length - 1;

  const next = () => {
    const done = step === "resume" ? hasResume : step.every(({ id }) => answers[id]?.trim());
    setIncomplete(!done);
    if (!done) return;
    if (isLast) onComplete();
    else setIndex(index + 1);
  };

  return (
    <dialog
      ref={ref}
      className={cx("fi-dialog", "applyPopup")}
      aria-labelledby="fi-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header>
        <h2 id="fi-dialog-title">
          {step === "resume" ? "Check your resume" : `Questions for ${title}`}
        </h2>
        <button
          type="button"
          className={cx("fi-icon-button", "popupClose")}
          aria-label="Close"
          onClick={onClose}
        >
          <X size={20} aria-hidden />
        </button>
      </header>
      {steps.length > 1 && (
        <p className="fi-muted">
          Step {index + 1} of {steps.length}
        </p>
      )}
      {step === "resume" ? (
        <ProfileResume onBusy={setBusy} />
      ) : (
        step.map((question) => (
          <QuestionField
            key={question.id}
            question={question}
            value={answers[question.id] ?? ""}
            onChange={(value) => {
              setIncomplete(false);
              setAnswers({ ...answers, [question.id]: value });
            }}
          />
        ))
      )}
      {incomplete && (
        <p className="fi-error" role="alert">
          {step === "resume" ? "Add a resume to continue." : "Answer every question to continue."}
        </p>
      )}
      <button type="button" className="fi-button" disabled={busy} onClick={next}>
        {isLast ? "Submit" : "Next"}
      </button>
    </dialog>
  );
}

interface QuestionFieldProps {
  question: Question;
  value: string;
  onChange: (value: string) => void;
}

function QuestionField({ question, value, onChange }: QuestionFieldProps) {
  const { id, label, kind, options = [] } = question;
  if (kind === "radio") {
    return (
      <fieldset className="fi-field">
        <legend>{label}</legend>
        {options.map((option) => (
          <label key={option} className="fi-choice">
            <input
              type="radio"
              name={id}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
      </fieldset>
    );
  }
  return (
    <div className="fi-field">
      <label htmlFor={id}>{label}</label>
      {kind === "select" ? (
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">Select</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={kind}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}
