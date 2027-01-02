import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp, ChevronDown, ExternalLink, FileText, X } from "lucide-react";
import type { ComponentType, CSSProperties, ReactNode } from "react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import type { ChatMessage, ChatTopic, Reply } from "../page-chat";
import "./page-chat.css";
import "./page-chat-looks.css";
import "./page-chat-motion.css";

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

/* The answer appears word by word. The cards under it wait until the words are done. */
const wordMs = 45;
function Words({ text }: { text: string }) {
  return <p>{text.split(" ").map((word, i) => <span key={i}><span className="pc-word" style={{ animationDelay: `${i * wordMs}ms` }}>{word}</span> </span>)}</p>;
}

export function PageChat({ ask, topic, renderExtra, Icon = FileText, look = "first", start, onOpenChange, onAskResKit }: { /** The question to start with. The first suggestion when not set. */ ask?: string; topic: ChatTopic; /** Cards and buttons under an answer. They belong to the page, because they change it. */ renderExtra?: (reply: Reply) => ReactNode; Icon?: ComponentType<{ size?: number }>; look?: ChatLook; start: ChatStart; onOpenChange?: (open: boolean) => void; onAskResKit: (questions: string[], messages: ChatMessage[]) => void }) {
  const [open, setOpen] = useState(start !== "button");
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (start === "button" || start === "open") return [];
    const question = ask ?? topic.suggestions[0].question;
    return [{ id: 0, question, fromAsk: start === "continued", reply: start === "thinking" ? undefined : topic.replyTo(question) }];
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
  const close = () => { setOpen(false); onOpenChange?.(false); window.setTimeout(() => button.current?.focus()); };
  const show = () => { setOpen(true); onOpenChange?.(true); window.setTimeout(() => input.current?.focus()); };
  const send = (text: string) => {
    const question = text.trim();
    if (!question || thinking) return;
    const id = messages.length;
    setMessages(all => [...all, { id, question }]);
    setDraft("");
    input.current?.focus();
    timer.current = window.setTimeout(() => setMessages(all => all.map(m => m.id === id ? { ...m, reply: topic.replyTo(question) } : m)), 1800);
  };

  return <div className="pc" data-look={look === "final" ? "wash" : look} data-button={look === "final" ? "green" : look} data-corner={corner || undefined} data-motion={look === "final" || undefined} data-thinking={thinking} data-empty={!messages.length} data-open={open} onKeyDown={e => { if (e.key === "Escape" && open) close(); }}>
    {open && <section className="pc-window" id="page-chat" aria-label={`AI chat about ${topic.title}`}>
      <header>
        {fresh ? <Ring size={36} thinking={thinking} /> : <Logo size={20} thinking={thinking} />}
        <div><h2>ResKit AI</h2><small>{look === "final" ? <><Icon size={13} /><span>{topic.title}</span></> : <>Using {topic.title}</>}</small></div>
        <button type="button" title="Open in Ask ResKit" aria-label="Open in Ask ResKit" disabled={thinking} onClick={() => onAskResKit(messages.map(m => m.question), messages)}><ExternalLink size={16} /></button>
        <button type="button" title="Close" aria-label="Close chat" onClick={close}><X size={17} /></button>
      </header>
      <div className="pc-list" ref={list} aria-live="polite">
        {!messages.length && fresh && <div className="pc-start">
          {look === "final" && <div className="pc-sky" aria-hidden="true"><i /><i /><i /></div>}
          <div className="pc-hello"><Ring size={56} /><h3>{topic.heading}</h3></div>
          <ul>{topic.suggestions.map(s => <li key={s.question}><button type="button" onClick={() => send(s.question)}><span><strong>{s.question}</strong><small>{s.note}</small></span><ArrowRight size={16} aria-hidden="true" /></button></li>)}</ul>
        </div>}
        {!messages.length && !fresh && <div className="pc-empty"><p>{topic.heading}</p>
          {topic.suggestions.map(s => <button type="button" key={s.question} onClick={() => send(s.question)}>{s.question}</button>)}</div>}
        {messages.map(m => <div className="pc-turn" key={m.id}>
          {m.fromAsk && <p className="pc-from">Continued from Ask ResKit</p>}
          <p className="pc-question">{m.question}</p>
          {m.reply ? <div className="pc-reply" style={{ "--pc-wait": `${m.reply.text.split(" ").length * wordMs}ms` } as CSSProperties}>{look === "final" ? <Words text={m.reply.text} /> : <p>{m.reply.text}</p>}
            {m.reply.points && <ul>{m.reply.points.map(p => <li key={p}>{p}</li>)}</ul>}
            {renderExtra?.(m.reply)}</div>
            : <p className="pc-thinking"><Logo size={18} thinking /> <span>{topic.reading}</span></p>}
        </div>)}
      </div>
      <form onSubmit={e => { e.preventDefault(); send(draft); }}>
        <input ref={input} aria-label={`Ask about ${topic.title}`} placeholder={`Ask about ${["resume", "job", "email"].includes(topic.noun) ? "this" : "your"} ${topic.noun}`} value={draft} onChange={e => setDraft(e.target.value)} />
        <button type="submit" aria-label="Send" disabled={!draft.trim() || thinking}><ArrowUp size={17} /></button>
        {look === "clean" && <small>Using {topic.title}</small>}
      </form>
    </section>}
    {look === "first" ? <button ref={button} type="button" className="pc-button" aria-expanded={open} aria-controls={open ? "page-chat" : undefined} onClick={() => open ? close() : show()}><Logo size={22} thinking={thinking} /> AI chat</button>
      : corner ? <button ref={button} type="button" className="pc-corner" aria-label={open ? "Close AI chat" : "Open AI chat"} aria-expanded={open} aria-controls={open ? "page-chat" : undefined} onClick={() => open ? close() : show()}>{open ? <X size={22} aria-hidden="true" /> : <>{look === "final" && <i className="pc-orbit" />}<Logo size={look === "compact" ? 24 : 27} thinking={thinking} />{look === "compact" && <span>Ask AI</span>}</>}</button>
      : look === "round" ? <button ref={button} type="button" className="pc-round" aria-label={open ? "Close AI chat" : "Open AI chat"} aria-expanded={open} aria-controls={open ? "page-chat" : undefined} onClick={() => open ? close() : show()}>{open ? <ChevronDown size={24} aria-hidden="true" /> : <><span>Ask AI</span><Ring size={52} thinking={thinking} /></>}</button>
      : !open && <button ref={button} type="button" className="pc-pill" aria-expanded={false} onClick={show}><Ring size={34} thinking={thinking} /><span>{look === "bar" ? `Ask about this ${topic.noun}` : "Work on this with AI"}</span>{look === "bar" && <i aria-hidden="true"><ArrowUp size={16} /></i>}</button>}
  </div>;
}
