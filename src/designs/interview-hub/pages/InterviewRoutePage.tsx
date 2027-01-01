import { useState } from "react";
import { HubShell } from "../components/HubShell";
import type { Preview } from "../components/HubShell";
import { AnswerReplay } from "../components/journey/AnswerReplay";
import { EditRounds } from "../components/journey/EditRounds";
import { Explore } from "../components/journey/Explore";
import { InterviewSetup } from "../components/journey/InterviewSetup";
import { InterviewRoom } from "../components/journey/InterviewRoom";
import { Intelligence } from "../components/journey/Intelligence";
import { JobMatch } from "../components/journey/JobMatch";
import { JourneyPlan } from "../components/journey/JourneyPlan";
import { PlanRoom } from "../components/journey/PlanRoom";
import { PracticeRooms } from "../components/journey/PracticeRooms";
import { PracticeFloor } from "../components/journey/PracticeFloor";
import { Readiness } from "../components/journey/Readiness";
import { ReadyBoard } from "../components/journey/ReadyBoard";
import { ReplayReview } from "../components/journey/ReplayReview";
import { RoundsEditor } from "../components/journey/RoundsEditor";
import { RouteHome } from "../components/journey/RouteHome";
import { ScenarioSim } from "../components/journey/ScenarioSim";
import { SkillPractice } from "../components/journey/SkillPractice";
import { StoryBank } from "../components/journey/StoryBank";
import { StoryShelf } from "../components/journey/StoryShelf";
import { TableRoom } from "../components/journey/TableRoom";
import { CodingPractice } from "../components/studio/CodingPractice";
import { InterviewReport } from "../components/studio/InterviewReport";
import { LiveInterview } from "../components/studio/LiveInterview";
import { McqPractice } from "../components/studio/McqPractice";
import { castFor, characterCast } from "../cast-data";
import { fieldOf, interviewFor } from "../explore-data";
import type { ExplorePart, Pick, ReadyPick } from "../explore.types";
import { InterviewerStyleContext } from "../interviewer-style";
import { journeyJobs, peopleFor } from "../journey-data";
import type { FaceStyle, JourneyView, Round, Story } from "../journey.types";
import type { AreaId } from "../prep.types";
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

function Journey({ startJob, startView, table, plain, characters, explore, startPart, preview }: { startJob: StudioJob["id"]; startView: JourneyView; table: boolean; plain: boolean; characters: boolean; explore: boolean; startPart: ExplorePart; preview: Preview }) {
  const [jobId, setJobId] = useState(startJob);
  const [view, setView] = useState(startView);
  const [rounds, setRounds] = useState<Record<string, Round[]>>(() => Object.fromEntries(journeyJobs.map(item => [item.id, item.rounds])));
  const [stories, setStories] = useState<Record<string, Story[]>>(() => Object.fromEntries(journeyJobs.map(item => [item.id, item.stories])));
  const [faceStyle, setFaceStyle] = useState<FaceStyle>(characters ? "three" : "professional");
  /** Short notes people add as proof for a skill in the job description. */
  const [proof, setProof] = useState<Record<string, Record<string, string>>>({});
  /** Questions people remember from a finished round, and their own questions for the stories page. */
  const [asked, setAsked] = useState<Record<string, Record<string, string>>>({});
  const [ownQuestions, setOwnQuestions] = useState<Record<string, string[]>>({});
  const [skill, setSkill] = useState<AreaId>();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const base = studioJobs.find(item => item.id === jobId) ?? studioJobs[0];
  const data = journeyJobs.find(item => item.id === base.id) ?? journeyJobs[0];
  const people = peopleFor(base, data.extraPeople);
  // The table in Design P can also seat more people and the AI characters.
  const cast = table && !plain ? [...people, ...(characters ? characterCast : castFor)(base.id)] : people;
  const ownJob: StudioJob = { ...base, seats: cast, moments: base.moments.map(moment => ({ ...moment, followUp: data.followUps[moment.id] })) };
  const [pick, setPick] = useState<Pick>({ company: "", level: "medium" });
  const [part, setPart] = useState(startPart);
  /** Set while you practise for a role from Start here instead of your own job. */
  const [trying, setTrying] = useState<ReadyPick>();
  const tried = trying && interviewFor(trying, cast);
  const job = tried?.job ?? ownJob;
  const extra: Partial<Setup> = { ...(table ? { setting: "room" as const } : {}), ...(characters ? { seatIds: ["ai-arjun", "ai-meera", "ai-kofi"] } : {}) };
  const [setup, setSetup] = useState<Setup>(() => ({ ...startSetup(base), ...extra }));
  const patch = (change: Partial<Setup>) => setSetup(current => ({ ...current, ...change }));
  const goRoom = () => setView("room");
  const practise = (id: AreaId) => { setSkill(id); setView("practise"); };

  function changeJob(id: StudioJob["id"]) {
    setTrying(undefined);
    setSkill(undefined);
    setJobId(id);
    setSetup({ ...startSetup(studioJobs.find(item => item.id === id) ?? base), ...extra });
    setAnswers({});
  }
  /** The person you meet in a round leads the interview, and speaks first. */
  function rehearse(round: Round) {
    setSetup(current => ({ ...(trying ? { ...startSetup(ownJob), ...extra } : current), seatIds: [round.seatId] }));
    setTrying(undefined);
    setView("live");
  }

  /** Opens the interview room with only one question, to answer it again. */
  function answerAgain(momentId: string) {
    setTrying(undefined);
    const ready = { ...startSetup(ownJob), ...extra };
    setSetup({ ...ready, seatIds: ready.seatIds.slice(0, 1), momentIds: [momentId], minutes: 10 });
    setView("live");
  }

  function tryRole() {
    if (!pick.role) return;
    const ready: ReadyPick = { ...pick, role: pick.role };
    setTrying(ready);
    // The character shown on Start here opens the interview.
    const host = `ai-${fieldOf(ready.role).look}`;
    setSetup({ ...startSetup(interviewFor(ready, cast).job), ...extra, seatIds: [host, ...["ai-arjun", "ai-meera", "ai-kofi"].filter(id => id !== host)].slice(0, 3), level: pick.level });
    goRoom();
  }
  // A picked role lives in the interview room. The other pages stay about your own job.
  const onTry = Boolean(trying) && view === "room";

  const bare = view === "live" || view === "report" || view === "mcq" || view === "coding";
  const hidden = explore && (setup.setting === "phone" || faceStyle === "initials" || faceStyle === "voice");
  const faces = plain || hidden ? "monogram" : faceStyle === "cartoon" ? "cartoon" : "professional";

  if (bare) return (
    <InterviewerStyleContext.Provider value={{ style: faces, choosable: false, setStyle: () => {} }}>
      {view === "live" && <LiveInterview plain={explore} job={job} setup={setup} onLeave={goRoom} onFinish={() => setView("report")} />}
      {view === "report" && <InterviewReport job={job} setup={setup} date="29 Oct" onBack={() => setView(trying ? "explore" : "route")} onRetry={momentId => { if (momentId) patch({ momentIds: [momentId], minutes: 10 }); setView("live"); }} preview={preview} />}
      {view === "mcq" && <McqPractice job={ownJob} answers={answers} onAnswer={(id, choice) => setAnswers(current => ({ ...current, [id]: choice }))} onBack={() => setView("practise")} />}
      {view === "coding" && <CodingPractice job={ownJob} onBack={() => setView("practise")} />}
    </InterviewerStyleContext.Provider>
  );

  return (
    <div className="st ivj">
      <header className="ivj-top">
        <h1>Interview Hub</h1>
        <div className="ivj-jobs" role="group" aria-label="Job">{studioJobs.map(item => <button key={item.id} type="button" aria-pressed={item.id === base.id && !onTry && view !== "explore"} onClick={() => { changeJob(item.id); if (view === "explore") setView("route"); }}><strong>{item.role}</strong>{item.place}</button>)}{trying && <button type="button" aria-pressed={onTry} onClick={goRoom}><strong>{trying.role.name}</strong>{trying.company || "Any company"}</button>}</div>
      </header>
      <nav className="ivj-tabs" aria-label="Interview Hub sections">{(explore ? [{ view: "explore" as const, label: "Start here" }, ...tabs.map(tab => tab.view === "practise" ? { ...tab, label: "Skill practice" } : tab)] : tabs).map(tab => <button key={tab.view} type="button" aria-current={tab.view === (parent[view] ?? view) ? "page" : undefined} onClick={() => setView(tab.view)}>{tab.label}</button>)}</nav>
      <div className="ivj-body" key={`${base.id}-${view}`}>
        {view === "explore" && <Explore part={part} onPart={setPart} pick={pick} onPick={setPick} onTry={tryRole} />}
        {view === "route" && explore && <JourneyPlan data={data} rounds={rounds[base.id]} people={people} stories={stories[base.id]} asked={asked[base.id] ?? {}} onAsked={(id, text) => setAsked(current => ({ ...current, [base.id]: { ...current[base.id], [id]: text } }))} onRound={(id, change) => setRounds(current => ({ ...current, [base.id]: current[base.id].map(item => item.id === id ? { ...item, ...change } : item) }))} onView={setView} onSkill={practise} onRehearse={rehearse} />}
        {view === "route" && !explore && <RouteHome plain={plain} job={ownJob} data={data} rounds={rounds[base.id]} people={people} onView={setView} onRehearse={rehearse} />}
        {view === "rounds" && explore && <RoundsEditor rounds={rounds[base.id]} people={people} onChange={next => setRounds(current => ({ ...current, [base.id]: next }))} onDone={() => setView("route")} />}
        {view === "rounds" && !explore && <EditRounds rounds={rounds[base.id]} people={people} onChange={next => setRounds(current => ({ ...current, [base.id]: next }))} onDone={() => setView("route")} />}
        {view === "room" && plain && <PlanRoom job={job} people={people} setup={setup} onSetup={patch} onStart={() => setView("live")} />}
        {view === "room" && explore && <InterviewSetup general={Boolean(trying)} job={job} people={tried?.people ?? cast} setup={setup} style={faceStyle} onStyle={setFaceStyle} onSetup={patch} onStart={() => setView("live")} />}
        {view === "room" && table && !plain && !explore && <TableRoom characters={characters} general={Boolean(trying)} job={job} people={tried?.people ?? cast} setup={setup} style={faceStyle} onStyle={setFaceStyle} onSetup={patch} onStart={() => setView("live")} />}
        {view === "room" && !table && <InterviewRoom job={job} people={people} setup={setup} style={faceStyle} onStyle={setFaceStyle} onSetup={patch} onStart={() => setView("live")} />}
        {view === "practise" && explore && <SkillPractice startSkill={skill} job={ownJob} data={data} rounds={rounds[base.id]} stories={stories[base.id]} answers={answers} onAnswer={(id, choice) => setAnswers(current => ({ ...current, [id]: choice }))} onView={setView} />}
        {view === "practise" && table && !explore && <PracticeRooms plain={plain} job={ownJob} data={data} people={people} rounds={rounds[base.id]} stories={stories[base.id]} answers={answers} onAnswer={(id, choice) => setAnswers(current => ({ ...current, [id]: choice }))} onView={setView} preview={preview} />}
        {view === "practise" && !table && <PracticeFloor job={ownJob} data={data} onView={setView} preview={preview} />}
        {view === "scenario" && <ScenarioSim scenarios={data.scenarios} />}
        {view === "stories" && explore && <StoryShelf stories={stories[base.id]} questions={[...data.storyQuestions, ...(ownQuestions[base.id] ?? [])]} onSave={story => setStories(current => { const list = current[base.id]; return { ...current, [base.id]: list.some(item => item.id === story.id) ? list.map(item => item.id === story.id ? story : item) : [...list, story] }; })} onAsk={question => setOwnQuestions(current => ({ ...current, [base.id]: [...(current[base.id] ?? []), question] }))} />}
        {view === "stories" && !explore && <StoryBank stories={stories[base.id]} questions={data.storyQuestions} onAdd={story => setStories(current => ({ ...current, [base.id]: [...current[base.id], story] }))} />}
        {view === "replay" && explore && <ReplayReview job={base} onAgain={answerAgain} />}
        {view === "replay" && !explore && <AnswerReplay moments={base.moments} />}
        {view === "readiness" && explore && <ReadyBoard job={ownJob} rounds={rounds[base.id]} onSkill={practise} />}
        {view === "readiness" && !explore && <Readiness jobId={base.id} rounds={rounds[base.id]} onView={setView} />}
        {view === "intelligence" && explore && <JobMatch data={data} stories={stories[base.id]} notes={proof[base.id] ?? {}} onNote={(skill, text) => setProof(current => ({ ...current, [base.id]: { ...current[base.id], [skill]: text } }))} onView={setView} />}
        {view === "intelligence" && !explore && <Intelligence data={data} stories={stories[base.id]} onView={setView} />}
      </div>
    </div>
  );
}

/** Design L: the hub is built around the journey to one job, with a page for each way to prepare. */
export function InterviewRoutePage({ job = "developer", view = "route", table = false, plain = false, characters = false, explore = false, part = "roles" }: { job?: StudioJob["id"]; view?: JourneyView; table?: boolean; plain?: boolean; characters?: boolean; explore?: boolean; part?: ExplorePart }) {
  return <HubShell>{preview => <Journey startJob={job} startView={view} table={table} plain={plain} characters={characters} explore={explore} startPart={part} preview={preview} />}</HubShell>;
}
