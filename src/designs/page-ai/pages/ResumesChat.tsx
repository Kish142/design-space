import { useState } from "react";
import { FileText } from "lucide-react";
import { readApplications } from "../../job-applications/application-store";
import { ResumeStudioOverviewPage } from "../../resume-studio/pages/ResumeStudioOverviewPage";
import type { ResumesAssistantApi } from "../../resume-studio/pages/ResumeStudioOverviewPage";
import { studioBuilderPath } from "../../resume-studio/resume-store";
import { resumesTopic } from "../resumes-chat";
import type { Reply } from "../page-chat";
import { ChangeCard, RowList } from "./ChatCards";
import { PageChat } from "./PageChat";
import { PageWithChat } from "./PageWithChat";

/** The Resume Builder with its own chat. */
const builderLink = (id: string) => studioBuilderPath(id).replace("variant=c", "variant=e");

function CopyCard({ copy, api }: { copy: NonNullable<Reply["copy"]>; api: ResumesAssistantApi }) {
  const made = api.entries.find(({ profile }) => profile.name.toLowerCase() === copy.name.toLowerCase());
  const source = api.entries.find(({ profile }) => profile.id === copy.sourceId);
  /* Undo deletes the copy. A resume is edited in the Resume Builder, so a copy made in this visit has no edits yet. */
  const [fresh, setFresh] = useState(false);
  return <>
    <ChangeCard before="No resume for this job" after={`${copy.name}, copied from ${copy.source}`} applied={!!made} canApply={!!source} applyLabel="Create resume" doneLabel={fresh ? "Resume created" : "You already have this resume"} staleLabel={`${copy.source} is no longer here, so I can't copy it.`}
      onApply={() => { api.copyProfile(copy.name, copy.sourceId); setFresh(true); }} onUndo={made && fresh ? () => { api.removeProfile(made.profile.id); setFresh(false); } : undefined} />
    {made && <RowList rows={[{ id: made.profile.id, label: "Open this resume", note: "Change it for this job" }]} link={builderLink} />}
  </>;
}

export function ResumesChatPage() {
  const [job] = useState(() => readApplications().find(({ status }) => status === "interviewing"));
  return <PageWithChat title="Keep going next to your resumes" label="Continue in Resume Studio">{frame =>
    <ResumeStudioOverviewPage assistant={api => <PageChat {...frame} Icon={FileText} topic={resumesTopic(api, job)} renderExtra={({ rows, copy }) => <>
      {rows && <RowList rows={rows} link={builderLink} />}
      {copy && <CopyCard copy={copy} api={api} />}
    </>} />} />}</PageWithChat>;
}
