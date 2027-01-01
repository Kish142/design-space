import { useState } from "react";
import { ArrowRight, Check, Flag, Pencil, Play } from "lucide-react";
import type { JourneyJob, JourneyView, Person, Round, Story } from "../../journey.types";
import { areasFor, daysUntil, nextRound, shortDate, whenText } from "../../journey-data";
import { areaLabels, levelNames } from "../../prep-data";
import type { AreaId } from "../../prep.types";
import { planDays } from "./day-plan";
import type { DayTask } from "./day-plan";
import { inSentence, skillIcons } from "./skill-icons";
import "./explore.css";
import "./journey-pages.css";

/** The road to the job: every round, a count of the days left, and one small task for each day. */
export function JourneyPlan({ data, rounds, people, stories, asked, onAsked, onRound, onView, onSkill, onRehearse }: { data: JourneyJob; rounds: Round[]; people: Person[]; stories: Story[]; /** Questions people remember from a finished round. */ asked: Record<string, string>; onAsked: (roundId: string, text: string) => void; onRound: (id: string, change: Partial<Round>) => void; onView: (view: JourneyView) => void; onSkill: (skill: AreaId) => void; onRehearse: (round: Round) => void }) {
  const upcoming = nextRound(rounds);
  const [picked, setPicked] = useState(upcoming?.id ?? rounds[0].id);
  const round = rounds.find(item => item.id === picked) ?? rounds[0];
  const person = people.find(item => item.id === round.seatId) ?? people[0];
  // "Engineering lead" reads as "engineering lead" in a sentence, but "HR partner" keeps its capitals.
  const role = /^[A-Z]{2}/.test(person.job) ? person.job : inSentence(person.job);
  const tested = areasFor(data.id).filter(area => round.tests.includes(area.id));
  const gap = data.storyQuestions.find(question => !stories.some(story => story.answers.includes(question)));
  const days = daysUntil(round.date);
  const waiting = !round.done && days !== undefined && days >= 0;
  const plan = waiting ? planDays(days, tested, gap) : [];
  const start = (task: DayTask) => task.rehearse ? onRehearse(round) : task.skill ? onSkill(task.skill) : task.view && onView(task.view);

  return (
    <div className="exp jny">
      <header className="jny-head"><h2>Your road to the job</h2><button type="button" className="st-secondary" onClick={() => onView("rounds")}><Pencil size={15} aria-hidden="true" /> Edit rounds</button></header>

      <ol className="jny-rounds" data-design-id="jny-rounds" data-design-name="Rounds">
        {rounds.map((item, index) => <li key={item.id}><button type="button" data-state={item.done ? "done" : item.id === upcoming?.id ? "next" : "later"} aria-pressed={item.id === round.id} onClick={() => setPicked(item.id)}>
          <i aria-hidden="true">{item.done ? <Check size={18} strokeWidth={3} /> : index + 1}</i><span><strong>{item.name || "Unnamed round"}</strong>{item.date ? `${shortDate(item.date)}, ${whenText(item).toLowerCase()}` : whenText(item)}</span>
        </button></li>)}
      </ol>

      <section className="jny-card" aria-labelledby="jny-round" data-design-id="jny-round" data-design-name="Chosen round">
        <div className="jny-hero">
          <p className="jny-count" data-short={!waiting || days === 0}>{round.done ? <><Check size={54} strokeWidth={2.6} aria-hidden="true" /><span>Finished</span></> : !waiting ? <strong>{days === undefined ? "No date yet" : "Date passed"}</strong> : days === 0 ? <strong>Today</strong> : <><strong>{days}</strong><span>{days === 1 ? "day to go" : "days to go"}</span></>}</p>
          <div>
            <h3 id="jny-round">{round.name || "Unnamed round"}</h3>
            {round.done ? <p>You met the {role}.</p> : <><p>You meet the {role}. They may ask:</p><q>{person.asks}</q></>}
          </div>
          {round.done ? <button type="button" onClick={() => onView("replay")}>Listen to your practice</button> : <button type="button" onClick={() => onRehearse(round)}><Play size={15} fill="currentColor" aria-hidden="true" /> Rehearse this round</button>}
        </div>
        <div className="jny-checks">
          <h4>What it checks</h4>
          <ul>{tested.map(area => { const Icon = skillIcons[area.id]; return <li key={area.id}><button type="button" aria-label={`Practise ${areaLabels[area.id]}. ${levelNames[area.level]}`} onClick={() => onSkill(area.id)}><i aria-hidden="true"><Icon size={20} /></i><span><strong>{areaLabels[area.id]}</strong><b className="jny-steps" aria-hidden="true">{[1, 2, 3].map(step => <em key={step} data-on={area.level >= step} />)}</b>{levelNames[area.level]}</span><ArrowRight size={16} aria-hidden="true" /></button></li>; })}{!tested.length && <li><p>Choose what it checks in Edit rounds.</p></li>}</ul>
        </div>
      </section>

      <section aria-labelledby="jny-plan" data-design-id="jny-plan" data-design-name="Day plan">
        {round.done ? <div className="jny-card jny-form">
          <h3 id="jny-plan">What did they ask you?</h3><p>Write it down while you still remember.</p>
          <textarea aria-label="Questions they asked" rows={4} value={asked[round.id] ?? ""} placeholder="One question on each line" onChange={event => onAsked(round.id, event.target.value)} />
        </div> : !waiting ? <div className="jny-card jny-form">
          <h3 id="jny-plan">When is it?</h3><p>Add the date to get one small task for each day.</p>
          <label>Date<input type="date" value={round.date} onChange={event => onRound(round.id, { date: event.target.value })} /></label>{days !== undefined && <button type="button" className="st-secondary" onClick={() => onRound(round.id, { done: true })}><Check size={15} aria-hidden="true" /> It is finished</button>}
        </div> : <>
          <header className="jny-planhead"><h3 id="jny-plan">One small task a day</h3></header>
          <ol className="jny-days" style={{ gridTemplateColumns: `repeat(${plan.length},minmax(0,1fr))` }}>{plan.map((day, index) => <li key={day.id} data-today={index === 0}>
            <p><strong>{day.day}</strong>{day.date}</p>
            {day.interview ? <div className="jny-goal"><Flag size={22} aria-hidden="true" /><strong>{round.name || "Interview"}</strong></div>
              : day.free ? <div className="jny-free">Repeat what felt hard</div>
              : day.task && <button type="button" onClick={() => day.task && start(day.task)}><strong>{day.task.title}</strong><span>{day.task.note}</span><em>{day.task.minutes} min <ArrowRight size={14} aria-hidden="true" /></em></button>}
          </li>)}</ol>
        </>}
      </section>
    </div>
  );
}
