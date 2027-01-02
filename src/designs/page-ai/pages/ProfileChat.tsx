import { useState } from "react";
import { UserRound } from "lucide-react";
import { applicationPath } from "../../job-applications/application-data";
import { readApplications } from "../../job-applications/application-store";
import { MyProfilePage } from "../../my-profile/pages/MyProfilePage";
import { isSection, profileTopic } from "../profile-chat";
import { ChangeCard, RowList } from "./ChatCards";
import { PageChat } from "./PageChat";
import { PageWithChat } from "./PageWithChat";

export function ProfileChatPage() {
  const [jobs] = useState(readApplications);
  return <PageWithChat title="Keep going next to your profile" label="Continue in My Profile">{frame =>
    <MyProfilePage variant="b" profileStyle="forest" snapshotStyle="refined-metrics" assistant={api => <PageChat {...frame} Icon={UserRound} topic={profileTopic(api, jobs)} renderExtra={({ edit, rows }) => <>
      {edit && <ChangeCard before={edit.before} after={edit.after} why={edit.why} applied={api.summary === edit.after} canApply={api.summary === edit.before} applyLabel="Use this summary" doneLabel="Added to your profile"
        staleLabel="You have changed this text since, so I can't replace it." onApply={() => api.setSummary(edit.after)} onUndo={() => api.setSummary(edit.before)} />}
      {rows && (isSection(api, rows[0].id)
        ? api.editing ? <p role="status">Save or close the open form first. Then you can open these sections.</p> : <RowList rows={rows} onPick={api.openSection} />
        : <RowList rows={rows} link={id => `${applicationPath}?variant=k&application=${encodeURIComponent(id)}`} />)}
    </>} />} />}</PageWithChat>;
}
