import { Mail } from "lucide-react";
import { MailPage } from "../../career-inbox/pages/MailPage";
import { mailTopic } from "../mail-chat";
import { LetterCard, RowList } from "./ChatCards";
import { PageChat } from "./PageChat";
import { PageWithChat } from "./PageWithChat";

/** The chat follows the open email. Another email keeps the chat open and starts a new conversation. */
export function InboxChatPage() {
  return <PageWithChat title="Keep going next to your email" label="Continue in Career Inbox">{frame =>
    <MailPage assistant={api => <PageChat {...frame} key={api.item.id} Icon={Mail} topic={mailTopic(api)} renderExtra={({ rows, letter }) => <>
      {letter && <LetterCard text={letter} open={{ label: "Open reply box", onClick: api.openReply }} />}
      {rows && <RowList rows={rows} onPick={api.openEmail} />}
    </>} />} />}</PageWithChat>;
}
