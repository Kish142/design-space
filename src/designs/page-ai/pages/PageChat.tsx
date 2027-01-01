import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp, Check, ChevronDown, ExternalLink, FileText, X } from "lucide-react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import type { ResumeAssistantApi } from "../../resume-studio/pages/ResumeStudioPage";
import { replyTo, resumeHas, suggestionNote, suggestions } from "../page-chat";
import type { ChatMessage, Edit } from "../page-chat";
import "./page-chat.css";
import "./page-chat-looks.css";

export type ChatStart = "button" | "open" | "thinking" | "answer" | "continued";

/** first: the first version. round: floating chat. beside: takes the editor column, so the preview stays visible. bar: one field that grows. */
export type ChatLook = "first" | "round" | "beside" | "bar" | CornerLook;
/** Redesigns of the round button. The button sits in the empty strip beside the resume page, so it covers no text. */
type CornerLook = "green" | "clean" | "wash" | "compact" | "final";
const cornerLooks: ChatLook[] = ["green", "clean", "wash", "compact", "final"];

function Logo({ size, thinking = false }: { size: number; thinking?: boolean }) {
  return <span className="pc-logo" data-thinking={thinking} aria-hidden="true"><AiIcon size={size} strokeWidth={1.2} /></span>;
}

/* The ring from the Ask ResKit Home, with the animated AI logo inside. */
function Ring({ size, thinking = false }: { size: number; thinking?: boolean }) {
  return <span className="pc-ring" data-thinking={thinking} style={{ width: size, height: size }} aria-hidden="true">
    <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" /><circle className="pc-ring-arc" cx="50" cy="50" r="47" pathLength="100" /></svg><Logo size={Math.round(size * .46)} thinking={thinking} /></span>;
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

export function PageChat({ doc, replaceText, look = "first", start, onAskResKit }: ResumeAssistantApi & { look?: ChatLook; start: ChatStart; onAskResKit: (questions: string[]) => void }) {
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

  const fresh = look !== "first";
  const corner = cornerLooks.includes(look);
  const close = () => { setOpen(false); window.setTimeout(() => button.current?.focus()); };
  const show = () => { setOpen(true); window.setTimeout(() => input.current?.focus()); };
  const send = (text: string) => {
    const question = text.trim();
    if (!question || thinking) return;
    const id = messages.length;
    setMessages(all => [...all, { id, question }]);
    setDraft("");
    input.current?.focus();
    timer.current = window.setTimeout(() => setMessages(all => all.map(m => m.id === id ? { ...m, reply: replyTo(question, doc) } : m)), 1800);
  };

  return <div className="pc" data-look={look === "final" ? "wash" : look} data-button={look === "final" ? "green" : look} data-corner={corner || undefined} data-empty={!messages.length} data-open={open} onKeyDown={e => { if (e.key === "Escape" && open) close(); }}>
    {open && <section className="pc-window" id="page-chat" aria-label="AI chat about this resume">
      <header>
        {fresh ? <Ring size={36} thinking={thinking} /> : <Logo size={20} thinking={thinking} />}
        <div><h2>ResKit AI</h2><small>{look === "final" ? <><FileText size={13} aria-hidden="true" />{doc.title}</> : <>Using {doc.title}</>}</small></div>
        <button type="button" title="Open in Ask ResKit" aria-label="Open in Ask ResKit" disabled={thinking} onClick={() => onAskResKit(messages.map(m => m.question))}><ExternalLink size={16} /></button>
        <button type="button" title="Close" aria-label="Close chat" onClick={close}><X size={17} /></button>
      </header>
      <div className="pc-list" ref={list} aria-live="polite">
        {!messages.length && fresh && <div className="pc-start">
          <div className="pc-hello"><Ring size={56} /><h3>What should we improve?</h3></div>
          <ul>{suggestions.map(s => <li key={s}><button type="button" onClick={() => send(s)}><span><strong>{s}</strong><small>{suggestionNote(s, doc)}</small></span><ArrowRight size={16} aria-hidden="true" /></button></li>)}</ul>
        </div>}
        {!messages.length && !fresh && <div className="pc-empty"><p>What do you want to change in this resume?</p>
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
        {look === "clean" && <small>Using {doc.title}</small>}
      </form>
    </section>}
    {look === "first" ? <button ref={button} type="button" className="pc-button" aria-expanded={open} aria-controls={open ? "page-chat" : undefined} onClick={() => open ? close() : show()}><Logo size={22} thinking={thinking} /> AI chat</button>
      : corner ? <button ref={button} type="button" className="pc-corner" aria-label={open ? "Close AI chat" : "Open AI chat"} aria-expanded={open} aria-controls={open ? "page-chat" : undefined} onClick={() => open ? close() : show()}>{open ? <X size={22} aria-hidden="true" /> : <><Logo size={look === "compact" ? 24 : 27} thinking={thinking} />{look === "compact" && <span>Ask AI</span>}</>}</button>
      : look === "round" ? <button ref={button} type="button" className="pc-round" aria-label={open ? "Close AI chat" : "Open AI chat"} aria-expanded={open} aria-controls={open ? "page-chat" : undefined} onClick={() => open ? close() : show()}>{open ? <ChevronDown size={24} aria-hidden="true" /> : <><span>Ask AI</span><Ring size={52} thinking={thinking} /></>}</button>
      : !open && <button ref={button} type="button" className="pc-pill" aria-expanded={false} onClick={show}><Ring size={34} thinking={thinking} /><span>{look === "bar" ? "Ask about this resume" : "Work on this with AI"}</span>{look === "bar" && <i aria-hidden="true"><ArrowUp size={16} /></i>}</button>}
  </div>;
}
