import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, BadgeCheck, BookOpen, Check, ChevronDown, History, MessagesSquare, TrendingUp } from "lucide-react";
import type { AnswerMode } from "../boss.types";
import { HelperBot } from "../components/boss/BossArt";
import { HubShell } from "../components/HubShell";
import type { Preview } from "../components/HubShell";
import { HubArt } from "../components/fresh/HubArt";
import type { HubArtKind } from "../components/fresh/HubArt";
import { ModePicker } from "../components/home/ModePicker";
import { defencePath, useJob } from "../home-data";
import { prepJobs } from "../prep-data";
import type { PrepJob } from "../prep.types";
import "../components/boss/boss.css";
import "../components/home/home.css";

type Card = { art: HubArtKind | "bot"; title: string; blurb: string; path?: string };

const cardsFor = (job: PrepJob): Card[] => [
  { art: "interview", title: "Mock interview", blurb: "A full round" },
  { art: "defence", title: "Resume Defence", blurb: "Prove your claims", path: defencePath(job.id) },
  { art: "scenario", title: "Real situations", blurb: "Act out the job" },
  { art: "bot", title: "Be the boss of AI", blurb: "Catch AI mistakes", path: `/designs/interview-hub/boss-of-ai?variant=${job.id === "developer" ? "developer" : "support"}` },
  { art: "mcq", title: "Knowledge check", blurb: "Quick questions" },
  job.id === "developer" ? { art: "coding", title: "Coding", blurb: "Solve and explain" } : { art: "written", title: "Case study", blurb: "Decide and explain" },
];

function Launchpad({ preview }: { preview: Preview }) {
  const navigate = useNavigate();
  const [job, setJob] = useJob(prepJobs);
  const [mode, setMode] = useState<AnswerMode>("video");
  const next = job.rounds.find(round => round.state === "next") ?? job.rounds[0];
  const open = (title: string, path?: string) => path ? navigate(path) : preview(title);
  const rail = [["History", History], ["Story bank", BookOpen], ["Proof Resume", BadgeCheck], ["Progress", TrendingUp]] as const;

  return (
    <div className="hl">
      <div className="hl-stage">
        <h1 className="ihf-pill"><MessagesSquare size={16} aria-hidden="true" /> Interview Hub</h1>
        <div className="hl-hello">
          <span className="hl-orb" aria-hidden="true"><i /><MessagesSquare size={28} /></span>
          <h2>Ready when you are, Alex<em>.</em></h2>
        </div>
        <div className="hl-start" data-design-id="hl-start" data-design-name="Start an interview">
          <label className="hl-job"><span>Preparing for</span>
            <b>{job.role} · {job.place} <ChevronDown size={16} aria-hidden="true" /></b>
            <select value={job.id} onChange={event => setJob(event.target.value)}>{prepJobs.map(item => <option key={item.id} value={item.id}>{item.role} · {item.place}</option>)}</select>
          </label>
          <div><ModePicker value={mode} onChange={setMode} /><button type="button" className="ihf-start" onClick={() => preview(`${next.name} mock interview`)}>Start interview <ArrowRight size={16} aria-hidden="true" /></button></div>
        </div>
        <ul className="hl-cards">
          {cardsFor(job).map(card => (
            <li key={card.title}><button type="button" data-art={card.art} onClick={() => open(card.title, card.path)}>{card.art === "bot" ? <HelperBot className="hl-bot" /> : <HubArt kind={card.art} />}<strong>{card.title}</strong><span>{card.blurb}</span></button></li>
          ))}
        </ul>
      </div>
      <aside className="hl-side" aria-labelledby="hl-side-title">
        <h2 id="hl-side-title">For you</h2>
        <button type="button" className="hl-note" data-tone="amber" onClick={() => preview(`${next.name} preparation`)}><HubArt kind="calendar" /><span><em>{next.when}</em><strong>{next.name}</strong><b>Prepare <ArrowRight size={14} aria-hidden="true" /></b></span></button>
        <button type="button" className="hl-note" data-tone="green" onClick={() => navigate(defencePath(job.id))}><HubArt kind="target" /><span><em>Needs evidence</em><strong>One resume line</strong><b>Defend it <ArrowRight size={14} aria-hidden="true" /></b></span></button>
        <section className="hl-rounds" aria-labelledby="hl-rounds-title">
          <h3 id="hl-rounds-title">Your interview rounds</h3>
          <ol>{job.rounds.map((round, index) => <li key={round.id} data-state={round.state}><i>{round.state === "done" ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : index + 1}</i><strong>{round.name}</strong><span>{round.state === "done" ? "Done" : round.state === "next" ? "Next" : "Later"}</span></li>)}</ol>
        </section>
      </aside>
      <nav className="hl-rail" aria-label="Interview tools">{rail.map(([label, Icon]) => <button key={label} type="button" title={label} aria-label={label} onClick={() => open(label, label === "Proof Resume" ? "/designs/interview-hub/proof-resume" : undefined)}><Icon size={19} aria-hidden="true" /></button>)}</nav>
    </div>
  );
}

/** Design H: the Ask ResKit Aurora layout, turned into one clear place to start an interview. */
export function LaunchpadPage() {
  return <HubShell>{preview => <Launchpad preview={preview} />}</HubShell>;
}
