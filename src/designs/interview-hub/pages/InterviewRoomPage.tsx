import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, BadgeCheck, BookOpen, Check, History, MessagesSquare } from "lucide-react";
import type { AnswerMode } from "../boss.types";
import { HubShell } from "../components/HubShell";
import type { Preview } from "../components/HubShell";
import { HubArt } from "../components/fresh/HubArt";
import { ModePicker } from "../components/home/ModePicker";
import { InterviewerArt } from "../components/home/InterviewerArt";
import type { InterviewerLook } from "../components/home/InterviewerArt";
import { defencePath, useJob } from "../home-data";
import { prepJobs } from "../prep-data";
import "../components/boss/boss.css";
import "../components/home/home.css";

type Seat = { id: string; look: InterviewerLook; name: string; job: string; asks: string };

const panels: Record<string, Seat[]> = {
  nurse: [
    { id: "hr", look: "violet", name: "Meena", job: "HR partner", asks: "Why do you want to join us?" },
    { id: "lead", look: "rose", name: "Asha", job: "Nurse manager", asks: "Two patients need you at once. What do you do?" },
    { id: "expert", look: "teal", name: "Dr Karim", job: "Senior doctor", asks: "How did you measure that 20%?" },
  ],
  developer: [
    { id: "hr", look: "violet", name: "Nila", job: "Recruiter", asks: "Why are you looking for a change?" },
    { id: "lead", look: "teal", name: "Daniel", job: "Engineering lead", asks: "How did you measure that 35%?" },
    { id: "expert", look: "rose", name: "Sara", job: "Product manager", asks: "A release is late. What do you cut?" },
  ],
};

function Room({ preview }: { preview: Preview }) {
  const navigate = useNavigate();
  const [job, setJob] = useJob(prepJobs);
  const [mode, setMode] = useState<AnswerMode>("video");
  const [seatId, setSeatId] = useState("lead");
  const seats = panels[job.id];
  const seat = seats.find(item => item.id === seatId) ?? seats[1];
  const next = job.rounds.find(round => round.state === "next") ?? job.rounds[0];

  return (
    <div className="hr">
      <header className="hr-top">
        <h1 className="ihf-pill"><MessagesSquare size={16} aria-hidden="true" /> Interview Hub</h1>
        <div className="ihf-jobs" role="group" aria-label="Choose a job">{prepJobs.map(item => <button key={item.id} type="button" aria-pressed={item.id === job.id} onClick={() => setJob(item.id)}>{item.role}</button>)}</div>
      </header>
      <section className="hr-room" aria-labelledby="hr-title" data-design-id="hr-room" data-design-name="Interview room">
        <h2 id="hr-title">Who do you want to face today?</h2>
        <p>{next.name} at {job.place} · {next.when.toLowerCase()}</p>
        <ul>
          {seats.map(item => (
            <li key={item.id}>
              <button type="button" aria-pressed={item.id === seat.id} onClick={() => setSeatId(item.id)} data-look={item.look}>
                <q>{item.asks}</q>
                <InterviewerArt look={item.look} />
                <span><strong>{item.name}</strong>{item.job}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="hr-desk">
          <ModePicker value={mode} onChange={setMode} />
          <button type="button" className="ihf-start" onClick={() => preview(`Interview with ${seat.name}`)}>Start with {seat.name} <ArrowRight size={16} aria-hidden="true" /></button>
          <button type="button" className="hr-all" onClick={() => preview("Full panel interview")}>Face all three</button>
        </div>
      </section>
      <div className="hr-below">
        <button type="button" data-tone="green" onClick={() => navigate(defencePath(job.id))}><HubArt kind="defence" /><span><strong>Resume Defence</strong>Prove what you wrote</span></button>
        <button type="button" data-tone="rose" onClick={() => preview("Real situations")}><HubArt kind="scenario" /><span><strong>Real situations</strong>Act out the job</span></button>
        <button type="button" data-tone="violet" onClick={() => preview("Knowledge check")}><HubArt kind="mcq" /><span><strong>Knowledge check</strong>Quick questions</span></button>
      </div>
      <footer className="hr-journey">
        <ol aria-label="Interview rounds">{job.rounds.map((round, index) => <li key={round.id} data-state={round.state}><i>{round.state === "done" ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : index + 1}</i>{round.name}</li>)}</ol>
        <div>
          <button type="button" className="ih-text-link" onClick={() => preview("History")}><History size={15} aria-hidden="true" /> History</button>
          <button type="button" className="ih-text-link" onClick={() => preview("Story bank")}><BookOpen size={15} aria-hidden="true" /> Stories</button>
          <button type="button" className="ih-text-link" onClick={() => navigate("/designs/interview-hub/proof-resume")}><BadgeCheck size={15} aria-hidden="true" /> Proof Resume</button>
        </div>
      </footer>
    </div>
  );
}

/** Design I: the hub as an interview room, where the user picks which fictional interviewer to face. */
export function InterviewRoomPage() {
  return <HubShell>{preview => <Room preview={preview} />}</HubShell>;
}
