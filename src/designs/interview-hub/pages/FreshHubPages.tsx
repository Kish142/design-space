import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, History, MessagesSquare, Play } from "lucide-react";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { HubArt } from "../components/fresh/HubArt";
import type { HubArtKind } from "../components/fresh/HubArt";
import { JourneyScene } from "../components/fresh/JourneyScene";
import { ProgressSummary, SkillTiles } from "../components/fresh/ProgressCards";
import { PracticeSentence, TypeCards } from "../components/fresh/StudioBuilder";
import type { PracticeChoice } from "../components/fresh/StudioBuilder";
import { StudioScene } from "../components/fresh/StudioScene";
import { hubAssessments, hubJobs, jobSkills, nextSkillFor, practiceTypes, summariseSkills, typeLabels } from "../hub-data";
import "./interview-hub.css";
import "../components/fresh/fresh.css";

type Preview = (title: string) => void;
const skills = summariseSkills(hubAssessments);
const allSkills = [...new Set([...skills.map(skill => skill.name), ...hubJobs.flatMap(job => job.skills)])];

function HubShell({ children }: { children: (preview: Preview) => ReactNode }) {
  const [notice, setNotice] = useState<{ id: number; title: string }>();
  const preview: Preview = title => setNotice(current => ({ id: (current?.id ?? 0) + 1, title }));
  return (
    <ApplicationLayout activeItem="interview-hub">
      <div className="ih-page ihf-page" data-design-id="ih-page" data-design-name="Interview Hub" data-design-tokens="--surface-page">{children(preview)}</div>
      {notice && <div className="ih-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description="This screen is not designed yet." duration={4000} onClose={() => setNotice(undefined)} /></div>}
    </ApplicationLayout>
  );
}

function ForYouCard({ art, label, title, action, onOpen }: { art: HubArtKind; label: string; title: string; action: string; onOpen: () => void }) {
  return (
    <button type="button" className="ihf-foryou-card" data-art={art} onClick={onOpen}>
      <HubArt kind={art} />
      <span><em>{label}</em><strong>{title}</strong><b>{action} <ArrowRight size={14} aria-hidden="true" /></b></span>
    </button>
  );
}

function Studio({ preview }: { preview: Preview }) {
  const job = hubJobs[0];
  const [choice, setChoice] = useState<PracticeChoice>({ type: "mcq", skill: nextSkillFor(job, skills), jobId: job.id });
  const options = hubJobs.find(item => item.id === choice.jobId)?.skills ?? allSkills;
  const ongoing = hubAssessments.find(item => item.status === "ongoing");
  const weakest = skills[0];

  function change(next: PracticeChoice) {
    const chosen = hubJobs.find(item => item.id === next.jobId);
    setChoice(chosen && !chosen.skills.includes(next.skill) ? { ...next, skill: nextSkillFor(chosen, skills) } : next);
  }

  return (
    <div className="ihf-studio">
      <div className="ihf-stage">
        <div className="ihf-stage-top">
          <h1 className="ihf-pill"><MessagesSquare size={16} aria-hidden="true" /> Interview Hub</h1>
          <button type="button" className="ihf-pill" onClick={() => preview("Practice history")}><History size={15} aria-hidden="true" /> History</button>
        </div>
        <div className="ihf-greeting">
          <div><h2>Practise today.<br /><span>Shine in the interview.</span></h2><p>Pick a skill, a style and a job. ResKit prepares the right questions.</p></div>
          <StudioScene />
        </div>
        <PracticeSentence choice={choice} skills={options} onChange={change} onStart={() => preview(`${choice.skill} · ${typeLabels[choice.type]}`)} />
        <TypeCards value={choice.type} onPick={type => change({ ...choice, type })} />
      </div>
      <aside className="ihf-foryou" aria-labelledby="ihf-foryou-title">
        <h2 id="ihf-foryou-title">For you</h2>
        {job.interview && <ForYouCard art="calendar" label={`Interview in ${job.interview.daysLeft} days`} title={`${job.company}, ${job.round?.toLowerCase()}`} action="Prepare for it" onOpen={() => preview(`${job.company} preparation`)} />}
        {ongoing && <ForYouCard art="resume" label="Pick up where you left off" title={ongoing.title} action={`${ongoing.questions - ongoing.answered} questions left`} onOpen={() => preview(ongoing.title)} />}
        <ForYouCard art="target" label={`Lowest score, ${weakest.percent}%`} title={weakest.name} action="Improve it" onOpen={() => preview(`${weakest.name} practice`)} />
        <ProgressSummary assessments={hubAssessments} onOpen={preview} />
      </aside>
      <SkillTiles skills={skills} onOpen={preview} />
    </div>
  );
}

function Journey({ preview }: { preview: Preview }) {
  const [jobId, setJobId] = useState(hubJobs[0].id);
  const job = hubJobs.find(item => item.id === jobId) ?? hubJobs[0];
  const required = useMemo(() => jobSkills(job, skills), [job]);
  const step = job.plan.find(item => item.state === "current") ?? job.plan[0];
  const days = job.interview?.daysLeft;
  return (
    <>
      <header className="ih-header" data-design-id="ih-header">
        <h1>Interview Hub</h1>
        <div className="ihf-jobs" role="group" aria-label="Choose a job to prepare for">
          {hubJobs.map(item => <button key={item.id} type="button" aria-pressed={item.id === job.id} onClick={() => setJobId(item.id)} data-design-id={`ihf-job-${item.id}`}>{item.company}</button>)}
        </div>
      </header>
      <section className="ihf-journey" aria-labelledby="ihf-journey-title" data-design-id="ihf-journey" data-design-name="Interview journey">
        <JourneyScene skills={required} ending={days ? `${days} days to go` : "No date yet"} />
        <div className="ihf-journey-copy">
          <p>{job.title} at {job.company}</p>
          <h2 id="ihf-journey-title">{job.round ? `The road to your ${job.round.replace("Technical", "technical")}` : "You're shortlisted. Get ahead now."}</h2>
          <button type="button" className="ihf-start" onClick={() => preview(step.title)}><Play size={14} fill="currentColor" aria-hidden="true" /> {job.plan.some(item => item.state === "done") ? "Continue practice" : "Start practice"}</button>
          <span>Next: {step.title} · {step.detail} · {step.minutes} min</span>
        </div>
        <ul className="ihf-journey-list">{required.map(skill => <li key={skill.name}>{skill.name} <b>{skill.result ? skill.result.percent + "%" : "New"}</b></li>)}</ul>
      </section>
      <TypeCards onPick={type => preview(practiceTypes.find(item => item.id === type)?.label ?? "Practice")} />
      <div className="ihf-journey-row"><SkillTiles skills={skills} onOpen={preview} /><ProgressSummary assessments={hubAssessments} onOpen={preview} /></div>
    </>
  );
}

/** Design E: a light practice studio in the Ask ResKit Aurora style, led by a one-sentence setup. */
export function PracticeStudioPage() {
  return <HubShell>{preview => <Studio preview={preview} />}</HubShell>;
}

/** Design F: an illustrated road through the skills a job needs. */
export function InterviewJourneyPage() {
  return <HubShell>{preview => <Journey preview={preview} />}</HubShell>;
}
