import { useState } from "react";
import type { ReactNode } from "react";
import type { AskStart } from "../../ask-reskit/pages/AskResKitPage";
import { AskResKitPage } from "../../ask-reskit/pages/AskResKitPage";
import type { AnswerKind } from "../../ask-reskit/ask-answers";
import { askChat } from "../page-chat";
import type { ChatMessage } from "../page-chat";

const everyAnswer: AnswerKind[] = ["general", "fit", "which-resume", "review", "rewrite", "which-job", "tailor", "prepare", "mistake", "lesson", "scam", "memory", "career", "compare", "follow-up", "web"];

/** What every page chat needs: the chosen design, if it is open, and the way to Ask ResKit. */
export type ChatFrame = { look: "final"; start: "open" | "button"; onOpenChange: (open: boolean) => void; onAskResKit: (questions: string[], messages: ChatMessage[]) => void };

/** A page with its chat. The page stays as it is while Ask ResKit is open, so changes and the conversation are still there on the way back. */
export function PageWithChat({ title, label, children }: { /** The offer in Ask ResKit to go back. */ title: string; label: string; children: (frame: ChatFrame) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<AskStart | null>(null);
  return <>
    <div style={{ display: asked ? "none" : "contents" }}>
      {children({ look: "final", start: open ? "open" : "button", onOpenChange: setOpen, onAskResKit: (_, messages) => setAsked(messages.length ? { chat: askChat(messages) } : {}) })}
    </div>
    {asked && <AskResKitPage start={asked} wash pageOffer={{ kinds: everyAnswer, title, label, onClick: () => setAsked(null) }} />}
  </>;
}
