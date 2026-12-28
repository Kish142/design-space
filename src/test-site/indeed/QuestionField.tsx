import { useMarkup } from "../shared/useMarkup";
import { useUpload, type StoredFile } from "../shared/useUpload";
import type { Question } from "./jobs";
import { FILE_TYPES } from "./steps";

interface QuestionFieldProps {
  question: Question;
  value: string;
  file: StoredFile | null;
  error?: string;
  onChange: (value: string) => void;
  onFile: (file: StoredFile) => void;
  onBusy: (busy: boolean) => void;
}

export function QuestionField(props: QuestionFieldProps) {
  const { question, value, file, error, onChange, onFile, onBusy } = props;
  const { data } = useMarkup();
  const { name, label, kind, options = [], required } = question;
  const id = `input-${name}`;
  const common = {
    id,
    name,
    "aria-required": required,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  const title = (
    <>
      {label}
      {required && (
        <span aria-hidden {...data({ "data-testid": `${id}-label-asterisk` })}>
          {" *"}
        </span>
      )}
    </>
  );
  const message = error && (
    <p id={`${id}-error`} className="in-error" role="alert">
      {error}
    </p>
  );

  if (kind === "radio") {
    return (
      <fieldset
        name={name}
        className="in-field"
        aria-describedby={common["aria-describedby"]}
        {...data({ "data-testid": id })}
      >
        <legend {...data({ "data-testid": `${id}-label` })}>{title}</legend>
        {options.map((option, index) => (
          <label key={option} htmlFor={`${id}-${index}`} className="in-choice">
            <input
              id={`${id}-${index}`}
              type="radio"
              name={name}
              value={index + 1}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
        {message}
      </fieldset>
    );
  }

  return (
    <div className="in-field" {...data({ "data-testid": id })}>
      <label htmlFor={id} {...data({ "data-testid": `${id}-label` })}>
        {title}
      </label>
      {(kind === "text" || kind === "number") && (
        <input
          {...common}
          type={kind}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {kind === "textarea" && (
        <textarea
          {...common}
          rows={4}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {kind === "select" && (
        <select {...common} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">Select an option</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      )}
      {kind === "file" && (
        <FileAnswer attributes={common} file={file} onFile={onFile} onBusy={onBusy} />
      )}
      {message}
    </div>
  );
}

interface FileAnswerProps {
  attributes: { id: string; name: string };
  file: StoredFile | null;
  onFile: (file: StoredFile) => void;
  onBusy: (busy: boolean) => void;
}

function FileAnswer({ attributes, file, onFile, onBusy }: FileAnswerProps) {
  const { message, upload } = useUpload({
    types: FILE_TYPES,
    maxMegabytes: 5,
    onDone: onFile,
    onBusy,
  });
  return (
    <>
      <input
        {...attributes}
        type="file"
        accept={FILE_TYPES.join(",")}
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          if (chosen) void upload(chosen);
          event.target.value = "";
        }}
      />
      {(message || file) && <p role="status">{message || file?.name}</p>}
    </>
  );
}
