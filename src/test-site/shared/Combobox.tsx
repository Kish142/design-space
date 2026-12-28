import { ChevronDown } from "lucide-react";
import { useState } from "react";

import "./combobox.css";
import { useMarkup } from "./useMarkup";

export const SEPARATOR = "; ";

interface ComboboxProps {
  id: string;
  options: string[];
  /** The chosen options, joined with SEPARATOR when there can be several. */
  value: string;
  multiple?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** Options appear only after typing, like a location search. */
  searchOnly?: boolean;
  onChange: (value: string) => void;
}

/** A typed dropdown. Setting the input's text alone selects nothing, as on the real form. */
export function Combobox(props: ComboboxProps) {
  const { id, options, value, multiple, required, invalid, searchOnly, onChange } = props;
  const { cx } = useMarkup();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);

  const chosen = value ? value.split(SEPARATOR) : [];
  const visible =
    searchOnly && !text
      ? []
      : options.filter(
          (option) =>
            option.toLowerCase().includes(text.toLowerCase()) &&
            !(multiple && chosen.includes(option)),
        );

  const choose = (option: string) => {
    onChange(multiple ? [...chosen, option].join(SEPARATOR) : option);
    setText("");
    setActive(0);
    setOpen(false);
  };

  return (
    <div className={cx("select-box", "select__container")}>
      <div className={cx("select-box__control", "select__control")}>
        {multiple
          ? chosen.map((option) => (
              <span key={option} className={cx("select-box__tag", "select__multi-value")}>
                {option}
                <button
                  type="button"
                  aria-label={`Remove ${option}`}
                  onClick={() => onChange(chosen.filter((item) => item !== option).join(SEPARATOR))}
                >
                  ×
                </button>
              </span>
            ))
          : value &&
            !text && (
              <span className={cx("select-box__value", "select__single-value")}>{value}</span>
            )}
        {chosen.length === 0 && !text && (
          <span className={cx("select-box__value select-box__hint", "select__placeholder")}>
            {searchOnly ? "Start typing..." : "Select..."}
          </span>
        )}
        <input
          id={id}
          className={cx("", "select__input")}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? `${id}-listbox` : undefined}
          aria-activedescendant={open && visible[active] ? `${id}-option-${active}` : undefined}
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-error`}
          aria-invalid={invalid}
          aria-required={required}
          value={text}
          onClick={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setText("");
          }}
          onChange={(event) => {
            setText(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              if (!open) setOpen(true);
              else if (visible.length > 0) {
                const step = event.key === "ArrowDown" ? 1 : -1;
                setActive((active + step + visible.length) % visible.length);
              }
            } else if (event.key === "Enter" && open) {
              event.preventDefault();
              if (visible[active]) choose(visible[active]);
            } else if (event.key === "Escape" && open) {
              // Closes the options only, not a dialog around them.
              event.preventDefault();
              setOpen(false);
            }
          }}
        />
        <ChevronDown size={18} aria-hidden />
      </div>
      {open && (
        <div className={cx("select-box__menu", "select__menu")} id={`${id}-listbox`} role="listbox">
          {visible.map((option, index) => (
            <div
              key={option}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={chosen.includes(option)}
              className={cx(index === active ? "is-active" : "", "select__option")}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(option)}
            >
              {option}
            </div>
          ))}
          {visible.length === 0 && (
            <p className="select-box__hint">{searchOnly && !text ? "Type a city" : "No options"}</p>
          )}
        </div>
      )}
    </div>
  );
}
