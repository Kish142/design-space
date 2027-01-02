import { useState } from "react";
import { AskResKitPage } from "../../ask-reskit/pages/AskResKitPage";
import { ResumeStudioPage } from "../../resume-studio/pages/ResumeStudioPage";
import type { ResumeAssistantApi } from "../../resume-studio/pages/ResumeStudioPage";
import { offerFor, useFromAsk } from "../from-ask";
import { resumeHas, resumeTopic } from "../page-chat";
import { ChangeCard } from "./ChatCards";
import { PageChat } from "./PageChat";
import type { ChatLook, ChatStart } from "./PageChat";

export type Stage = ChatStart | "ask";
const resumeQuestion = { ask: ["Make my first bullet stronger"] };

function ResumeChat({ doc, replaceText, ...chat }: ResumeAssistantApi & { look?: ChatLook; start: ChatStart; ask?: string; onAskResKit: (questions: string[]) => void }) {
  return <PageChat {...chat} topic={resumeTopic(doc)} renderExtra={({ edit }) => edit && <ChangeCard before={edit.before} after={edit.after} why={edit.why}
    applied={resumeHas(doc, edit.after)} canApply={resumeHas(doc, edit.before)} applyLabel="Apply to resume" doneLabel="Added to your resume" staleLabel="You have changed this text since, so I can't replace it."
    onApply={() => replaceText(edit.before, edit.after)} onUndo={() => replaceText(edit.after, edit.before)} />} />;
}

/** The real Resume Builder with its own chat, and the way there and back from Ask ResKit. */
export function PageAssistantDemo({ stage, look }: { stage: Stage; look?: ChatLook }) {
  const from = useFromAsk();
  const [view, setView] = useState<Stage>(from?.start ?? stage);
  const [asked, setAsked] = useState<{ ask?: string[] }>(resumeQuestion);
  if (view === "ask") return <AskResKitPage start={asked} wash pageOffer={offerFor(["rewrite", "review"], { title: "Keep going next to your resume", label: "Continue in Resume Studio", onClick: () => setView("continued") })} />;
  return <ResumeStudioPage variant="c" assistant={api => <ResumeChat {...api} look={look} start={view} ask={from?.ask} onAskResKit={questions => { setAsked(questions.length ? { ask: questions } : {}); setView("ask"); }} />} />;
}
