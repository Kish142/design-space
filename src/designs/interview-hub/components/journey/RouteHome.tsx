import { useState } from "react";
import { Check, Flag, Pencil, Play } from "lucide-react";
import type { JourneyJob, JourneyView, Person, Round } from "../../journey.types";
import { areasFor, daysUntil, nextRound, shortDate, whenText } from "../../journey-data";
import { areaLabels, levelNames } from "../../prep-data";
import type { StudioJob } from "../../studio.types";
import { ProgressChart } from "../studio/ProgressChart";
import { Face } from "./Face";

export function RouteHome({ job, data, rounds, people, plain = false, onView, onRehearse }: { plain?: boolean; job: StudioJob; data: JourneyJob; rounds: Round[]; people: Person[]; onView: (view: JourneyView) => void; onRehearse: (round: Round) => void }) {
  const upcoming = nextRound(rounds);
  const [picked, setPicked] = useState(upcoming?.id ?? rounds[0].id);
  const round = rounds.find(item => item.id === picked) ?? rounds[0];
  const person = people.find(item => item.id === round.seatId) ?? people[0];
  const areas = areasFor(job.id);
  const tested = areas.filter(area => round.tests.includes(area.id));
  const weakest = [...tested].sort((a, b) => a.level - b.level)[0];
  const days = upcoming ? daysUntil(upcoming.date) : undefined;
  const uncovered = data.storyQuestions.filter(question => !data.stories.some(story => story.answers.includes(question)));
  const readyCount = (item: Round) => areas.filter(area => item.tests.includes(area.id) && area.level === 3).length;

  const plan: { title: string; note: string; minutes: number; view: JourneyView }[] = [
    { title: weakest ? `Strengthen ${areaLabels[weakest.id].toLowerCase()}` : "Check your readiness", note: weakest ? `${levelNames[weakest.level]} now` : "See every skill", minutes: 5, view: "readiness" },
    { title: `Practise "${data.scenarios[0].title}"`, note: "A realistic situation", minutes: 6, view: "scenario" },
    { title: "Write one missing story", note: uncovered[0] ?? "All questions covered", minutes: 4, view: "stories" },
  ];

  return (
    <>
      <section className="ivj-route" aria-labelledby="ivj-route-title" data-design-id="ivj-route" data-design-name="Interview journey">
        <header>
          <div><h2 id="ivj-route-title">{upcoming ? <>{upcoming.name} <em>{days === undefined ? "has no date yet" : whenText(upcoming).toLowerCase()}</em></> : "You have finished every round"}</h2><p>{job.role} at {job.place}</p></div>
          <button type="button" className="st-secondary" onClick={() => onView("rounds")}><Pencil size={15} aria-hidden="true" /> Edit rounds</button>
        </header>
        <ol className="ivj-line">
          {rounds.map(item => <li key={item.id} data-state={item.done ? "done" : item.id === upcoming?.id ? "next" : "later"}>
            <button type="button" aria-pressed={item.id === round.id} onClick={() => setPicked(item.id)}>
              <i>{item.done ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : rounds.indexOf(item) + 1}</i>
              <strong>{item.name}</strong>
              <span>{shortDate(item.date)} · {whenText(item)}</span>
              <span>{readyCount(item)} of {item.tests.length} skills ready</span>
            </button>
          </li>)}
          <li data-state="goal"><div><i><Flag size={17} aria-hidden="true" /></i><strong>Offer</strong></div></li>
        </ol>
        <div className="ivj-station">
          <div className="ivj-meet">
            <Face person={person} style={plain ? "initials" : "professional"} />
            <p><strong>{person.name}</strong>{person.job}</p>
            <q>{person.asks}</q>
          </div>
          <div className="ivj-tests">
            <h3>What {round.name.toLowerCase()} tests</h3>
            <ul>{tested.map(area => <li key={area.id}><span><strong>{areaLabels[area.id]}</strong>{area.checks}</span><b className="ivj-steps" data-level={area.level} aria-hidden="true"><i /><i /><i /></b><em>{levelNames[area.level]}</em></li>)}</ul>
          </div>
          <div className="ivj-go">
            <button type="button" className="st-primary" onClick={() => onRehearse(round)}><Play size={15} fill="currentColor" aria-hidden="true" /> Rehearse this round</button>
            <button type="button" className="ih-text-link" onClick={() => onView("room")}>Choose interviewers and style</button>
            <button type="button" className="ih-text-link" onClick={() => onView("intelligence")}>Likely questions for this job</button>
          </div>
        </div>
      </section>
      <div className="ivj-split">
        <section className="st-card ivj-today" aria-labelledby="ivj-today-title" data-design-id="ivj-today" data-design-name="Today's plan">
          <h2 id="ivj-today-title">Today, {plan.reduce((sum, item) => sum + item.minutes, 0)} minutes</h2>
          <ol>{plan.map(item => <li key={item.title}><button type="button" onClick={() => onView(item.view)}><b>{item.minutes}<small>min</small></b><span><strong>{item.title}</strong>{item.note}</span></button></li>)}</ol>
        </section>
        <ProgressChart key={job.id} sessions={job.sessions} />
      </div>
    </>
  );
}

