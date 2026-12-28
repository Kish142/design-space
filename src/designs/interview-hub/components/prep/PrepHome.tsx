import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, BookOpen, Check, ChevronRight, Mic, PenLine, Plus, Video } from "lucide-react";
import type { AnswerMode } from "../../boss.types";
import { modeLabels } from "../../boss-data";
import type { ClaimStatus, PrepJob, PrepRound } from "../../prep.types";
import { areaLabels, areaLevelName, claimLabels, focusArea } from "../../prep-data";
import type { Preview } from "../HubShell";

function RoundRail({ rounds, selected, onSelect, onAdd }: { rounds: PrepRound[]; selected: string; onSelect: (id: string) => void; onAdd: () => void }) {
  return (
    <ol className="prep-rail" aria-label="Interview rounds">
      {rounds.map((round, index) => (
        <li key={round.id} data-state={round.state}>
          <button type="button" aria-pressed={round.id === selected} onClick={() => onSelect(round.id)} data-design-id={`prep-round-${round.id}`}>
            <i>{round.state === "done" ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : index + 1}</i>
            <span><strong>{round.name}</strong><em>{round.when}</em></span>
          </button>
        </li>
      ))}
      <li className="prep-add"><button type="button" onClick={onAdd} aria-label="Add a round"><Plus size={16} aria-hidden="true" /></button></li>
    </ol>
  );
}

function ResumeSheet({ job, statuses, onDefend }: { job: PrepJob; statuses: Record<string, ClaimStatus>; onDefend: (claimId: string) => void }) {
  const [openId, setOpenId] = useState(() => job.claims.find(claim => statuses[claim.id] !== "defended")?.id ?? job.claims[0].id);
  const count = (status: ClaimStatus) => job.claims.filter(claim => statuses[claim.id] === status).length;
  return (
    <section className="prep-resume" aria-labelledby="prep-resume-title" data-design-id="prep-resume" data-design-name="Resume Defence">
      <header>
        <div><h2 id="prep-resume-title">Can you defend your resume?</h2><p>Interviewers will ask about these lines. Pick one to practise.</p></div>
        <strong>{count("defended")}<small> of {job.claims.length} ready</small></strong>
      </header>
      <div className="prep-paper">
        <div className="prep-paper-head"><b>{job.resume.title}</b><span>{job.resume.employer}</span><em>{job.resume.years}</em></div>
        <ul>
          {job.claims.map(claim => {
            const status = statuses[claim.id];
            const open = claim.id === openId;
            return (
              <li key={claim.id} data-status={status} data-open={open}>
                <button type="button" aria-expanded={open} onClick={() => setOpenId(claim.id)} data-design-id={`prep-claim-${claim.id}`}>
                  <span><mark>{claim.text}</mark></span><em>{claimLabels[status]}</em>
                </button>
                {open && <div className="prep-ask"><p>You may be asked: <q>{claim.questions[0].ask}</q></p><button type="button" className="prep-primary" onClick={() => onDefend(claim.id)}>{status === "defended" ? "Practise again" : "Defend this line"} <ArrowRight size={15} aria-hidden="true" /></button></div>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function ReadinessMap({ job, round }: { job: PrepJob; round: PrepRound }) {
  const focus = focusArea(job.areas, round.tests);
  const ordered = [...job.areas].sort((a, b) => Number(round.tests.includes(b.id)) - Number(round.tests.includes(a.id)));
  return (
    <section className="prep-map" aria-labelledby="prep-map-title" data-design-id="prep-map" data-design-name="Interview Readiness Map">
      <header><h2 id="prep-map-title">Readiness map</h2><p>From your practice answers. It does not predict who gets hired.</p></header>
      <ul>
        {ordered.map(area => {
          const tested = round.tests.includes(area.id);
          return (
            <li key={area.id} data-tested={tested} data-level={area.level} data-focus={focus.id === area.id}>
              <div><strong>{areaLabels[area.id]}</strong><span>{area.checks}</span></div>
              <div className="prep-level"><b>{areaLevelName(area)}</b><i aria-hidden="true">{[1, 2, 3].map(step => <s key={step} data-on={step <= area.level} />)}</i></div>
            </li>
          );
        })}
      </ul>
      <p className="prep-focus"><b>Work on next:</b> {areaLabels[focus.id].toLowerCase()}. The {round.name.toLowerCase()} tests the highlighted areas.</p>
    </section>
  );
}

const modeIcons = { video: Video, voice: Mic, written: PenLine };

export function PrepHome({ jobs, job, statuses, mode, onJob, onMode, onDefend, preview }: { jobs: PrepJob[]; job: PrepJob; statuses: Record<string, ClaimStatus>; mode: AnswerMode; onJob: (id: string) => void; onMode: (mode: AnswerMode) => void; onDefend: (claimId: string) => void; preview: Preview }) {
  const navigate = useNavigate();
  const [roundId, setRoundId] = useState(job.rounds.find(round => round.state === "next")?.id ?? job.rounds[0].id);
  const round = job.rounds.find(item => item.id === roundId) ?? job.rounds[0];
  return (
    <>
      <header className="prep-top">
        <h1>Interview Hub</h1>
        <div className="ihf-jobs" role="group" aria-label="Choose a job to prepare for">{jobs.map(item => <button key={item.id} type="button" aria-pressed={item.id === job.id} onClick={() => onJob(item.id)}>{item.place}</button>)}</div>
      </header>
      <section className="prep-journey" aria-labelledby="prep-journey-title" data-design-id="prep-journey" data-design-name="Interview journey">
        <div><h2 id="prep-journey-title">{job.role}</h2><p>{job.place}</p></div>
        <RoundRail rounds={job.rounds} selected={round.id} onSelect={setRoundId} onAdd={() => preview("Add a round")} />
      </section>
      <div className="prep-main">
        <ResumeSheet job={job} statuses={statuses} onDefend={onDefend} />
        <ReadinessMap job={job} round={round} />
      </div>
      <div className="prep-more">
        <section aria-labelledby="prep-formats-title" className="prep-formats" data-design-id="prep-formats" data-design-name="Practice formats">
          <header>
            <h2 id="prep-formats-title">Other ways to practise</h2>
            <div className="boss-modes" role="group" aria-label="How you want to answer">{(Object.keys(modeIcons) as AnswerMode[]).map(id => { const Icon = modeIcons[id]; return <button key={id} type="button" aria-pressed={mode === id} onClick={() => onMode(id)}><Icon size={15} aria-hidden="true" /> {modeLabels[id]}</button>; })}</div>
          </header>
          <ul>{job.formats.map(format => <li key={format.id}><button type="button" onClick={() => format.path ? navigate(format.path) : preview(format.name)}><span><strong>{format.name}</strong><em>{format.detail}</em></span><b>{format.minutes} min</b><ChevronRight size={17} aria-hidden="true" /></button></li>)}</ul>
        </section>
        <section aria-labelledby="prep-stories-title" className="prep-stories" data-design-id="prep-stories" data-design-name="Career Story Bank">
          <header><h2 id="prep-stories-title">Your stories</h2><button type="button" className="ih-text-link" onClick={() => preview("Career Story Bank")}>Open story bank</button></header>
          <ul>{job.stories.map(story => <li key={story.id}><button type="button" onClick={() => preview(story.title)}><BookOpen size={18} aria-hidden="true" /><span><strong>{story.title}</strong><em>Use for: {story.fits.join(", ").toLowerCase()}</em></span></button></li>)}</ul>
        </section>
      </div>
    </>
  );
}
