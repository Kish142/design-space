import { useState } from "react";
import { HubShell } from "../components/HubShell";
import type { Preview } from "../components/HubShell";
import { AnswerReplay } from "../components/journey/AnswerReplay";
import { EditRounds } from "../components/journey/EditRounds";
import { InterviewRoom } from "../components/journey/InterviewRoom";
import { Intelligence } from "../components/journey/Intelligence";
import { PlanRoom } from "../components/journey/PlanRoom";
import { PracticeRooms } from "../components/journey/PracticeRooms";
import { PracticeFloor } from "../components/journey/PracticeFloor";
import { Readiness } from "../components/journey/Readiness";
import { RouteHome } from "../components/journey/RouteHome";
import { ScenarioSim } from "../components/journey/ScenarioSim";
import { StoryBank } from "../components/journey/StoryBank";
import { TableRoom } from "../components/journey/TableRoom";
import { CodingPractice } from "../components/studio/CodingPractice";
import { InterviewReport } from "../components/studio/InterviewReport";
import { LiveInterview } from "../components/studio/LiveInterview";
import { McqPractice } from "../components/studio/McqPractice";
import { castFor, characterCast } from "../cast-data";
import { InterviewerStyleContext } from "../interviewer-style";
import { journeyJobs, peopleFor } from "../journey-data";
import type { FaceStyle, JourneyView, Round, Story } from "../journey.types";
import { defaultSetup, studioJobs } from "../studio-data";
import type { Setup, StudioJob } from "../studio.types";
import "../components/boss/boss.css";
import "../components/studio/studio.css";
import "../components/journey/journey.css";

const tabs: { view: JourneyView; label: string }[] = [
  { view: "route", label: "My journey" }, { view: "room", label: "Interview room" }, { view: "practise", label: "Practise" }, { view: "stories", label: "Stories" },
  { view: "replay", label: "Replay" }, { view: "readiness", label: "Readiness" }, { view: "intelligence", label: "Career Intelligence" },
];
const parent: Partial<Record<JourneyView, JourneyView>> = { rounds: "route", scenario: "practise" };

const startSetup = (job: StudioJob): Setup => ({ ...defaultSetup(job), followUps: true, manner: "neutral", setting: "call" });

function Journey({ startJob, startView, table, plain, characters, preview }: { startJob: StudioJob["id"]; startView: JourneyView; table: boolean; plain: boolean; characters: boolean; preview: Preview }) {
  const [jobId, setJobId] = useState(startJob);
  const [view, setView] = useState(startView);
  const [rounds, setRounds] = useState<Record<string, Round[]>>(() => Object.fromEntries(journeyJobs.map(item => [item.id, item.rounds])));
  const [stories, setStories] = useState<Record<string, Story[]>>(() => Object.fromEntries(journeyJobs.map(item => [item.id, item.stories])));
  const [faceStyle, setFaceStyle] = useState<FaceStyle>(characters ? "three" : "professional");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const base = studioJobs.find(item => item.id === jobId) ?? studioJobs[0];
  const data = journeyJobs.find(item => item.id === base.id) ?? journeyJobs[0];
  const people = peopleFor(base, data.extraPeople);
  // The table in Design P can also seat more people and the AI characters.
  const cast = table && !plain ? [...people, ...(characters ? characterCast : castFor)(base.id)] : people;
  const job: StudioJob = { ...base, seats: cast, moments: base.moments.map(moment => ({ ...moment, followUp: data.followUps[moment.id] })) };
  const extra: Partial<Setup> = { ...(table ? { setting: "room" as const } : {}), ...(characters ? { seatIds: ["ai-arjun", "ai-meera", "ai-kofi"] } : {}) };
  const [setup, setSetup] = useState<Setup>(() => ({ ...startSetup(base), ...extra }));
  const patch = (change: Partial<Setup>) => setSetup(current => ({ ...current, ...change }));
  const goRoom = () => setView("room");

  function changeJob(id: StudioJob["id"]) {
    setJobId(id);
    setSetup({ ...startSetup(studioJobs.find(item => item.id === id) ?? base), ...extra });
    setAnswers({});
  }
  /** The person you meet in a round leads the interview, and speaks first. */
  function rehearse(round: Round) {
    patch({ seatIds: [round.seatId] });
    setView("live");
  }

  const bare = view === "live" || view === "report" || view === "mcq" || view === "coding";
  const faces = plain ? "monogram" : faceStyle === "cartoon" ? "cartoon" : "professional";

  if (bare) return (
    <InterviewerStyleContext.Provider value={{ style: faces, choosable: false, setStyle: () => {} }}>
      {view === "live" && <LiveInterview job={job} setup={setup} onLeave={goRoom} onFinish={() => setView("report")} />}
      {view === "report" && <InterviewReport job={job} setup={setup} date="29 Oct" onBack={() => setView("route")} onRetry={momentId => { if (momentId) patch({ momentIds: [momentId], minutes: 10 }); setView("live"); }} preview={preview} />}
      {view === "mcq" && <McqPractice job={job} answers={answers} onAnswer={(id, choice) => setAnswers(current => ({ ...current, [id]: choice }))} onBack={() => setView("practise")} />}
      {view === "coding" && <CodingPractice job={job} onBack={() => setView("practise")} />}
    </InterviewerStyleContext.Provider>
  );

  return (
    <div className="st ivj">
      <header className="ivj-top">
        <h1>Interview Hub</h1>
        <div className="ivj-jobs" role="group" aria-label="Job">{studioJobs.map(item => <button key={item.id} type="button" aria-pressed={item.id === base.id} onClick={() => changeJob(item.id)}><strong>{item.role}</strong>{item.place}</button>)}</div>
      </header>
      <nav className="ivj-tabs" aria-label="Interview Hub sections">{tabs.map(tab => <button key={tab.view} type="button" aria-current={tab.view === (parent[view] ?? view) ? "page" : undefined} onClick={() => setView(tab.view)}>{tab.label}</button>)}</nav>
      <div className="ivj-body" key={`${base.id}-${view}`}>
        {view === "route" && <RouteHome plain={plain} job={job} data={data} rounds={rounds[base.id]} people={people} onView={setView} onRehearse={rehearse} />}
        {view === "rounds" && <EditRounds rounds={rounds[base.id]} people={people} onChange={next => setRounds(current => ({ ...current, [base.id]: next }))} onDone={() => setView("route")} />}
        {view === "room" && plain && <PlanRoom job={job} people={people} setup={setup} onSetup={patch} onStart={() => setView("live")} />}
        {view === "room" && table && !plain && <TableRoom characters={characters} job={job} people={cast} setup={setup} style={faceStyle} onStyle={setFaceStyle} onSetup={patch} onStart={() => setView("live")} />}
        {view === "room" && !table && <InterviewRoom job={job} people={people} setup={setup} style={faceStyle} onStyle={setFaceStyle} onSetup={patch} onStart={() => setView("live")} />}
        {view === "practise" && table && <PracticeRooms plain={plain} job={job} data={data} people={people} rounds={rounds[base.id]} stories={stories[base.id]} answers={answers} onAnswer={(id, choice) => setAnswers(current => ({ ...current, [id]: choice }))} onView={setView} preview={preview} />}
        {view === "practise" && !table && <PracticeFloor job={job} data={data} onView={setView} preview={preview} />}
        {view === "scenario" && <ScenarioSim scenarios={data.scenarios} />}
        {view === "stories" && <StoryBank stories={stories[base.id]} questions={data.storyQuestions} onAdd={story => setStories(current => ({ ...current, [base.id]: [...current[base.id], story] }))} />}
        {view === "replay" && <AnswerReplay moments={base.moments} />}
        {view === "readiness" && <Readiness jobId={base.id} rounds={rounds[base.id]} onView={setView} />}
        {view === "intelligence" && <Intelligence data={data} stories={stories[base.id]} onView={setView} />}
      </div>
    </div>
  );
}

/** Design L: the hub is built around the journey to one job, with a page for each way to prepare. */
export function InterviewRoutePage({ job = "developer", view = "route", table = false, plain = false, characters = false }: { job?: StudioJob["id"]; view?: JourneyView; table?: boolean; plain?: boolean; characters?: boolean }) {
  return <HubShell>{preview => <Journey startJob={job} startView={view} table={table} plain={plain} characters={characters} preview={preview} />}</HubShell>;
}
