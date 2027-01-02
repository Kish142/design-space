import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Check as Tick, ChevronRight, Clock, X } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { checkForStep, isAnswered, isRight, scoreTopics } from "../data/checks";
import type { Check, TopicScore } from "../data/checks";
import { lower } from "../data/dates";
import { levelOf, levels, progress, todoFor, topicStep } from "../data/topic-sets";
import { useHome } from "./home-context";
import { Icon } from "./parts";
import { TestAnswers, TestAsk } from "./TestQuestion";

export type Answers = Record<number, number[]>;
/** Where a test opens, so that each case has its own page in the design space. */
export type TestStart = { phase: "start" | "test" | "finish" | "result" | "review"; at: number; answers: Answers; /** Questions to look at again. */ marked?: number[] };

type Props = {
  check: Check;
  start?: TestStart;
  /** Started from Home or the Practice plan, so the next step is to go back there. */
  planned: boolean;
  back: { label: string; open: () => void };
  /** Saves the result when the user finishes the test. */
  finish: (right: boolean[], topics: TopicScore[]) => void;
  openCheck: (id: string) => void;
};

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
/* Short names such as JSX keep their capitals. */
const small = (name: string) => (name === name.toUpperCase() ? name : lower(name));

/** The question side is on the left, and the answer side is on the right. */
const Split = ({ question, answers }: { question: ReactNode; answers: ReactNode }) => (
  <div className="pht-split">
    <section className="pht-question" data-design-id="pht-question" data-design-name="Question side" data-design-tokens="--text-primary">{question}</section>
    <section className="pht-answers" data-design-id="pht-answers" data-design-name="Answer side" data-design-tokens="--surface-card --primary">{answers}</section>
  </div>
);

/** A skill test on the full page. The answers show only after the test is finished. */
export function SkillTest({ check, start, planned, back, finish, openCheck }: Props) {
  const { state, preview } = useHome();
  const { skill, topic, questions } = check;
  const [phase, setPhase] = useState(start?.phase ?? "start");
  const [at, setAt] = useState(start?.at ?? 0);
  const [answers, setAnswers] = useState<Answers>(start?.answers ?? {});
  const [marked, setMarked] = useState(start?.marked ?? []);
  const [time, setTime] = useState((start?.at ?? 0) * 24);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (phase !== "test") return;
    const timer = setInterval(() => setTime(now => now + 1), 1000);
    return () => clearInterval(timer);
  }, [phase]);
  useEffect(() => { document.querySelectorAll(".pht-split, .pht-split > section").forEach(part => part.scrollTo(0, 0)); }, [phase, at]);

  const review = phase === "review";
  const showsQuestion = phase === "test" || review;
  const right = questions.map((question, i) => isRight(question, answers[i]));
  const answered = questions.map((question, i) => isAnswered(question, answers[i]));
  const count = answered.filter(Boolean).length;
  const topics = scoreTopics(check, right);
  const weak = topics.filter(({ strong }) => !strong).map(({ name }) => small(name));
  const title = topic ? `${topic} in ${skill}` : `${skill} level check`;
  const open = (next: TestStart["phase"], to = at) => { setPhase(next); setAt(to); setLeaving(false); };
  const begin = (next: TestStart["phase"]) => { setAnswers({}); setMarked([]); setTime(0); open(next, 0); };
  const leave = () => {
    if (review) open("result");
    else if ((phase === "test" || phase === "finish") && Object.values(answers).some(answer => answer.length)) setLeaving(true);
    else back.open();
  };
  const showResult = () => { finish(right, topics); open("result", 0); };
  const isMarked = marked.includes(at);

  const todo = todoFor(state, skill);
  const nextStep = "topic" in todo ? topicStep(skill, todo) : "";
  const startNext = () => {
    const next = checkForStep(`${nextStep} in ${skill}`);
    if (next) openCheck(next.id); else preview("The check", nextStep);
  };
  const { strong, needed } = progress(state, skill);
  const wrong = right.indexOf(false);
  /* One topic that is not strong yet comes back later, so its next step is not the same test again. */
  const goBack = planned || !nextStep || (!!topic && weak.length > 0);

  return (
    <ApplicationLayout activeItem="interview-hub">
      <div className="pht" data-design-id="pht-test" data-design-name="Skill test" data-design-tokens="--surface-card --primary">
        <header className="pht-head" data-phase={phase} data-design-id="pht-head" data-design-name="Test bar" data-design-tokens="--primary --success-300">
          <button type="button" className="pht-plain" onClick={leave}><Icon as={ArrowLeft} size={17} />{review ? "Result" : showsQuestion || phase === "finish" ? "Leave" : back.label}</button>
          <b>{title}</b>
          {showsQuestion && <ol>{questions.map(({ ask }, i) => (
            <li key={ask}><button type="button" aria-label={`Question ${i + 1}${review ? (right[i] ? ", right" : ", not right") : answered[i] ? ", answered" : ""}${!review && marked.includes(i) ? ", marked" : ""}`} aria-current={i === at ? "step" : undefined} data-look={review ? (right[i] ? "right" : "wrong") : answered[i] ? "done" : undefined} data-marked={!review && marked.includes(i) ? "" : undefined} onClick={() => open(phase, i)}>{i + 1}</button></li>
          ))}</ol>}
          {phase === "test" && <><span className="pht-time" aria-label={`Time used ${clock(time)}`}><Icon as={Clock} />{clock(time)}</span><button type="button" className="pht-line" onClick={() => open("finish")}>Finish test</button></>}
        </header>
        {leaving && <div className="pht-stop" role="alertdialog" aria-label="Leave the test?"><p><b>Leave the test?</b> Your answers will not be saved.</p><button type="button" className="pht-line" onClick={() => setLeaving(false)}>Keep going</button><button type="button" className="pht-plain" onClick={back.open}>Leave</button></div>}

        {phase === "start" && <Split
          question={<><h1>How well do you know {topic ? `${small(topic)} in ${skill}` : skill}?</h1><p className="pht-lead">{topic ? "This test shows if the topic is strong or needs more practice." : "This test finds your strong topics and the ones that need practice."}</p><button type="button" className="pht-main" onClick={() => begin("test")}>Start test</button></>}
          answers={<><h2>Before you start</h2><dl><div><dt>Questions</dt><dd>{questions.length}</dd></div><div><dt>Time</dt><dd>About 5 min, with no limit</dd></div><div><dt>{topics.length > 1 ? "Topics" : "Topic"}</dt><dd>{topics.map(({ name }) => name).join(", ")}</dd></div><div><dt>Answers</dt><dd>You see them all at the end</dd></div></dl><p>You can skip a question, come back to it and change your answer until you finish.</p></>}
        />}

        {showsQuestion && <Split
          question={<TestAsk question={questions[at]} place={`Question ${at + 1} of ${questions.length}`} answer={answers[at] ?? []} review={review} />}
          answers={<TestAnswers key={at} question={questions[at]} answer={answers[at] ?? []} review={review} change={answer => setAnswers({ ...answers, [at]: answer })} />}
        />}

        {phase === "finish" && <Split
          question={<><h1>Ready to finish?</h1><p className="pht-lead">{count < questions.length ? `You answered ${count} of ${questions.length} questions. A question with no answer counts as not right.` : `You answered all ${questions.length} questions. After this you can’t change them.`}</p><div className="pht-row"><button type="button" className="pht-main" onClick={showResult}>See my result</button><button type="button" className="pht-plain" onClick={() => open("test", count < questions.length ? answered.indexOf(false) : at)}>Back to the test</button></div></>}
          answers={<><h2>Your questions</h2><ul className="pht-list">{questions.map(({ ask }, i) => <li key={ask}><button type="button" onClick={() => open("test", i)}><b>{i + 1}</b><span>{ask}</span><em data-look={!answered[i] ? "wrong" : marked.includes(i) ? "info" : undefined}>{!answered[i] ? "No answer" : marked.includes(i) ? "Marked" : "Answered"}</em><Icon as={ChevronRight} /></button></li>)}</ul></>}
        />}

        {phase === "result" && <Split
          question={<>
            <small>{topic ? title : `Your ${skill} level`}</small>
            <h1 className="pht-level">{topic ? (weak.length ? "Needs practice" : "Strong") : levels[levelOf(state, skill)]}</h1>
            <p className="pht-lead">{topic && weak.length ? "Look at the answers that were not right. We ask about this again in two days, with new questions." : `${strong} of the ${needed} ${skill} topics you need are strong so far.${weak.length ? ` Work on ${weak.join(", ").replace(/, ([^,]*)$/, " and $1")} next.` : ""}`}</p>
            <table><tbody>{topics.map(({ name, right: some, of, strong: good }) => <tr key={name}><td>{name}</td><td>{some} of {of} right</td><td data-look={good ? "right" : "wrong"}>{good ? "Strong" : "Needs practice"}</td></tr>)}</tbody></table>
            <div className="pht-row">
              <button type="button" className="pht-main" onClick={goBack ? back.open : startNext}>{goBack ? `Back to ${back.label}` : `${nextStep}, 5 min`}</button>
              <button type="button" className="pht-plain" onClick={() => begin("start")}>Try again</button>
            </div>
          </>}
          answers={<><div className="pht-between"><h2>Your answers</h2>{wrong >= 0 && <button type="button" className="pht-plain" onClick={() => open("review", wrong)}>See what went wrong</button>}</div><ul className="pht-list">{questions.map(({ ask, topic: name }, i) => <li key={ask}><button type="button" aria-label={`${ask} ${right[i] ? "Right" : "Not right"}`} onClick={() => open("review", i)}><i data-look={right[i] ? "right" : "wrong"}><Icon as={right[i] ? Tick : X} size={14} /></i><span>{ask}</span>{!topic && <em>{name}</em>}<Icon as={ChevronRight} /></button></li>)}</ul></>}
        />}

        {showsQuestion && <footer className="pht-foot">
          <button type="button" className="pht-line" disabled={at === 0} onClick={() => open(phase, at - 1)}><Icon as={ArrowLeft} size={17} />Previous</button>
          {!review && <button type="button" className="pht-plain" aria-pressed={isMarked} onClick={() => setMarked(isMarked ? marked.filter(i => i !== at) : [...marked, at])}><Bookmark size={17} fill={isMarked ? "currentColor" : "none"} aria-hidden="true" />{isMarked ? "Marked for later" : "Mark for later"}</button>}
          {at + 1 < questions.length ? <button type="button" className="pht-main" onClick={() => open(phase, at + 1)}>Next<Icon as={ArrowRight} size={17} /></button> : <button type="button" className="pht-main" onClick={() => open(review ? "result" : "finish")}>{review ? "Back to result" : "Finish test"}</button>}
        </footer>}
      </div>
    </ApplicationLayout>
  );
}
