import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, ExternalLink, X } from "lucide-react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import type { ResumeAssistantApi } from "../../resume-studio/pages/ResumeStudioPage";
import { replyTo, resumeHas, suggestions } from "../page-chat";
import type { ChatMessage, Edit } from "../page-chat";
import "./page-chat.css";

export type ChatStart = "button" | "open" | "thinking" | "answer" | "continued";

function Logo({ size, thinking = false }: { size: number; thinking?: boolean }) {
  return <span className="pc-logo" data-thinking={thinking} aria-hidden="true"><AiIcon size={size} strokeWidth={1.2} /></span>;
}

function EditCard({ edit, doc, replaceText }: ResumeAssistantApi & { edit: Edit }) {
  const applied = resumeHas(doc, edit.after);
  const canApply = resumeHas(doc, edit.before);
  return <div className="pc-edit">
    <dl><dt>Now</dt><dd>{edit.before}</dd><dt>New</dt><dd data-new>{edit.after}</dd></dl>
    <p>{edit.why}</p>
    {applied ? <p className="pc-applied" role="status"><Check size={15} aria-hidden="true" /> Added to your resume <button type="button" onClick={() => replaceText(edit.after, edit.before)}>Undo</button></p>
      : canApply ? <button type="button" className="pc-apply" onClick={() => replaceText(edit.before, edit.after)}>Apply to resume</button>
      : <p role="status">You have changed this text since, so I can't replace it.</p>}
  </div>;
}

export function PageChat({ doc, replaceText, start, onAskResKit }: ResumeAssistantApi & { start: ChatStart; onAskResKit: (questions: string[]) => void }) {
  const [open, setOpen] = useState(start !== "button");
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (start === "button" || start === "open") return [];
    const question = suggestions[0];
    return [{ id: 0, question, fromAsk: start === "continued", reply: start === "thinking" ? undefined : replyTo(question, doc) }];
  });
  const [draft, setDraft] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const thinking = messages.some(m => !m.reply);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { if (messages.length > 1) list.current?.scrollTo({ top: list.current.scrollHeight }); }, [messages]);

  const close = () => { setOpen(false); button.current?.focus(); };
  const send = (text: string) => {
    const question = text.trim();
    if (!question || thinking) return;
    const id = messages.length;
    setMessages(all => [...all, { id, question }]);
    setDraft("");
    input.current?.focus();
    timer.current = window.setTimeout(() => setMessages(all => all.map(m => m.id === id ? { ...m, reply: replyTo(question, doc) } : m)), 1800);
  };

  return <div className="pc" onKeyDown={e => { if (e.key === "Escape" && open) close(); }}>
    {open && <section className="pc-window" id="page-chat" aria-label="AI chat about this resume">
      <header>
        <Logo size={20} thinking={thinking} />
        <div><h2>ResKit AI</h2><small>Using {doc.title}</small></div>
        <button type="button" title="Open in Ask ResKit" aria-label="Open in Ask ResKit" disabled={thinking} onClick={() => onAskResKit(messages.map(m => m.question))}><ExternalLink size={16} /></button>
        <button type="button" title="Close" aria-label="Close chat" onClick={close}><X size={17} /></button>
      </header>
      <div className="pc-list" ref={list} aria-live="polite">
        {!messages.length && <div className="pc-empty"><p>What do you want to change in this resume?</p>
          {suggestions.map(s => <button type="button" key={s} onClick={() => send(s)}>{s}</button>)}</div>}
        {messages.map(m => <div className="pc-turn" key={m.id}>
          {m.fromAsk && <p className="pc-from">Continued from Ask ResKit</p>}
          <p className="pc-question">{m.question}</p>
          {m.reply ? <div className="pc-reply"><p>{m.reply.text}</p>
            {m.reply.points && <ul>{m.reply.points.map(p => <li key={p}>{p}</li>)}</ul>}
            {m.reply.edit && <EditCard edit={m.reply.edit} doc={doc} replaceText={replaceText} />}</div>
            : <p className="pc-thinking"><Logo size={18} thinking /> Reading your resume</p>}
        </div>)}
      </div>
      <form onSubmit={e => { e.preventDefault(); send(draft); }}>
        <input ref={input} aria-label="Ask about this resume" placeholder="Ask about this resume" value={draft} onChange={e => setDraft(e.target.value)} />
        <button type="submit" aria-label="Send" disabled={!draft.trim() || thinking}><ArrowUp size={17} /></button>
      </form>
    </section>}
    <button ref={button} type="button" className="pc-button" aria-expanded={open} aria-controls={open ? "page-chat" : undefined} onClick={() => open ? close() : setOpen(true)}><Logo size={22} thinking={thinking} /> AI chat</button>
  </div>;
}
