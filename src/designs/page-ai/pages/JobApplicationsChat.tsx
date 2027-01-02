import { useState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { AskResKitPage } from "../../ask-reskit/pages/AskResKitPage";
import { formatDate } from "../../job-applications/application-data";
import { JobApplicationsPage } from "../../job-applications/pages/JobApplicationsPage";
import type { JobsAssistantApi } from "../../job-applications/pages/JobApplicationsPage";
import { offerFor, useFromAsk } from "../from-ask";
import type { ChatStart } from "./PageChat";
import { jobTopic, listTopic } from "../job-chat";
import { ChangeCard, LetterCard, RowList } from "./ChatCards";
import { PageChat } from "./PageChat";

/** The chat follows the page: the whole list, or the job that is open. Opening a job keeps the chat open and starts a new conversation. */
function JobChat({ items, job, link, setFollowUp, start, ask, onOpenChange, onAskResKit }: JobsAssistantApi & { start: ChatStart; ask?: string; onOpenChange: (open: boolean) => void; onAskResKit: (questions: string[]) => void }) {
  return <PageChat key={job?.id ?? "list"} look="final" Icon={BriefcaseBusiness} start={start} ask={ask} onOpenChange={onOpenChange} onAskResKit={onAskResKit} topic={job ? jobTopic(job) : listTopic(items)}
    renderExtra={({ rows, letter, followUp }) => <>
      {rows && <RowList rows={rows} link={link} />}
      {letter && <LetterCard text={letter} />}
      {job && followUp && <ChangeCard before={followUp.before ? formatDate(followUp.before) : "No follow-up date"} after={formatDate(followUp.after)} applied={job.followUp === followUp.after} canApply={job.followUp === followUp.before}
        applyLabel="Set follow-up" doneLabel="Follow-up set" staleLabel="You have changed this date since, so I left it as it is." onApply={() => setFollowUp(job.id, followUp.after)} onUndo={() => setFollowUp(job.id, followUp.before)} />}
    </>} />;
}

export function JobApplicationsChatPage() {
  const from = useFromAsk();
  const [open, setOpen] = useState(!!from);
  /* The question from Ask ResKit starts the chat once, for the job it was about. */
  const [first, setFirst] = useState(true);
  const [asked, setAsked] = useState<{ ask?: string[] } | null>(null);
  if (asked) return <AskResKitPage start={asked} wash pageOffer={offerFor(["follow-up", "fit", "prepare", "compare", "which-job"], { title: "Keep going next to your applications", label: "Continue in Job Applications", onClick: () => setAsked(null) })} />;
  return <JobApplicationsPage statsVariant="glow-count" detailVariant="compact" skillWorkflow agenda assistant={api => <JobChat {...api} start={from && first ? from.start : open ? "open" : "button"} ask={from?.ask} onOpenChange={next => { setOpen(next); setFirst(false); }}
    onAskResKit={questions => setAsked(questions.length ? { ask: questions.map(q => api.job && /follow-up message/.test(q) ? `Should I follow up with ${api.job.company}?` : api.job && /prepare/.test(q) ? `What should I prepare for my ${api.job.company} interview?` : q) } : {})} />} />;
}
