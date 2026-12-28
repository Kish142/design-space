import { Combobox } from "../shared/Combobox";
import { useMarkup } from "../shared/useMarkup";
import type { FieldSpec } from "./fields";
import "./fields.css";

interface FieldProps {
  field: FieldSpec;
  value: string | undefined;
  error?: string;
  /** The ID and name the real form gives this field. */
  hookId: string;
  onChange: (value: string) => void;
}

export function Field({ field, value = "", error, hookId, onChange }: FieldProps) {
  const { data } = useMarkup();
  const { label, kind, options = [], required } = field;
  const { id = `field-${field.id}` } = data({ id: hookId });
  const text = `${label}${required ? " *" : ""}`;
  const errorText = error && (
    <p id={`${id}-error`} className="at-error">
      {error}
    </p>
  );

  if (kind === "radio") {
    return (
      <fieldset className="at-field" aria-describedby={error && `${id}-error`}>
        <legend>{text}</legend>
        {options.map((option) => (
          <label key={option} className="at-choice">
            <input
              type="radio"
              name={id}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
        {errorText}
      </fieldset>
    );
  }
  if (kind === "checkbox") {
    return (
      <div className="at-field">
        <label className="at-choice">
          <input
            id={id}
            type="checkbox"
            checked={value === "yes"}
            aria-describedby={error && `${id}-error`}
            onChange={(event) => onChange(event.target.checked ? "yes" : "")}
          />
          {text}
        </label>
        {errorText}
      </div>
    );
  }

  const shared = {
    id,
    name: id,
    value,
    "aria-required": required,
    "aria-invalid": Boolean(error),
    "aria-describedby": error && `${id}-error`,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  return (
    <div className="at-field">
      <label id={`${id}-label`} htmlFor={id}>
        {text}
      </label>
      {kind === "city" ? (
        <Combobox
          id={id}
          options={options}
          value={value}
          required={required}
          invalid={Boolean(error)}
          searchOnly
          onChange={onChange}
        />
      ) : kind === "select" ? (
        <select {...shared}>
          <option value="">Select</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : kind === "long" ? (
        <textarea rows={4} {...shared} />
      ) : (
        <input type={kind} autoComplete="off" {...shared} />
      )}
      {errorText}
    </div>
  );
}
