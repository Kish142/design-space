import { ChevronDown } from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";

import { useMarkup } from "../shared/useMarkup";
import type { Question } from "./questions";

interface FieldProps {
  question: Question;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export function Field({ question, value, error, onChange }: FieldProps) {
  const { data } = useMarkup();
  const { id, hook, label, kind, options = [], required } = question;
  const common = {
    id,
    "aria-required": required,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  const name = (
    <>
      {label}
      {required && (
        <abbr title="required" className="wd-required">
          *
        </abbr>
      )}
    </>
  );

  const wrap = (content: ReactNode) => (
    <div className="wd-field" {...data({ "data-automation-id": `formField-${hook}` })}>
      {content}
      {error && (
        <p
          id={`${id}-error`}
          className="wd-error"
          {...data({ "data-automation-id": "errorMessage" })}
        >
          Error: {error}
        </p>
      )}
    </div>
  );

  if (kind === "radio") {
    return wrap(
      <fieldset>
        <legend>{name}</legend>
        {options.map((option) => (
          <label key={option} className="wd-choice">
            <input
              type="radio"
              name={id}
              value={option === "Yes" ? "true" : "false"}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
      </fieldset>,
    );
  }
  if (kind === "checkbox") {
    return wrap(
      <label className="wd-choice">
        <input
          {...common}
          type="checkbox"
          checked={value === "Yes"}
          onChange={(event) => onChange(event.target.checked ? "Yes" : "")}
        />
        <span>{name}</span>
      </label>,
    );
  }
  return wrap(
    <>
      <label id={`${id}-label`} htmlFor={id}>
        {name}
      </label>
      {kind === "text" && (
        <input
          {...common}
          type="text"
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
      {kind === "dropdown" && (
        <Dropdown attributes={common} options={options} value={value} onChange={onChange} />
      )}
      {kind === "prompt" && (
        <Prompt attributes={common} options={options} value={value} onChange={onChange} />
      )}
    </>,
  );
}

interface ListProps {
  attributes: { id: string } & Record<string, string | boolean | undefined>;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

/** The open list, and the keys that move through it and choose from it. */
function useOptionList(options: string[], onChoose: (option: string) => void) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const show = () => {
    setActive(0);
    setOpen(true);
  };
  const choose = (option: string) => {
    onChoose(option);
    setOpen(false);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) show();
      else if (options.length > 0) {
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActive((active + step + options.length) % options.length);
      }
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      if (options[active]) choose(options[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };
  return { open, active, show, choose, close: () => setOpen(false), onKeyDown };
}

function OptionList({
  id,
  options,
  active,
  value,
  onChoose,
}: {
  id: string;
  options: string[];
  active: number;
  value: string;
  onChoose: (option: string) => void;
}) {
  const { data } = useMarkup();
  return (
    <ul id={`${id}-list`} role="listbox" className="wd-list" aria-labelledby={`${id}-label`}>
      {options.map((option, index) => (
        <li
          key={option}
          id={`${id}-option-${index}`}
          role="option"
          aria-selected={option === value}
          className={index === active ? "is-active" : undefined}
          {...data({ "data-automation-id": "promptOption", "data-automation-label": option })}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChoose(option)}
        >
          {option}
        </li>
      ))}
      {options.length === 0 && <li className="wd-muted">No Items.</li>}
    </ul>
  );
}

/** A button that opens a list. There is no select element or text field to set. */
function Dropdown({ attributes, options, value, onChange }: ListProps) {
  const { id } = attributes;
  const list = useOptionList(options, onChange);
  return (
    <div className="wd-select">
      <button
        {...attributes}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={list.open}
        aria-controls={list.open ? `${id}-list` : undefined}
        aria-activedescendant={list.open ? `${id}-option-${list.active}` : undefined}
        aria-labelledby={`${id}-label ${id}`}
        onClick={list.open ? list.close : list.show}
        onBlur={list.close}
        onKeyDown={list.onKeyDown}
      >
        {value || "Select One"}
        <ChevronDown size={18} aria-hidden />
      </button>
      {list.open && (
        <OptionList
          id={id}
          options={options}
          active={list.active}
          value={value}
          onChoose={list.choose}
        />
      )}
    </div>
  );
}

/** A search box. Typed text is cleared unless an option is chosen. */
function Prompt({ attributes, options, value, onChange }: ListProps) {
  const { id } = attributes;
  const { data } = useMarkup();
  const [text, setText] = useState("");
  const visible = options.filter((option) => option.toLowerCase().includes(text.toLowerCase()));
  const list = useOptionList(visible, (option) => {
    onChange(option);
    setText("");
  });
  return (
    <div className="wd-select" {...data({ "data-automation-id": "multiselectInputContainer" })}>
      {value && (
        <span className="wd-chosen" {...data({ "data-automation-id": "selectedItem" })}>
          {value}
          <button type="button" aria-label={`Remove ${value}`} onClick={() => onChange("")}>
            ×
          </button>
        </span>
      )}
      <input
        {...attributes}
        type="text"
        role="combobox"
        autoComplete="off"
        placeholder="Search"
        aria-expanded={list.open}
        aria-controls={list.open ? `${id}-list` : undefined}
        aria-activedescendant={
          list.open && visible.length > 0 ? `${id}-option-${list.active}` : undefined
        }
        value={text}
        onClick={list.show}
        onChange={(event) => {
          setText(event.target.value);
          list.show();
        }}
        onBlur={() => {
          list.close();
          setText("");
        }}
        onKeyDown={list.onKeyDown}
      />
      {list.open && (
        <OptionList
          id={id}
          options={visible}
          active={list.active}
          value={value}
          onChoose={list.choose}
        />
      )}
    </div>
  );
}
