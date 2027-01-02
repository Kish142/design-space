import { useState } from "react";
import type { ReactNode } from "react";
import type { AskStart } from "../../ask-reskit/pages/AskResKitPage";
import { AskResKitPage } from "../../ask-reskit/pages/AskResKitPage";
import { useFromAsk } from "../from-ask";
import { askChat } from "../page-chat";
import type { ChatMessage } from "../page-chat";
import type { ChatStart } from "./PageChat";

/** What every page chat needs: the chosen design, if it is open, and the way to Ask ResKit. */
export type ChatFrame = { look: "final"; start: ChatStart; ask?: string; onOpenChange: (open: boolean) => void; onAskResKit: (questions: string[], messages: ChatMessage[]) => void };

/** A page with its chat. The page stays as it is while Ask ResKit is open, so changes and the conversation are still there on the way back. */
export function PageWithChat({ title, label, children }: { /** The offer in Ask ResKit to go back. */ title: string; label: string; children: (frame: ChatFrame) => ReactNode }) {
  const from = useFromAsk();
  const [open, setOpen] = useState(!!from);
  /* The question from Ask ResKit starts the chat once. After the user closes it, it opens as usual. */
  const [first, setFirst] = useState(true);
  const [asked, setAsked] = useState<AskStart | null>(null);
  return <>
    <div style={{ display: asked ? "none" : "contents" }}>
      {children({ look: "final", start: from && first ? from.start : open ? "open" : "button", ask: from?.ask, onOpenChange: next => { setOpen(next); setFirst(false); }, onAskResKit: (_, messages) => setAsked(messages.length ? { chat: askChat(messages) } : {}) })}
    </div>
    {asked && <AskResKitPage start={asked} wash pageOffer={answer => (answer.kind === "error" || answer.kind === "off" ? undefined : { title, label, onClick: () => setAsked(null) })} />}
  </>;
}
