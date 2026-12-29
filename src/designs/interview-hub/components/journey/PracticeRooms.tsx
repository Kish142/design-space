import { useState } from "react";
import { useNavigate } from "react-router";
import { Check, Flag, Play, Shuffle, X } from "lucide-react";
import type { JourneyJob, JourneyView, Person, Round, Story } from "../../journey.types";
import { areasFor, claimsFor, nextRound, whenText } from "../../journey-data";
import { areaLabels, claimLabels } from "../../prep-data";
import type { StudioJob } from "../../studio.types";
import type { Preview } from "../HubShell";
import { Portrait } from "../studio/Portrait";
import { focusOf } from "./table-data";
import "./practice-rooms.css";

type RoomId = "mock" | "mcq" | "scenario" | "coding" | "resume" | "ai" | "stories";
const minutes: Record<RoomId, number> = { mock: 20, mcq: 5, scenario: 10, coding: 20, resume: 10, ai: 5, stories: 5 };

/** Spot the mistake: one of each job's three statements is wrong. */
const claimsByAi = {
  developer: { lines: ["A list item in React needs a stable key.", "Promise.all waits for every promise, even if one rejects.", "A label element gives a form field its name."], wrong: 1, why: "Promise.all stops at the first rejection. Promise.allSettled waits for all of them." },
  nurse: { lines: ["Clean your hands before touching a patient.", "In SBAR, the S means Situation.", "Alcohol handrub needs about 5 seconds."], wrong: 2, why: "The WHO guidance is 20 to 30 seconds." },
};

export function PracticeRooms({ job, data, people, rounds, stories, answers, onAnswer, onView, preview, plain = false }: { plain?: boolean; job: StudioJob; data: JourneyJob; people: Person[]; rounds: Round[]; stories: Story[]; answers: Record<string, number>; onAnswer: (id: string, choice: number) => void; onView: (view: JourneyView) => void; preview: Preview }) {
  const navigate = useNavigate();
  const developer = job.id === "developer";
  const [time, setTime] = useState(0);
  const [surprise, setSurprise] = useState<RoomId>();
  const [flagged, setFlagged] = useState<number>();
  const [quizId] = useState(() => (job.mcq.find(item => answers[item.id] === undefined) ?? job.mcq[0]).id);
  const quiz = job.mcq.find(item => item.id === quizId) ?? job.mcq[0];
  const choice = answers[quiz.id];
  const scenario = data.scenarios[0];
  const task = job.coding[0];
  const claims = claimsFor(job.id);
  const claim = claims.find(item => item.status !== "defended") ?? claims[0];
  const ai = claimsByAi[job.id];
  const upcoming = nextRound(rounds);
  const weakest = areasFor(job.id).filter(area => upcoming?.tests.includes(area.id)).sort((a, b) => a.level - b.level)[0];
  const gaps = data.storyQuestions.filter(question => !stories.some(story => story.answers.includes(question)));
  // Suggest the kind of practice that fits the weakest skill.
  const storyPick = { line: "Writing one true story is a quick way to work on it.", button: "Write a story", view: "stories" as const };
  const situationPick = { line: "A 10 minute situation is a quick way to work on it.", button: `Start "${scenario.title}"`, view: "scenario" as const };
  const mockPick = { line: "A mock interview is the best way to work on it.", button: plain ? "Build your interview" : "Set your table", view: "room" as const };
  const picks = { experience: storyPick, problem: situationPick, judgment: situationPick, knowledge: { line: "A few questions will show what to revise.", button: "Answer questions", view: "mcq" as const }, communication: mockPick, role: mockPick };
  const pick = weakest ? picks[weakest.id] : mockPick;
  const openResume = () => navigate(`/designs/interview-hub/resume-defence?variant=${job.id}`);

  const rooms: RoomId[] = ["mock", "mcq", "scenario", ...(developer ? ["coding" as const] : []), "resume", "ai", "stories"];
  const fits = rooms.filter(id => !time || minutes[id] <= time);
  const tile = (id: RoomId) => ({ className: `prx-tile prx-${id}`, "data-dim": !fits.includes(id), "data-pick": surprise === id, "data-design-id": `prx-${id}` });
  const meta = (id: RoomId) => <em>{minutes[id]} min</em>;

  return (
    <div className="prx" data-plain={plain}>
      <section className="prx-pick" aria-labelledby="prx-pick-title" data-design-id="prx-pick" data-design-name="Pick for today">
        <div>
          <p>Picked for you{upcoming ? ` · ${upcoming.name} ${whenText(upcoming).toLowerCase()}` : ""}</p>
          <h2 id="prx-pick-title">{weakest ? `Your weakest skill is ${areaLabels[weakest.id].toLowerCase()}` : "Keep your answers fresh"}</h2>
          <span>{pick.line}</span>
          <button type="button" onClick={() => onView(pick.view)}><Play size={15} fill="currentColor" aria-hidden="true" /> {pick.button}</button>
        </div>
        {plain ? upcoming && <div className="prx-count"><strong>{whenText(upcoming).replace("In ", "")}</strong><span>to your {upcoming.name.toLowerCase()}</span></div> : <svg viewBox="0 0 220 150" aria-hidden="true">
          <circle cx="120" cy="76" r="66" fill="#fff" opacity=".1" /><circle cx="120" cy="76" r="44" fill="#fff" opacity=".14" /><circle cx="120" cy="76" r="22" fill="#F5C45B" />
          <path d="M20 132 112 82" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="m104 76 20-1-9 18z" fill="#fff" /><path d="M20 132 8 122m12 10-4 15" stroke="#A9E3CF" strokeWidth="5" strokeLinecap="round" />
        </svg>}
      </section>

      <div className="prx-bar">
        <div role="group" aria-label="Time you have"><span>I have</span>{[5, 10, 0].map(value => <button key={value} type="button" aria-pressed={time === value} onClick={() => setTime(value)}>{value ? `${value} minutes` : "Plenty of time"}</button>)}</div>
        <button type="button" onClick={() => setSurprise(fits[(fits.indexOf(surprise ?? fits[fits.length - 1]) + 1) % fits.length])}><Shuffle size={15} aria-hidden="true" /> Surprise me</button>
      </div>

      <div className="prx-grid" data-job={job.id}>
        <article {...tile("mock")}>
          <header><h3>Mock interview</h3>{meta("mock")}</header>
          <p>One to one, or a panel of up to three.</p>
          {plain ? <ul className="prx-panel">{people.slice(0, 3).map(person => <li key={person.id} data-tone={focusOf[person.id]?.tone}><b aria-hidden="true">{person.name.replace("Dr ", "").split(" ").map(part => part[0]).join("")}</b><strong>{person.job}</strong>{focusOf[person.id]?.tag}</li>)}</ul> : <div className="prx-faces" aria-hidden="true">{people.slice(0, 3).map(person => <span key={person.id}><Portrait look={person.look} bare /></span>)}</div>}
          <button type="button" className="prx-go" onClick={() => onView("room")}>{plain ? "Build your interview" : "Set your table"}</button>
        </article>

        <article {...tile("mcq")}>
          <header><h3>Quick question</h3>{meta("mcq")}</header>
          <p>{quiz.ask}</p>
          <ul>{quiz.options.map((option, index) => { const state = choice === undefined ? undefined : index === quiz.answer ? "right" : index === choice ? "wrong" : "other"; return <li key={option}><button type="button" data-state={state} disabled={choice !== undefined} onClick={() => onAnswer(quiz.id, index)}><span>{option}</span>{state === "right" && <Check size={15} strokeWidth={3} aria-label="Correct answer" />}{state === "wrong" && <X size={15} strokeWidth={3} aria-label="Your answer, not correct" />}</button></li>; })}</ul>
          {choice !== undefined && <small role="status">{quiz.why} Source: {quiz.source}.</small>}
          <button type="button" className="prx-go" onClick={() => onView("mcq")}>More questions</button>
        </article>

        <article {...tile("scenario")}>
          <header><h3>Real situations</h3>{meta("scenario")}</header>
          <p className="prx-said"><b>{scenario.steps[0].who}</b>{scenario.steps[0].says}</p>
          <p className="prx-reply">What would you do?</p>
          <button type="button" className="prx-go" onClick={() => onView("scenario")}>Step into it</button>
        </article>

        {developer && task && <article {...tile("coding")}>
          <header><h3>Coding</h3>{meta("coding")}</header>
          <p>{task.title}. {task.brief}</p>
          <pre aria-hidden="true">{task.starter}</pre>
          <div className="prx-tests" aria-label={`${task.tests.length} tests to pass`}>{task.tests.map(test => <span key={test.label}>{test.label}</span>)}</div>
          <button type="button" className="prx-go" onClick={() => onView("coding")}>Open the editor</button>
        </article>}

        <article {...tile("resume")}>
          <header><h3>Resume Defence</h3>{meta("resume")}</header>
          <blockquote>{claim.text}</blockquote>
          <p>{claimLabels[claim.status]}. Can you prove it?</p>
          <button type="button" className="prx-go" onClick={openResume}>Defend this line</button>
        </article>

        <article {...tile("ai")}>
          <header><h3>Be the boss of AI</h3>{meta("ai")}</header>
          <p>AI wrote these. Flag the wrong one.</p>
          <ul>{ai.lines.map((line, index) => { const state = flagged === undefined ? undefined : index === ai.wrong ? "right" : index === flagged ? "wrong" : "other"; return <li key={line}><button type="button" data-state={state} disabled={flagged !== undefined} onClick={() => setFlagged(index)}><span>{line}</span><Flag size={14} aria-hidden="true" /></button></li>; })}</ul>
          {flagged !== undefined && <small role="status">{flagged === ai.wrong ? "You caught it. " : "Not that one. "}{ai.why}</small>}
          <button type="button" className="prx-go" onClick={() => navigate(`/designs/interview-hub/boss-of-ai?variant=${developer ? "developer" : "support"}`)}>Full challenge</button>
        </article>

        <article {...tile("stories")}>
          <header><h3>Story bank</h3>{meta("stories")}</header>
          <div className="prx-shelf" aria-hidden="true">{data.storyQuestions.map(question => <i key={question} data-full={!gaps.includes(question)} />)}</div>
          <p>{gaps.length ? `No story yet for "${gaps[0]}"` : "Every common question has a story."}</p>
          <button type="button" className="prx-go" onClick={() => onView("stories")}>Write a story</button>
        </article>
      </div>

      <div className="prx-soon"><span>Coming next</span><button type="button" onClick={() => preview("Case study")}>Case study</button><button type="button" onClick={() => preview("Presentation")}>Presentation</button></div>
    </div>
  );
}
