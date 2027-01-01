import { useState } from "react";
import { AskResKitPage } from "../../ask-reskit/pages/AskResKitPage";
import { ResumeStudioPage } from "../../resume-studio/pages/ResumeStudioPage";
import { PageChat } from "./PageChat";
import type { ChatLook, ChatStart } from "./PageChat";

export type Stage = ChatStart | "ask";
const resumeQuestion = { ask: ["Make my first bullet stronger"] };

/** The real Resume Builder with its own chat, and the way there and back from Ask ResKit. */
export function PageAssistantDemo({ stage, look }: { stage: Stage; look?: ChatLook }) {
  const [view, setView] = useState<Stage>(stage);
  const [asked, setAsked] = useState<{ ask?: string[] }>(resumeQuestion);
  if (view === "ask") return <AskResKitPage start={asked} wash onResumePage={() => setView("continued")} />;
  return <ResumeStudioPage variant="c" assistant={api => <PageChat {...api} look={look} start={view} onAskResKit={questions => { setAsked(questions.length ? { ask: questions } : {}); setView("ask"); }} />} />;
}
