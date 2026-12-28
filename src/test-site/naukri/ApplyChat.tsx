import { X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { useMarkup } from "../shared/useMarkup";
import type { RecruiterQuestion } from "./jobs";

interface ApplyChatProps {
  questions: RecruiterQuestion[];
  onClose: () => void;
  /** Called a moment after the last answer. Closing the chat before then sends nothing. */
  onComplete: () => void;
}

interface Message {
  from: "bot" | "user";
  text: string;
}

const GREETING =
  "Hi Test, thank you for showing interest. Kindly answer all the recruiter’s questions to successfully apply for the job.";

function findProblem(question: RecruiterQuestion, answer: string): string | null {
  if (question.kind === "number" && !/^\d{1,2}(\.\d{1,2})?$/.test(answer)) {
    return "Please enter a valid number.";
  }
  if (question.kind === "date" && !/^\d{2}\/\d{2}\/\d{4}$/.test(answer)) {
    return "Please enter the date as DD/MM/YYYY.";
  }
  return null;
}

export function ApplyChat({ questions, onClose, onComplete }: ApplyChatProps) {
  const { cx, data } = useMarkup();
  const [index, setIndex] = useState(0);
  const [messages, setMessages] = useState<Message[]>([{ from: "bot", text: GREETING }]);
  const [typing, setTyping] = useState(true);
  const [answer, setAnswer] = useState<string[]>([]);
  const textRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLLIElement>(null);

  const question = questions.at(index);
  const finished = !question && !typing;

  const askNext = useEffectEvent(() => {
    setTyping(false);
    setMessages((current) => [
      ...current,
      { from: "bot", text: question?.text ?? "Thank you for your responses." },
    ]);
  });
  const complete = useEffectEvent(onComplete);
  const close = useEffectEvent(onClose);

  // On the document, because sending an answer removes the focused control.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!typing) return;
    const timer = window.setTimeout(() => askNext(), 800);
    return () => window.clearTimeout(timer);
  }, [typing]);

  useEffect(() => {
    if (!finished) return;
    const timer = window.setTimeout(() => complete(), 2500);
    return () => window.clearTimeout(timer);
  }, [finished]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, typing]);

  const send = (values: string[]) => {
    const text = values.join(", ").trim();
    if (!question || typing || !text) return;
    if (textRef.current) textRef.current.textContent = "";
    setAnswer([]);

    const problem = findProblem(question, text);
    if (problem) {
      setMessages([...messages, { from: "user", text }, { from: "bot", text: problem }]);
      return;
    }
    setMessages([...messages, { from: "user", text }]);
    setIndex(index + 1);
    setTyping(true);
  };

  const isText = question && ["number", "text", "date"].includes(question.kind);

  return (
    <div className={cx("nk-chat-backdrop", "chatbot_DrawerContentWrapper")}>
      <section
        className={cx("nk-chat", "chatbot_Drawer chatbot_MessageContainer")}
        role="dialog"
        aria-label="Recruiter’s questions"
      >
        <header>
          <strong>Recruiter’s questions</strong>
          <button
            type="button"
            autoFocus
            className={cx("nk-icon-button", "crossIcon")}
            aria-label="Close questions"
            onClick={onClose}
          >
            <X size={20} aria-hidden />
          </button>
        </header>
        <ul {...data({ id: "chatList_test" })} aria-live="polite">
          {messages.map((message, position) => (
            <li
              key={position}
              className={
                message.from === "bot" ? cx("is-bot", "botItem") : cx("is-user", "userItem")
              }
            >
              <div
                className={message.from === "bot" ? cx("", "botMsg msg") : cx("", "userMsg msg")}
              >
                <span>{message.text}</span>
              </div>
            </li>
          ))}
          <li ref={endRef} className="nk-typing">
            {typing && "Typing…"}
          </li>
        </ul>

        {question && !typing && (
          <div className={cx("nk-chat__answer", "chatbot_InputContainer")}>
            {question.kind === "chips" && (
              <div className={cx("nk-chat__chips", "chipsContainer")}>
                {question.options?.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={cx("", "chatbot_Chip")}
                    onClick={() => send([option])}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
            {(question.kind === "radio" || question.kind === "checkbox") &&
              question.options?.map((option) => {
                const single = question.kind === "radio";
                return (
                  <div
                    key={option}
                    className={cx("nk-chat__option", single ? "ssrc__radio-btn-container" : "mcc")}
                  >
                    <input
                      id={`answer-${option}`}
                      type={question.kind}
                      name={`question-${index}`}
                      value={option}
                      className={cx("", single ? "ssrc__radio" : "mcc__checkbox")}
                      checked={answer.includes(option)}
                      onChange={() =>
                        setAnswer(
                          single
                            ? [option]
                            : answer.includes(option)
                              ? answer.filter((item) => item !== option)
                              : [...answer, option],
                        )
                      }
                    />
                    <label
                      htmlFor={`answer-${option}`}
                      className={cx("", single ? "ssrc__label" : "mcc__label")}
                    >
                      {option}
                    </label>
                  </div>
                );
              })}
            {isText && (
              <div
                key={index}
                ref={textRef}
                className={cx("nk-chat__text", "textArea")}
                role="textbox"
                tabIndex={0}
                aria-label="Your answer"
                contentEditable
                suppressContentEditableWarning
                data-placeholder={question.kind === "date" ? "DD/MM/YYYY" : "Type message here..."}
                onInput={(event) => setAnswer([event.currentTarget.textContent])}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  send(answer);
                }}
              />
            )}
            {question.kind !== "chips" && (
              // A div on the real site too, so readers that only look for buttons miss it.
              <div
                className={cx("nk-chat__save", "sendMsg")}
                role="button"
                tabIndex={0}
                aria-disabled={answer.join("").trim() === ""}
                onClick={() => send(answer)}
                onKeyDown={(event) => event.key === "Enter" && send(answer)}
              >
                Save
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
