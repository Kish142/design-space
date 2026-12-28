import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { LOCATIONS } from "../shared/locations";
import { useMarkup } from "../shared/useMarkup";
import type { Question } from "./jobs";

interface FieldProps {
  question: Question;
  value: string;
  onChange: (value: string) => void;
}

/** The title and its box. Nothing beside a field says that its answer is missing. */
export function FieldEntry({ question, children }: { question: Question; children: ReactNode }) {
  const { cx, data } = useMarkup();
  const { path, label, required, kind } = question;
  const isGroup = kind === "yes-no" || kind === "radio";
  const Title = isGroup ? "div" : "label";
  return (
    <div
      className={cx("as-field", "ashby-application-form-field-entry")}
      role={isGroup ? "group" : undefined}
      aria-labelledby={isGroup ? `${path}-title` : undefined}
      {...data({ "data-field-path": path })}
    >
      <Title
        id={`${path}-title`}
        {...(isGroup ? {} : { htmlFor: path })}
        className={cx(
          `as-title ${required ? "is-required" : ""}`,
          "ashby-application-form-question-title",
        )}
      >
        {label}
      </Title>
      {children}
    </div>
  );
}

export function Field({ question, value, onChange }: FieldProps) {
  const { cx } = useMarkup();
  const { path, kind, options = [], required } = question;

  if (kind === "yes-no") {
    return (
      <div className={cx("as-yes-no", "ashby-application-form-input-yesno")}>
        {["Yes", "No"].map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
        {/* Follows the buttons. Ticking it alone answers nothing. */}
        <input
          type="checkbox"
          name={path}
          tabIndex={-1}
          hidden
          readOnly
          checked={value === "Yes"}
        />
      </div>
    );
  }
  if (kind === "radio") {
    return options.map((option) => (
      <label
        key={option}
        className={cx("as-choice", "ashby-application-form-input-radio-group-option")}
      >
        <input
          type="radio"
          name={path}
          checked={value === option}
          onChange={() => onChange(option)}
        />
        {option}
      </label>
    ));
  }
  if (kind === "location") {
    return <LocationField path={path} value={value} required={required} onChange={onChange} />;
  }
  if (kind === "textarea") {
    return (
      <textarea
        id={path}
        name={path}
        rows={5}
        placeholder="Type here..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  return (
    <input
      id={path}
      name={path}
      type={kind}
      aria-required={required}
      placeholder={kind === "email" ? "hello@example.com..." : "Type here..."}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

interface LocationFieldProps {
  path: string;
  value: string;
  required?: boolean;
  onChange: (value: string) => void;
}

/** A search box whose results load after a moment, at the end of the page and outside the form. */
function LocationField({ path, value, required, onChange }: LocationFieldProps) {
  const { cx, data } = useMarkup();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value);
  const [results, setResults] = useState<string[] | null>(null);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState({ top: 0, left: 0, width: 0 });
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const search = (query: string) => {
    window.clearTimeout(timer.current);
    setResults(null);
    if (!query.trim()) return;
    timer.current = window.setTimeout(() => {
      const box = inputRef.current?.getBoundingClientRect();
      if (!box) return;
      setPlace({
        top: box.bottom + window.scrollY + 4,
        left: box.left + window.scrollX,
        width: box.width,
      });
      setActive(0);
      setResults(LOCATIONS.filter((city) => city.toLowerCase().includes(query.toLowerCase())));
    }, 400);
  };

  const choose = (city: string) => {
    onChange(city);
    setText(city);
    setResults(null);
  };

  return (
    <>
      <input
        ref={inputRef}
        id={path}
        type="text"
        role="combobox"
        autoComplete="off"
        placeholder="Start typing..."
        className={cx("", "ashby-application-form-input-autocomplete")}
        aria-required={required}
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={results !== null}
        aria-controls={results ? `${path}-results` : undefined}
        aria-activedescendant={results?.[active] ? `${path}-result-${active}` : undefined}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          onChange("");
          search(event.target.value);
        }}
        onBlur={() => {
          window.clearTimeout(timer.current);
          setResults(null);
          if (!value) setText("");
        }}
        onKeyDown={(event) => {
          if (!results) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            if (results.length > 0) setActive((active + step + results.length) % results.length);
          } else if (event.key === "Enter") {
            event.preventDefault();
            if (results[active]) choose(results[active]);
          } else if (event.key === "Escape") setResults(null);
        }}
      />
      {results &&
        createPortal(
          <div {...data({ "data-floating-ui-portal": "" })}>
            <div
              id={`${path}-results`}
              role="listbox"
              aria-label="Locations"
              className={cx("as-results", "ashby-application-form-input-autocomplete-popup")}
              style={place}
            >
              {results.map((city, index) => (
                <div
                  key={city}
                  id={`${path}-result-${index}`}
                  role="option"
                  aria-selected={index === active}
                  className={cx("", "ashby-application-form-input-autocomplete-popup-result")}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(city)}
                >
                  {city}
                </div>
              ))}
              {results.length === 0 && <p>No results</p>}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
