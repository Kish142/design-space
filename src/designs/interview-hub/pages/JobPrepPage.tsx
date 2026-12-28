import { useState } from "react";
import type { AnswerMode } from "../boss.types";
import { DefenceReview } from "../components/prep/DefenceReview";
import { DefenceSession } from "../components/prep/DefenceSession";
import { PrepHome } from "../components/prep/PrepHome";
import { HubShell } from "../components/HubShell";
import type { Preview } from "../components/HubShell";
import { claimResult, prepJobs } from "../prep-data";
import type { ClaimStatus, PrepAnswer, PrepArea } from "../prep.types";
import "../components/boss/boss.css";
import "../components/prep/prep.css";

type View = { name: "home" } | { name: "session"; claimId: string; attempt: number } | { name: "review"; claimId: string; answers: PrepAnswer[] };

function JobPrep({ initialJob, initialClaim, preview }: { initialJob: string; initialClaim?: string; preview: Preview }) {
  const [jobId, setJobId] = useState(initialJob);
  const [mode, setMode] = useState<AnswerMode>("written");
  const [view, setView] = useState<View>(initialClaim ? { name: "session", claimId: initialClaim, attempt: 0 } : { name: "home" });
  const [updates, setUpdates] = useState<Record<string, ClaimStatus>>({});
  const source = prepJobs.find(item => item.id === jobId) ?? prepJobs[0];
  const newlyDefended = source.claims.filter(claim => claim.status !== "defended" && updates[claim.id] === "defended").length;
  const practised = source.claims.filter(claim => updates[claim.id]).length;
  const job = { ...source, areas: source.areas.map(area => area.id === "experience" ? { ...area, level: Math.min(3, area.level + newlyDefended) as PrepArea["level"], answers: area.answers + practised * 4 } : area) };
  const statuses = Object.fromEntries(job.claims.map(claim => [claim.id, updates[claim.id] ?? claim.status]));
  const home = () => setView({ name: "home" });

  if (view.name === "home") return <PrepHome key={job.id} jobs={prepJobs} job={job} statuses={statuses} mode={mode} onMode={setMode} onJob={setJobId} onDefend={claimId => setView({ name: "session", claimId, attempt: 0 })} preview={preview} />;

  const claim = job.claims.find(item => item.id === view.claimId) ?? job.claims[0];
  if (view.name === "review") return <DefenceReview claim={claim} answers={view.answers} status={statuses[claim.id]} onBack={home} onAgain={() => setView({ name: "session", claimId: claim.id, attempt: Date.now() })} />;
  return (
    <DefenceSession key={view.attempt} job={job} claim={claim} mode={mode} onMode={setMode} onBack={home} onFinish={answers => {
      setUpdates(current => ({ ...current, [claim.id]: claimResult(answers) }));
      setView({ name: "review", claimId: claim.id, answers });
    }} />
  );
}

/** Design G: one job at a time, with its rounds, resume claims and readiness, for any profession. */
export function JobPrepPage({ job, claim }: { job: string; claim?: string }) {
  return <HubShell>{preview => <JobPrep initialJob={job} initialClaim={claim} preview={preview} />}</HubShell>;
}
