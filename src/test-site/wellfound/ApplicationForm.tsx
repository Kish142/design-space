import { useState, type FormEvent } from "react";

import { Combobox } from "../shared/Combobox";
import { LOCATIONS } from "../shared/locations";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import type { Question, WellfoundJob } from "./jobs";

interface ApplicationFormProps {
  job: WellfoundJob;
  submitLabel: string;
  /** The data-test value of the submit button. */
  submitHook: string;
  sending: boolean;
  error: string;
  onSend: () => void;
  onCancel?: () => void;
}

/** It has no upload field. The profile's resume goes with every application. */
export function ApplicationForm(props: ApplicationFormProps) {
  const { job, submitLabel, submitHook, sending, error, onSend, onCancel } = props;
  const { data } = useMarkup();
  const setApplication = useTestSite((state) => state.setApplication);
  // The site keeps what was typed when the page is left.
  const values = useTestSite((state) => state.applications[job.id]?.draft?.values) ?? {};
  const [current, setCurrent] = useState("");
  const [relocate, setRelocate] = useState("");

  const change = (name: string, value: string) =>
    setApplication(job.id, {
      draft: { screen: 0, values: { ...values, [name]: value }, resumeId: null },
    });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSend();
  };

  return (
    <form className="wf-form" onSubmit={submit}>
      <h2>Your application</h2>
      {job.warning && (
        <p className="wf-notice">
          <b>Improve your odds</b> {job.warning}
        </p>
      )}
      {job.asksLocation && (
        <div className="wf-form">
          <p className="wf-notice is-error">
            This job does not support the locations on your profile
          </p>
          <div className="wf-field">
            <label id="current-location-label" htmlFor="current-location">
              I am currently in…
            </label>
            <Combobox
              id="current-location"
              options={LOCATIONS}
              value={current}
              required
              onChange={setCurrent}
            />
          </div>
          <div className="wf-field">
            <label id="relocate-location-label" htmlFor="relocate-location">
              I can relocate to…
            </label>
            <Combobox
              id="relocate-location"
              options={LOCATIONS.filter((city) => city.startsWith(job.location))}
              value={relocate}
              required
              onChange={setRelocate}
            />
          </div>
        </div>
      )}
      {job.questions?.map((question) => (
        <QuestionField
          key={question.id}
          question={question}
          value={values[question.id] ?? ""}
          onChange={(value) => change(question.id, value)}
        />
      ))}
      {job.note && (
        <div className="wf-field">
          <label htmlFor="userNote">
            Cover letter{job.note === "required" ? "*" : " (optional)"}
          </label>
          <textarea
            id="userNote"
            name="userNote"
            rows={5}
            placeholder={`Write a note to ${job.company}.`}
            required={job.note === "required"}
            value={values.userNote ?? ""}
            onChange={(event) => change("userNote", event.target.value)}
          />
        </div>
      )}
      {error && (
        <p className="wf-notice is-error" role="alert">
          {error}
        </p>
      )}
      <div className="wf-actions">
        <button
          type="submit"
          className="wf-button"
          disabled={sending || (job.asksLocation && !(current && relocate))}
          {...data({ "data-test": submitHook })}
        >
          {sending ? "Sending" : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="wf-button is-plain"
            disabled={sending}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

interface QuestionFieldProps {
  question: Question;
  value: string;
  onChange: (value: string) => void;
}

function QuestionField({ question, value, onChange }: QuestionFieldProps) {
  const { data } = useMarkup();
  const { label, kind, options = [], required } = question;
  const name = `customQuestionAnswers[${question.id}][answer]`;
  const text = `${label}${required ? "*" : ""}`;

  if (kind === "radio") {
    return (
      <fieldset
        className="wf-field"
        {...data({ "data-test": `RadioGroup-customQuestionAnswers[${question.id}]` })}
      >
        <legend>{text}</legend>
        {options.map((option) => (
          <label key={option} className="wf-choice">
            <input
              type="radio"
              name={name}
              required={required}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
      </fieldset>
    );
  }
  const field = {
    id: name,
    name,
    value,
    required,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  return (
    <div className="wf-field">
      <label htmlFor={name}>{text}</label>
      {kind === "long" ? <textarea rows={4} {...field} /> : <input type="text" {...field} />}
    </div>
  );
}
