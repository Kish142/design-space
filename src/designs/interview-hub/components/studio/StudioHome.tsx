import { useNavigate } from "react-router";
import { ArrowRight, ArrowUpRight, Play, SlidersHorizontal } from "lucide-react";
import type { Setup, StudioJob, StudioView } from "../../studio.types";
import { lengths, levelLabels, levelNotes, paceRange, questionsAsked, sessionRating } from "../../studio-data";
import { prepJobs } from "../../prep-data";
import type { Preview } from "../HubShell";
import { Interviewer, StyleChoice } from "./Interviewer";
import { PracticeThumb } from "./PracticeThumb";
import type { ThumbKind } from "./PracticeThumb";
import { ProgressChart } from "./ProgressChart";
import { Choice, LevelChoice, ModeChoice, Rating } from "./StudioParts";

function Room({ job, setup, onSetup, onStart }: { job: StudioJob; setup: Setup; onSetup: (patch: Partial<Setup>) => void; onStart: () => void }) {
  const toggle = (id: string) => {
    const next = setup.seatIds.includes(id) ? setup.seatIds.filter(item => item !== id) : [...setup.seatIds, id];
    if (next.length) onSetup({ seatIds: job.seats.map(seat => seat.id).filter(item => next.includes(item)) });
  };
  const chosen = job.seats.filter(seat => setup.seatIds.includes(seat.id));
  return (
    <section className="st-room" aria-labelledby="st-room-title" data-design-id="st-room" data-design-name="Interview room">
      <header><h2 id="st-room-title">Choose who interviews you</h2><p>{levelLabels[setup.level]}: {levelNotes[setup.level].toLowerCase()}. All interviewers are fictional.</p><StyleChoice /></header>
      <ul className="st-seats">
        {job.seats.map(seat => {
          const question = job.moments.find(moment => moment.seatId === seat.id)?.question;
          return <li key={seat.id}><button type="button" aria-pressed={setup.seatIds.includes(seat.id)} onClick={() => toggle(seat.id)} data-design-id={`st-seat-${seat.id}`}><Interviewer look={seat.look} /><span><strong>{seat.name}</strong>{seat.job}</span><q>{question}</q></button></li>;
        })}
      </ul>
      <div className="st-controls">
        <ModeChoice value={setup.mode} onChange={mode => onSetup({ mode })} />
        <LevelChoice value={setup.level} onChange={level => onSetup({ level })} />
        <Choice label="Minutes" value={setup.minutes} onChange={minutes => onSetup({ minutes })} options={lengths.slice(0, 3).map(id => ({ id, label: id }))} />
        <button type="button" className="st-primary" onClick={onStart}><Play size={15} fill="currentColor" aria-hidden="true" /> {chosen.length > 1 ? `Start with ${chosen.length} people` : `Start with ${chosen[0].name.replace("Dr ", "").split(" ")[0]}`}</button>
      </div>
    </section>
  );
}

function NextInterview({ job, preview }: { job: StudioJob; preview: Preview }) {
  const prep = prepJobs.find(item => item.id === job.id) ?? prepJobs[0];
  return (
    <section className="st-card st-next" aria-labelledby="st-next-title" data-design-id="st-next" data-design-name="Next interview">
      <p>Your next interview</p>
      <h2 id="st-next-title">4 days</h2>
      <strong>{job.role}</strong><span>{job.place}</span>
      <ol>{prep.rounds.map(round => <li key={round.id} data-state={round.state}><i aria-hidden="true" /><b>{round.name}</b><span>{round.state === "done" ? "Done" : round.state === "next" ? "Next" : "Later"}</span></li>)}</ol>
      <button type="button" className="ih-text-link" onClick={() => preview("Edit rounds")}>Edit rounds</button>
    </section>
  );
}

function Communication({ job }: { job: StudioJob }) {
  const latest = job.sessions[job.sessions.length - 1];
  const first = job.sessions[0];
  const rows = [
    { label: "Speaking pace", value: `${latest.pace}`, unit: "words a minute", was: `${first.pace}`, good: latest.pace >= paceRange[0] && latest.pace <= paceRange[1] },
    { label: "Looking at camera", value: `${latest.camera}%`, unit: "of the time", was: `${first.camera}%`, good: latest.camera >= 70 },
    { label: "Filler words", value: `${latest.fillers}`, unit: "in the interview", was: `${first.fillers}`, good: latest.fillers <= 5 },
  ];
  return (
    <section className="st-card st-comm" aria-labelledby="st-comm-title" data-design-id="st-comm" data-design-name="Communication">
      <header><div><h2 id="st-comm-title">How you communicate</h2><p>Latest interview, {latest.date}</p></div></header>
      <dl>{rows.map(row => <div key={row.label} data-good={row.good}><dt>{row.label}</dt><dd><strong>{row.value}</strong> {row.unit}</dd><dd>Was {row.was} on {first.date}</dd></div>)}</dl>
    </section>
  );
}

export function StudioHome({ jobs, job, setup, mcqLeft, onJob, onSetup, onView, onReport, preview }: { jobs: StudioJob[]; job: StudioJob; setup: Setup; mcqLeft: number; onJob: (id: StudioJob["id"]) => void; onSetup: (patch: Partial<Setup>) => void; onView: (view: StudioView) => void; onReport: (sessionId: string) => void; preview: Preview }) {
  const navigate = useNavigate();
  const developer = job.id === "developer";
  const practice: { kind: ThumbKind; title: string; text: string; meta: string; open: () => void }[] = [
    { kind: "mcq", title: "Multiple choice", text: "Quick checks from official sources", meta: mcqLeft ? `${mcqLeft} new questions` : "All questions answered", open: () => onView("mcq") },
    developer ? { kind: "code", title: "Coding", text: "Write code and run real tests", meta: `${job.coding.length} problems`, open: () => onView("coding") } : { kind: "scene", title: "Real situations", text: "Act out a moment from the ward", meta: "10 min", open: () => preview("Real situations") },
    { kind: "resume", title: "Resume Defence", text: "Prove what your resume says", meta: "4 lines", open: () => navigate(`/designs/interview-hub/resume-defence?variant=${job.id}`) },
    { kind: "ai", title: "Be the boss of AI", text: "Find the mistakes AI makes", meta: "10 min", open: () => navigate(`/designs/interview-hub/boss-of-ai?variant=${developer ? "developer" : "support"}`) },
  ];
  return (
    <div className="st">
      <header className="st-top">
        <h1>Interview Hub</h1>
        <label className="st-jobselect">Job<select value={job.id} onChange={event => onJob(event.target.value as StudioJob["id"])}>{jobs.map(item => <option key={item.id} value={item.id}>{item.role}, {item.place}</option>)}</select></label>
        <button type="button" className="st-secondary" onClick={() => onView("custom")}><SlidersHorizontal size={16} aria-hidden="true" /> Create your own interview</button>
      </header>
      <div className="st-hero"><Room job={job} setup={setup} onSetup={onSetup} onStart={() => onView("live")} /><NextInterview job={job} preview={preview} /></div>
      <section aria-labelledby="st-practice-title" className="st-practice" data-design-id="st-practice" data-design-name="Practice types">
        <header><h2 id="st-practice-title">Practise one skill</h2><p>{questionsAsked(job.sessions)} questions asked so far. You won't see the same one twice.</p></header>
        <ul>{practice.map(item => <li key={item.kind}><button type="button" onClick={item.open}><PracticeThumb kind={item.kind} /><strong>{item.title} <ArrowUpRight size={16} aria-hidden="true" /></strong><span>{item.text}</span><em>{item.meta}</em></button></li>)}</ul>
      </section>
      <div className="st-insight"><ProgressChart key={job.id} sessions={job.sessions} /><Communication job={job} /></div>
      <section className="st-card st-recent" aria-labelledby="st-recent-title" data-design-id="st-recent" data-design-name="Past interviews">
        <header><h2 id="st-recent-title">Past interviews</h2><div><button type="button" className="ih-text-link" onClick={() => preview("Career Story Bank")}>Story bank</button><button type="button" className="ih-text-link" onClick={() => navigate("/designs/interview-hub/proof-resume")}>Proof Resume</button></div></header>
        <table>
          <thead><tr><th scope="col">Interview</th><th scope="col">Date</th><th scope="col">Difficulty</th><th scope="col">Questions</th><th scope="col">Rating</th><th scope="col"><span className="ih-sr">Report</span></th></tr></thead>
          <tbody>{[...job.sessions].reverse().slice(0, 4).map((session, index) => <tr key={session.id}><th scope="row">{session.title}</th><td>{session.date}</td><td>{levelLabels[session.level]}</td><td>{session.questions}</td><td><Rating value={sessionRating(session)} size="sm" /></td><td><button type="button" className="ih-text-link" aria-label={`Open report for ${session.title}, ${session.date}`} onClick={() => index === 0 ? onReport(session.id) : preview(`${session.title}, ${session.date}`, "Only the latest interview has a sample report.")}>Report <ArrowRight size={14} aria-hidden="true" /></button></td></tr>)}</tbody>
        </table>
      </section>
    </div>
  );
}
