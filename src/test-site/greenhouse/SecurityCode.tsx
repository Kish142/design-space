import { useRef } from "react";

import { useMarkup } from "../shared/useMarkup";

export const TEST_CODE = "TEST1234";

interface SecurityCodeProps {
  email: string;
  code: string;
  error: string | undefined;
  onChange: (code: string) => void;
}

/** One box for each character. The focus moves on as each one is typed. */
export function SecurityCode({ email, code, error, onChange }: SecurityCodeProps) {
  const { cx } = useMarkup();
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const characters = code.padEnd(TEST_CODE.length).slice(0, TEST_CODE.length).split("");

  const write = (index: number, text: string) => {
    const typed = text.replace(/\s/g, "").toUpperCase();
    const next = [...characters];
    if (!typed) next[index] = " ";
    [...typed].forEach((character, offset) => {
      if (index + offset < next.length) next[index + offset] = character;
    });
    onChange(next.join(""));
    boxes.current[Math.min(index + typed.length, next.length - 1)]?.focus();
  };

  return (
    <fieldset id="email-verification" className="gh-code">
      <legend>
        A verification code was sent to {email}. Enter the 8-character code to confirm you’re a
        human.
      </legend>
      <p className="gh-muted">No email is sent from this test site. The code is {TEST_CODE}.</p>
      <div>
        {characters.map((character, index) => (
          <input
            key={index}
            ref={(box) => {
              boxes.current[index] = box;
            }}
            id={`security-input-${index}`}
            type="text"
            aria-label={`Character ${index + 1}`}
            autoComplete="off"
            value={character.trim()}
            onChange={(event) => write(index, event.target.value.slice(character.trim().length))}
            onPaste={(event) => {
              event.preventDefault();
              write(index, event.clipboardData.getData("text"));
            }}
            onKeyDown={(event) => {
              if (event.key !== "Backspace") return;
              event.preventDefault();
              write(index, "");
              if (!character.trim()) boxes.current[index - 1]?.focus();
            }}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className={cx("gh-error", "helper-text--error")}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
