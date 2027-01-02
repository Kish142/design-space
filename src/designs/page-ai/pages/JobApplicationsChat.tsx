import { useState } from "react";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { Link } from "react-router";
import { AskResKitPage } from "../../ask-reskit/pages/AskResKitPage";
import { formatDate } from "../../job-applications/application-data";
import { JobApplicationsPage } from "../../job-applications/pages/JobApplicationsPage";
import type { JobsAssistantApi } from "../../job-applications/pages/JobApplicationsPage";
import { jobTopic, listTopic } from "../job-chat";
import { ChangeCard, LetterCard } from "./ChatCards";
import { PageChat } from "./PageChat";

/** The chat follows the page: the whole list, or the job that is open. Opening a job keeps the chat open and starts a new conversation. */
function JobChat({ items, job, link, setFollowUp, open, onOpenChange, onAskResKit }: JobsAssistantApi & { open: boolean; onOpenChange: (open: boolean) => void; onAskResKit: (questions: string[]) => void }) {
  return <PageChat key={job?.id ?? "list"} look="final" Icon={BriefcaseBusiness} start={open ? "open" : "button"} onOpenChange={onOpenChange} onAskResKit={onAskResKit} topic={job ? jobTopic(job) : listTopic(items)}
    renderExtra={({ jobs, letter, followUp }) => <>
      {jobs && <ul className="pc-jobs">{jobs.map(j => <li key={j.id}><Link to={link(j.id)}><span><strong>{j.label}</strong><small>{j.note}</small></span><ArrowRight size={16} aria-hidden="true" /></Link></li>)}</ul>}
      {letter && <LetterCard text={letter} />}
      {job && followUp && <ChangeCard before={followUp.before ? formatDate(followUp.before) : "No follow-up date"} after={formatDate(followUp.after)} applied={job.followUp === followUp.after} canApply={job.followUp === followUp.before}
        applyLabel="Set follow-up" doneLabel="Follow-up set" staleLabel="You have changed this date since, so I left it as it is." onApply={() => setFollowUp(job.id, followUp.after)} onUndo={() => setFollowUp(job.id, followUp.before)} />}
    </>} />;
}

export function JobApplicationsChatPage() {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<{ ask?: string[] } | null>(null);
  if (asked) return <AskResKitPage start={asked} wash pageOffer={{ kinds: ["follow-up", "fit", "prepare", "compare", "which-job"], title: "Keep going next to your applications", label: "Continue in Job Applications", onClick: () => setAsked(null) }} />;
  return <JobApplicationsPage statsVariant="glow-count" detailVariant="compact" skillWorkflow agenda assistant={api => <JobChat {...api} open={open} onOpenChange={setOpen}
    onAskResKit={questions => setAsked(questions.length ? { ask: questions.map(q => api.job && /follow-up message/.test(q) ? `Should I follow up with ${api.job.company}?` : api.job && /prepare/.test(q) ? `What should I prepare for my ${api.job.company} interview?` : q) } : {})} />} />;
}
