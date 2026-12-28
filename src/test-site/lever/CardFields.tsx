import { useState } from "react";

import { receiveFile } from "../shared/upload";
import { useMarkup } from "../shared/useMarkup";
import type { CardQuestion, Posting } from "./postings";
import { Required, type UploadedFile } from "./ResumeField";

interface CardFieldsProps {
  card: NonNullable<Posting["card"]>;
  coverLetter: UploadedFile | null;
  missingFile: boolean;
  onCoverLetter: (file: UploadedFile | null) => void;
}

export function CardFields({ card, coverLetter, missingFile, onCoverLetter }: CardFieldsProps) {
  const { cx } = useMarkup();
  return (
    <section>
      <h4>{card.title}</h4>
      <ul>
        {card.questions.map((question) => {
          const name = `cards[${card.id}][${question.field}]`;
          const isText = question.kind === "text" || question.kind === "textarea";
          return (
            <li
              key={name}
              className={cx("lv-question is-wide", "application-question custom-question")}
            >
              <div id={`${name}-label`} className={cx("lv-label", "application-label full-width")}>
                <div className={cx("", "text")}>
                  {question.label} {question.required && <Required />}
                </div>
              </div>
              <div className={cx("lv-field", "application-field full-width")}>
                {question.kind === "file" ? (
                  <CoverLetterInput
                    name={name}
                    file={coverLetter}
                    missing={missingFile}
                    onChange={onCoverLetter}
                  />
                ) : isText ? (
                  <textarea
                    name={name}
                    rows={question.kind === "text" ? 1 : 5}
                    required={question.required}
                    aria-labelledby={`${name}-label`}
                  />
                ) : question.kind === "dropdown" ? (
                  <select
                    name={name}
                    required={question.required}
                    defaultValue=""
                    aria-labelledby={`${name}-label`}
                  >
                    <option value="">Select...</option>
                    {question.options?.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <Choices name={name} question={question} />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Choices({ name, question }: { name: string; question: CardQuestion }) {
  const { cx } = useMarkup();
  const [chosen, setChosen] = useState<string | null>(null);
  const yesNo = question.kind === "yes-no";
  return (
    <ul className="lv-choices" role="group" aria-labelledby={`${name}-label`}>
      {question.options?.map((option) => (
        <li key={option}>
          <label>
            <input
              type={yesNo ? "checkbox" : "radio"}
              name={name}
              value={option}
              checked={chosen === option}
              required={question.required && (!yesNo || chosen === null)}
              onChange={(event) => setChosen(event.target.checked ? option : null)}
            />
            <span className={cx("", "application-answer-alternative")}>{option}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function CoverLetterInput({
  name,
  file,
  missing,
  onChange,
}: {
  name: string;
  file: UploadedFile | null;
  missing: boolean;
  onChange: (file: UploadedFile | null) => void;
}) {
  const { cx } = useMarkup();
  const [message, setMessage] = useState<string | null>(null);

  const upload = async (chosen: File) => {
    setMessage(null);
    onChange(null);
    try {
      const result = await receiveFile(chosen, [".pdf", ".doc", ".docx", ".rtf", ".txt"], 100);
      if (result.status === "done") onChange({ id: result.id, name: result.name });
      if (result.status === "failed") setMessage(result.message);
    } catch {
      setMessage("Your file couldn’t be uploaded. Please try again.");
    }
  };

  return (
    <>
      <label className={cx("lv-button is-outline lv-attach", "postings-btn")}>
        <span className={cx("", "filename")}>{file?.name ?? "ATTACH FILE"}</span>
        <input
          name={name}
          type="file"
          aria-labelledby={`${name}-label`}
          className={cx("", "application-file-input")}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) void upload(chosen);
            event.target.value = "";
          }}
        />
      </label>
      {(message ?? (missing && !file)) && (
        <p className="lv-error" role="alert">
          {message ?? "Please attach a file."}
        </p>
      )}
    </>
  );
}
