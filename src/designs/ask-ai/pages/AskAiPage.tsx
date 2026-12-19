import { Fragment, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { BookmarkPlus, Check, ChevronDown, Copy, FileText, Globe, GraduationCap, Lock, Paperclip, Pin, PinOff, Plus, RefreshCw, Search, SendHorizontal, Sparkles, ThumbsDown, ThumbsUp, Trash2, UserRound, X, BriefcaseBusiness, Building2, ListChecks, PenLine, Compass } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { ConfirmDialog } from "../../../design-system/components/ConfirmDialog";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { useNotes } from "../../interview-hub/notes-store";
import { contextLabels, defaultContext, groupOrder, jobOptions, replyFor, seedConversations, starters } from "../ask-data";
import type { Block, ContextState, Conversation, Message } from "../ask-data";
import "./ask-ai.css";

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : <Fragment key={i}>{part}</Fragment>);
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    void navigator.clipboard?.writeText(code).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }).catch(() => undefined);
  }
  return <figure className="ak-code">
    <figcaption><span>{lang}</span><button type="button" onClick={copy} aria-label="Copy code">{copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}</button></figcaption>
    <pre><code>{code}</code></pre>
  </figure>;
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((b, i) => {
    switch (b.type) {
      case "p": return <p key={i}>{inline(b.text)}</p>;
      case "h": return <h4 key={i}>{b.text}</h4>;
      case "ul": return <ul key={i}>{b.items.map(x => <li key={x}>{inline(x)}</li>)}</ul>;
      case "ol": return <ol key={i}>{b.items.map(x => <li key={x}>{inline(x)}</li>)}</ol>;
      case "code": return <CodeBlock key={i} lang={b.lang} code={b.code} />;
      case "tip": return <aside key={i} className="ak-tip"><Sparkles size={15} aria-hidden="true" /><span>{inline(b.text)}</span></aside>;
      case "table": return <div key={i} className="ak-table"><table><thead><tr>{b.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{b.rows.map(r => <tr key={r[0]}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
    }
  })}</>;
}

function AiMessage({ m, onFollow, onSave, onRegenerate, last }: { m: Message; onFollow: (t: string) => void; onSave: () => void; onRegenerate: () => void; last: boolean }) {
  const [rating, setRating] = useState<"up" | "down" | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const plain = m.blocks.map(b => ("text" in b ? b.text : "items" in b ? b.items.join("\n") : "code" in b ? b.code : "")).join("\n\n");
  return <article className="ak-msg ak-msg-ai" aria-label="ResKit reply">
    <span className="ak-avatar" aria-hidden="true"><AiIcon size={16} /></span>
    <div className="ak-msg-body">
      <div className="ak-prose"><Blocks blocks={m.blocks} /></div>
      {!!m.used?.length && <p className="ak-used"><Lock size={12} aria-hidden="true" /> Used: {m.used.join(" · ")}</p>}
      <div className="ak-tools" role="group" aria-label="Reply actions">
        <button type="button" onClick={() => { void navigator.clipboard?.writeText(plain).catch(() => undefined); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy"}</button>
        <button type="button" onClick={() => { onSave(); setSaved(true); }} disabled={saved}>{saved ? <Check size={14} /> : <BookmarkPlus size={14} />}{saved ? "Saved to notes" : "Save to notes"}</button>
        {last && <button type="button" onClick={onRegenerate}><RefreshCw size={14} />Regenerate</button>}
        <span className="ak-tools-gap" />
        <button type="button" aria-label="Good answer" aria-pressed={rating === "up"} onClick={() => setRating(r => r === "up" ? null : "up")}><ThumbsUp size={14} /></button>
        <button type="button" aria-label="Poor answer" aria-pressed={rating === "down"} onClick={() => setRating(r => r === "down" ? null : "down")}><ThumbsDown size={14} /></button>
      </div>
      {last && !!m.followUps?.length && <div className="ak-follow" aria-label="Suggested follow-ups">{m.followUps.map(f => <button key={f} type="button" onClick={() => onFollow(f)}>{f}</button>)}</div>}
    </div>
  </article>;
}

const ctxRows = [
  { key: "profile", label: "Career profile", note: "Experience, skills and goals", Icon: UserRound },
  { key: "resume", label: "Resume", note: "Senior Frontend, base resume", Icon: FileText },
  { key: "company", label: "Company information", note: "Public details for the selected job", Icon: Building2 },
  { key: "prep", label: "Practice results", note: "Scores and skill gaps", Icon: ListChecks },
] as const;

function ContextPanel({ ctx, onChange }: { ctx: ContextState; onChange: (c: ContextState) => void }) {
  return <aside className="ak-context" aria-label="Conversation context" data-design-id="ak-context" data-design-tokens="--surface-card --secondary-300 --primary">
    <header><h2>Context</h2><p>Choose what ResKit can use to answer. Only what's needed is sent.</p></header>
    <div className="ak-mode" role="radiogroup" aria-label="Conversation mode">
      <button type="button" role="radio" aria-checked={!ctx.general} onClick={() => onChange({ ...ctx, general: false })}><Compass size={15} /> Career aware</button>
      <button type="button" role="radio" aria-checked={ctx.general} onClick={() => onChange({ ...ctx, general: true })}><Globe size={15} /> General</button>
    </div>
    <div className="ak-ctx-list" data-disabled={ctx.general}>
      <div className="ak-ctx-job">
        <label htmlFor="ak-job"><BriefcaseBusiness size={15} aria-hidden="true" /> Job</label>
        <div className="ak-select"><select id="ak-job" value={ctx.job} disabled={ctx.general} onChange={e => onChange({ ...ctx, job: e.target.value })}>{jobOptions.map(j => <option key={j.id} value={j.id}>{j.label}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></div>
      </div>
      {ctxRows.map(({ key, label, note, Icon }) => <label key={key} className="ak-ctx-row">
        <span className="ak-ctx-icon"><Icon size={16} aria-hidden="true" /></span>
        <span className="ak-ctx-copy"><strong>{label}</strong><small>{note}</small></span>
        <input type="checkbox" role="switch" checked={ctx[key]} disabled={ctx.general} onChange={() => onChange({ ...ctx, [key]: !ctx[key] })} />
      </label>)}
    </div>
    {ctx.general && <p className="ak-ctx-note"><Globe size={14} aria-hidden="true" /> General mode answers without using your career data.</p>}
    <p className="ak-privacy"><Lock size={13} aria-hidden="true" /> Your data stays in your account and is never shared with other users.</p>
  </aside>;
}

export function AskAiPage({ initial = "new" }: { initial?: "new" | "chat" }) {
  const [convs, setConvs] = useState<Conversation[]>(seedConversations);
  const [activeId, setActiveId] = useState<string | null>(initial === "chat" ? "c1" : null);
  const [draftCtx, setDraftCtx] = useState<ContextState>(defaultContext);
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<Conversation | null>(null);
  const [showCtx, setShowCtx] = useState(true);
  const [attachment, setAttachment] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const save = useNotes(s => s.save);
  const active = convs.find(c => c.id === activeId) ?? null;
  const ctx = active ? active.context : draftCtx;
  const labels = contextLabels(ctx);

  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [active?.messages.length, thinking]);

  function setCtx(next: ContextState) {
    if (active) setConvs(old => old.map(c => c.id === active.id ? { ...c, context: next } : c)); else setDraftCtx(next);
  }
  function send(raw: string) {
    const content = raw.trim();
    if (!content || thinking) return;
    const userMsg: Message = { id: "u" + crypto.randomUUID(), role: "user", blocks: [{ type: "p", text: attachment ? `${content}\n(Attached: ${attachment})` : content }] };
    let id = activeId;
    if (!id) {
      id = "c" + crypto.randomUUID();
      const created: Conversation = { id, title: content.length > 46 ? content.slice(0, 44) + "…" : content, when: "Today", context: draftCtx, messages: [userMsg] };
      setConvs(old => [created, ...old]); setActiveId(id);
    } else setConvs(old => old.map(c => c.id === id ? { ...c, messages: [...c.messages, userMsg] } : c));
    setText(""); setAttachment(null); setThinking(true);
    const useCtx = active ? active.context : draftCtx;
    window.setTimeout(() => {
      setConvs(old => old.map(c => c.id === id ? { ...c, messages: [...c.messages, replyFor(content, useCtx)] } : c));
      setThinking(false);
    }, 1300);
  }
  function regenerate() {
    if (!active || thinking) return;
    const lastUser = [...active.messages].reverse().find(m => m.role === "user");
    const prompt = lastUser ? lastUser.blocks.map(b => ("text" in b ? b.text : "")).join(" ") : "";
    setConvs(old => old.map(c => c.id === active.id ? { ...c, messages: c.messages.slice(0, -1) } : c));
    setThinking(true);
    window.setTimeout(() => { setConvs(old => old.map(c => c.id === active.id ? { ...c, messages: [...c.messages, replyFor(prompt + " example", c.context)] } : c)); setThinking(false); }, 1200);
  }
  function saveToNotes(m: Message) {
    const body = m.blocks.map(b => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : "")).join(" ").replace(/\*\*/g, "").slice(0, 320);
    save({ id: "ask-" + m.id, title: active?.title ?? "From Ask ResKit", body, source: "ask", job: "General practice", skill: "", date: "Today" });
  }
  function newChat() { setActiveId(null); setText(""); setDraftCtx(defaultContext); }
  function togglePin(id: string) { setConvs(old => old.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c)); }
  function confirmDelete() { if (!deleting) return; setConvs(old => old.filter(c => c.id !== deleting.id)); if (activeId === deleting.id) setActiveId(null); setDeleting(null); }

  const shown = convs.filter(c => !query || c.title.toLowerCase().includes(query.toLowerCase()));
  const pinned = shown.filter(c => c.pinned);

  const row = (c: Conversation) => <li key={c.id} className="ak-conv" data-active={c.id === activeId}>
    <button type="button" className="ak-conv-main" aria-current={c.id === activeId ? "true" : undefined} onClick={() => setActiveId(c.id)}>
      {c.pinned && <Pin size={12} aria-hidden="true" />}<span>{c.title}</span>
    </button>
    <span className="ak-conv-actions">
      <button type="button" aria-label={c.pinned ? `Unpin ${c.title}` : `Pin ${c.title}`} onClick={() => togglePin(c.id)}>{c.pinned ? <PinOff size={14} /> : <Pin size={14} />}</button>
      <button type="button" aria-label={`Delete ${c.title}`} onClick={() => setDeleting(c)}><Trash2 size={14} /></button>
    </span>
  </li>;

  return <ApplicationLayout activeItem="ask-reskit">
    <div className="ak-page" data-design-id="ask-ai" data-design-name="Ask ResKit" data-show-context={showCtx}>
      <aside className="ak-history" aria-label="Chat history" data-design-id="ak-history">
        <button type="button" className="ak-new" onClick={newChat}><Plus size={16} /> New chat</button>
        <label className="ak-search"><Search size={15} aria-hidden="true" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search chats" aria-label="Search chats" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={13} /></button>}</label>
        <div className="ak-history-scroll">
          {!!pinned.length && <section><h3>Pinned</h3><ul>{pinned.map(row)}</ul></section>}
          {groupOrder.map(g => { const items = shown.filter(c => !c.pinned && c.when === g); return items.length ? <section key={g}><h3>{g}</h3><ul>{items.map(row)}</ul></section> : null; })}
          {!shown.length && <p className="ak-history-empty">No chats match "{query}".</p>}
        </div>
      </aside>

      <section className="ak-main" aria-label="Conversation">
        <header className="ak-head">
          <div className="ak-head-title"><span className="ak-avatar" aria-hidden="true"><AiIcon size={16} /></span><div><h1>{active ? active.title : "Ask ResKit"}</h1><p>{active ? `${active.messages.length} messages` : "Your personal AI career coach"}</p></div></div>
          <button type="button" className="ak-ctx-toggle" aria-pressed={showCtx} onClick={() => setShowCtx(v => !v)}><Lock size={14} /> {ctx.general ? "General mode" : `${labels.length} context sources`}</button>
        </header>

        <div className="ak-scroll">
          {!active ? <div className="ak-welcome" data-design-id="ak-welcome">
            <span className="ak-welcome-mark" aria-hidden="true"><AiIcon size={28} /></span>
            <h2>Hi Alex, what would you like to work on?</h2>
            <p>Ask about concepts, interviews, your resume or your career. I'll use your profile and the job you choose to give answers that fit you.</p>
            <div className="ak-starters">
              {starters.map(s => { const Icon = s.id === "learn" ? GraduationCap : s.id === "interview" ? ListChecks : s.id === "career" ? Compass : PenLine; return <button key={s.id} type="button" className="ak-starter" data-tone={s.tone} onClick={() => send(s.prompt)}>
                <span className="ak-starter-icon"><Icon size={18} /></span>
                <strong>{s.title}</strong>
                <span className="ak-starter-prompt">{s.prompt}</span>
                <small>{s.hint}</small>
              </button>; })}
            </div>
          </div> : <div className="ak-thread" role="log" aria-live="polite">
            {active.messages.map((m, i) => m.role === "user"
              ? <article key={m.id} className="ak-msg ak-msg-user" aria-label="You"><div className="ak-bubble">{m.blocks.map(b => "text" in b ? b.text : "").join("\n").split("\n").map((l, j) => <p key={j}>{l}</p>)}</div></article>
              : <AiMessage key={m.id} m={m} last={i === active.messages.length - 1 && !thinking} onFollow={send} onSave={() => saveToNotes(m)} onRegenerate={regenerate} />)}
            {thinking && <div className="ak-msg ak-msg-ai" role="status"><span className="ak-avatar" aria-hidden="true"><AiIcon size={16} /></span><div className="ak-typing"><i /><i /><i /><span className="ak-sr">ResKit is writing</span></div></div>}
            <div ref={endRef} />
          </div>}
        </div>

        <form className="ak-composer" onSubmit={e => { e.preventDefault(); send(text); }} data-design-id="ak-composer">
          {attachment && <div className="ak-attach"><FileText size={14} /> {attachment}<button type="button" aria-label="Remove attachment" onClick={() => setAttachment(null)}><X size={13} /></button></div>}
          <label className="ak-sr" htmlFor="ak-input">Message ResKit</label>
          <textarea id="ak-input" rows={1} value={text} placeholder="Ask anything about your career, an interview or a concept…" onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }} />
          <div className="ak-composer-bar">
            <div className="ak-composer-left">
              <button type="button" className="ak-icon-btn" onClick={() => setAttachment("Cover-letter-draft.pdf")} aria-label="Attach a document" title="Attach a document"><Paperclip size={17} /></button>
              <span className="ak-ctx-chip">{ctx.general ? <><Globe size={13} /> General</> : <><Lock size={13} /> {labels.slice(0, 2).join(", ") || "No context"}{labels.length > 2 && ` +${labels.length - 2}`}</>}</span>
            </div>
            <button type="submit" className="ak-send" disabled={!text.trim() || thinking} aria-label="Send message"><SendHorizontal size={17} /></button>
          </div>
          <small className="ak-disclaimer">ResKit can make mistakes. Check important details. Enter to send, Shift+Enter for a new line.</small>
        </form>
      </section>

      {showCtx && <ContextPanel ctx={ctx} onChange={setCtx} />}
      {deleting && <ConfirmDialog title="Delete this chat?" confirmLabel="Delete chat" onCancel={() => setDeleting(null)} onConfirm={confirmDelete}><p>"{deleting.title}" and its messages will be removed. This can't be undone.</p></ConfirmDialog>}
    </div>
  </ApplicationLayout>;
}
