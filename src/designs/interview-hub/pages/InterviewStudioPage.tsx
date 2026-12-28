import { useState } from "react";
import { HubShell } from "../components/HubShell";
import type { Preview } from "../components/HubShell";
import { CodingPractice } from "../components/studio/CodingPractice";
import { CustomBuilder } from "../components/studio/CustomBuilder";
import { InterviewReport } from "../components/studio/InterviewReport";
import { LiveInterview } from "../components/studio/LiveInterview";
import { McqPractice } from "../components/studio/McqPractice";
import { StudioHome } from "../components/studio/StudioHome";
import { InterviewerStyleContext } from "../interviewer-style";
import type { InterviewerStyle } from "../interviewer-style";
import { defaultSetup, studioJobs } from "../studio-data";
import type { Setup, StudioJob, StudioView } from "../studio.types";
import "../components/boss/boss.css";
import "../components/studio/studio.css";

const today = "29 Oct";

function Studio({ startJob, startView, preview }: { startJob: StudioJob["id"]; startView: StudioView; preview: Preview }) {
  const [jobId, setJobId] = useState(startJob);
  const [view, setView] = useState(startView);
  const job = studioJobs.find(item => item.id === jobId) ?? studioJobs[0];
  const [setup, setSetup] = useState<Setup>(() => defaultSetup(job));
  const [reportDate, setReportDate] = useState(today);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const patch = (change: Partial<Setup>) => setSetup(current => ({ ...current, ...change }));
  const home = () => { patch({ momentIds: job.moments.map(moment => moment.id) }); setView("home"); };

  function changeJob(id: StudioJob["id"]) {
    setJobId(id);
    setSetup(defaultSetup(studioJobs.find(item => item.id === id) ?? job));
    setMcqAnswers({});
  }

  if (view === "custom") return <CustomBuilder job={job} setup={setup} onSetup={patch} onBack={home} onStart={() => setView("live")} />;
  if (view === "live") return <LiveInterview job={job} setup={setup} onLeave={home} onFinish={() => { setReportDate(today); setView("report"); }} />;
  if (view === "report") return <InterviewReport job={job} setup={setup} date={reportDate} onBack={home} onRetry={momentId => { if (momentId) patch({ momentIds: [momentId], minutes: 10 }); setView("live"); }} preview={preview} />;
  if (view === "mcq") return <McqPractice job={job} answers={mcqAnswers} onAnswer={(id, choice) => setMcqAnswers(current => ({ ...current, [id]: choice }))} onBack={home} />;
  if (view === "coding") return <CodingPractice job={job} onBack={home} />;
  return <StudioHome jobs={studioJobs} job={job} setup={setup} mcqLeft={job.mcq.filter(item => mcqAnswers[item.id] === undefined).length} onJob={changeJob} onSetup={patch} onView={setView} onReport={id => { const session = job.sessions.find(item => item.id === id); if (session) setSetup({ ...defaultSetup(job), level: session.level }); setReportDate(session?.date ?? today); setView("report"); }} preview={preview} />;
}

/** Design J: the complete Interview Hub. One flow from choosing interviewers to the rated report. */
export function InterviewStudioPage({ job = "developer", view = "home", choosable = false }: { job?: StudioJob["id"]; view?: StudioView; choosable?: boolean }) {
  const [style, setStyle] = useState<InterviewerStyle>(choosable ? "cartoon" : "professional");
  return <InterviewerStyleContext.Provider value={{ style, choosable, setStyle }}><HubShell>{preview => <Studio startJob={job} startView={view} preview={preview} />}</HubShell></InterviewerStyleContext.Provider>;
}
