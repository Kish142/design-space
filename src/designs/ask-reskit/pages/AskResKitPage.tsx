import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { AlertTriangle, ArrowDown, ArrowRight, ArrowUp, BookOpenText, Brain, BriefcaseBusiness, Check, ChevronLeft, ChevronRight, Code2, Compass, Copy, FileText, FolderKanban, GraduationCap, History, Info, LibraryBig, Lightbulb, MessagesSquare, Mic, PanelRightClose, PanelRightOpen, Paperclip, Pencil, PenLine, Plus, RefreshCw, ShieldCheck, Sparkles, Square, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { readApplications } from "../../job-applications/application-store";
import { attachDocument, companyAssociation, completeResponse, formatSize, initialAskState, makeId, previewFile, readAskState, responseVersionIndex, responseVersions, saveAskState, saveLibraryDocument } from "../../ask-ai/ask-data";
import type { AskState, Attachment, Chat, ChatMessage, ResponseBlock, ToolMode } from "../../ask-ai/ask-data";
import { initialKnowledge, readKnowledge, resolveAnswer, saveKnowledge, suggestions } from "../ask-answers";
import type { PageOffer } from "../../page-ai/from-ask";
import type { Answer, Resolved, Suggestion } from "../ask-answers";
import { AnswerCard, CodeBlock, MemoryCard, UsedLine, WebLine } from "./AskAnswerCards";
import { KnowledgePanel } from "./KnowledgePanel";
import { Art, Backdrop } from "./AskArt";
import type { ArtKind } from "./AskArt";
import { ChatsPanel, DocumentsPanel, ProjectsPanel, Tip } from "./AskPanels";
import { LookFrame, LookIcon, LookMark } from "./AskLooks";
import { AskSuggestions } from "./AskSuggestions";
import "./ask-reskit.css";

type Panel = "chats" | "projects" | "library" | "knows";
type Topic = { id: ArtKind; label: string; blurb: string; Icon: typeof Sparkles; tone: string; items: { reason: string; question: string }[] };
/** Short enough to stay on one line in a card. */
const ask = (reason: string, question: string) => ({ reason, question });
const topics: Topic[] = [
  { id: "explore", label: "Explore", blurb: "Ask anything", Icon: Compass, tone: "teal", items: [
    ask("Understand AI", "How do AI chatbots work?"), ask("Plan a trip", "Plan a 3-day Goa trip on a budget"),
    ask("Make a choice", "Should I rent or buy a home?"), ask("Stay fit", "Give me a 20-minute home workout"),
    ask("Sleep better", "What helps me sleep well?"), ask("Read more", "Suggest five books worth reading"),
    ask("Know how it works", "How do electric cars work?"), ask("Eat well", "Plan healthy meals for a busy week"),
  ] },
  { id: "write", label: "Write", blurb: "Emails and posts", Icon: PenLine, tone: "gold", items: [
    ask("Send an email", "Email my manager for a day off"), ask("Share news", "Turn my notes into an announcement"),
    ask("Give a speech", "Draft a short wedding speech"), ask("Sound confident", "Make this paragraph more confident"),
    ask("Post on LinkedIn", "Write about my first project"), ask("Reply kindly", "Help me answer a difficult message"),
    ask("Tell a story", "Write a story about a curious robot"), ask("Keep it short", "Make this text shorter"),
  ] },
  { id: "learn", label: "Learn", blurb: "Step by step", Icon: GraduationCap, tone: "blue", items: [
    ask("Manage money", "Teach me personal finance basics"), ask("Science", "Explain photosynthesis simply"),
    ask("Quiz yourself", "Quiz me on world capitals"), ask("Philosophy", "What are the key ideas of stoicism?"),
    ask("Investing", "How does the stock market work?"), ask("Languages", "Teach me 10 Spanish travel phrases"),
    ask("History", "Why did the Roman Empire fall?"), ask("Maths", "Explain probability with dice"),
  ] },
  { id: "code", label: "Code", blurb: "Build and debug", Icon: Code2, tone: "violet", items: [
    ask("JavaScript", "Compare let, const and var"), ask("Fix a bug", "Why doesn't my React state update?"),
    ask("Python", "Write a script to rename files"), ask("SQL", "Help me make this query faster"),
    ask("APIs", "Explain REST and GraphQL"), ask("Testing", "Write unit tests for a login form"),
    ask("Algorithms", "What is Big O notation?"), ask("CSS", "Make this layout responsive"),
  ] },
  { id: "ideas", label: "Ideas", blurb: "Brainstorm freely", Icon: Lightbulb, tone: "rose", items: [
    ask("Name something", "Suggest 10 names for a bakery"), ask("Side projects", "What can I build in a weekend?"),
    ask("Celebrate", "Plan a birthday surprise on a budget"), ask("Start a blog", "Suggest topics for a tech blog"),
    ask("Team time", "Fun activities for a remote team"), ask("Find a gift", "Gift ideas for a plant lover"),
    ask("Better mornings", "Improve my morning routine"), ask("Save money", "Simple ways to save every month"),
  ] },
  { id: "career", label: "Career", blurb: "Grow your career", Icon: BriefcaseBusiness, tone: "green", items: [
    ask("Improve your resume", "Review my resume"), ask("Get ready", "Help me prepare for an interview"),
    ask("Negotiate", "How do I ask for a better salary?"), ask("Grow your skills", "What skills should I learn next?"),
    ask("Your profile", "Write a short profile summary"), ask("Answer well", "How do I answer 'Tell me about yourself'?"),
    ask("Switch roles", "Plan my move to product management"), ask("Ask them", "What should I ask the interviewer?"),
  ] },
];
const now = () => Date.now();
const idDocument = /aadhaar|aadhar|pan.?card|passport|driving.?licen[cs]e/i;
const suggestionIcons: Record<string, typeof Brain> = { interview: BriefcaseBusiness, offers: Sparkles, practice: GraduationCap, quiet: History, s1: Compass, s2: FileText, s3: Compass, s4: ShieldCheck };

function Orb({ size = "lg", thinking = false }: { size?: "sm" | "md" | "lg"; thinking?: boolean }) {
  return <span className="an-orb" data-size={size} data-thinking={thinking} aria-hidden="true"><i className="an-orb-swirl" /><i className="an-orb-gloss" /><AiIcon size={size === "lg" ? 30 : size === "md" ? 18 : 13} /></span>;
}

function BlockView({ b, onAction }: { b: ResponseBlock; onAction: (p: string) => void }) {
  switch (b.kind) {
    case "paragraph": return <p>{b.text}</p>;
    case "heading": return <h4>{b.text}</h4>;
    case "list": return <ul>{b.items.map(i => <li key={i}>{i}</li>)}</ul>;
    case "table": return <div className="an-table"><table><thead><tr>{b.headers.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{b.rows.map(r => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>;
    case "code": return <CodeBlock language={b.language === "html" ? "HTML" : "JavaScript"} text={b.text} />;
    case "action": return <button type="button" className="an-action" onClick={() => onAction(b.prompt)}><Sparkles size={14} /> {b.text}<ArrowRight size={14} /></button>;
  }
}

const withChat = (state: AskState, chat?: Chat): AskState => chat ? { ...state, chats: [chat, ...state.chats] } : state;

export type AskStart = { ask?: string[]; file?: string; panel?: Panel; newUser?: boolean; /** How many times the answer fails before it works. */ fail?: number; /** A conversation that began on another page. It opens as it was. */ chat?: Chat };

export function AskResKitPage({ start, wash, header, pageOffer }: { /** Offers to continue these answers in the chat on the page they are about. */ pageOffer?: (answer: Answer) => PageOffer | undefined; start?: AskStart; /** The chosen Home look. Case pages still use the first one. */ wash?: boolean; /** Colour of the answer header. Green when not set. */ header?: "purple" }) {
  const [state, setState] = useState(() => start ? { ...withChat(initialAskState(), start.chat), ...(start.newUser && { chats: [], projects: [], files: [], folders: [] }) } : readAskState());
  const [activeId, setActiveId] = useState<string | null>(start?.chat?.id ?? null);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState<ToolMode>("standard");
  const [projectId, setProjectId] = useState("");
  const [knowledge, setKnowledge] = useState(() => start ? { ...initialKnowledge, ...(start.newUser && { memory: [] }) } : readKnowledge());
  const [files, setFiles] = useState<Attachment[]>(() => start?.file ? [{ id: "start-file", name: start.file, size: 412000, type: "image/jpeg" }] : []);
  const [listening, setListening] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(start?.panel ?? null);
  const [lastPanel, setLastPanel] = useState<Panel>(start?.panel ?? "chats");
  const [topic, setTopic] = useState<ArtKind>("explore");
  const [shuffle, setShuffle] = useState(0);
  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [keepId, setKeepId] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rated, setRated] = useState<Record<string, "up" | "down">>({});
  const timers = useRef<Record<string, number>>({});
  const lastRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const fails = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const jobs = useMemo(() => start?.newUser ? [] : readApplications(), [start?.newUser]);
  const chat = state.chats.find(c => c.id === activeId) ?? null;
  const project = state.projects.find(p => p.id === projectId);
  const busy = !!chat?.messages.some(m => m.state === "generating");
  const ideas = useMemo(() => suggestions(jobs), [jobs]);
  const idFile = files.find(f => idDocument.test(f.name) && !keepId.includes(f.id));

  // Example pages always open on the same sample data, so only the home page saves.
  useEffect(() => { if (!start) saveAskState(state); }, [state, start]);
  useEffect(() => { if (!start) saveKnowledge(knowledge); }, [knowledge, start]);
  // Start each new exchange at the top, so a long answer is read from its first line.
  useEffect(() => { lastRef.current?.scrollIntoView({ block: "start" }); }, [chat?.id, chat?.messages.length, busy]);
  useEffect(() => { const t = timers.current; return () => Object.values(t).forEach(id => window.clearTimeout(id)); }, []);
  const patchChat = (id: string, fn: (c: Chat) => Chat) => setState(s => ({ ...s, chats: s.chats.map(c => c.id === id ? fn(c) : c) }));
  const patchMsg = (cid: string, mid: string, patch: Partial<ChatMessage>) => patchChat(cid, c => ({ ...c, messages: c.messages.map(m => m.id === mid ? { ...m, ...patch } : m) }));
  function finish(cid: string, mid: string, prompt: string, useMode: ToolMode, earlier: string, lastKind?: string) {
    const failed = fails.current < (start?.fail ?? 0) ? ++fails.current : 0;
    const { answer, blocks, remember }: Resolved = failed ? { answer: { kind: "error", used: [], tries: failed }, blocks: [{ kind: "paragraph", text: "The answer didn't arrive." }] } : resolveAnswer(prompt, { jobs, knowledge, earlier, lastKind: lastKind as never });
    window.clearTimeout(timers.current[mid]);
    timers.current[mid] = window.setTimeout(() => {
      if (remember) {
        answer.memoryId = makeId();
        const title = prompt.length > 40 ? prompt.slice(0, 38) + "…" : prompt;
        const item = { id: answer.memoryId, text: remember, from: title };
        // New information replaces an older fact about the same thing.
        setKnowledge(k => ({ ...k, memory: [item, ...k.memory.filter(m => m.text !== remember && !(/relocate/i.test(remember) && /relocate/i.test(m.text)))] }));
      }
      setState(s => ({ ...s, chats: s.chats.map(c => c.id !== cid ? c : { ...c, updatedAt: now(), associations: answer.job && !c.associations?.some(a => a.label === answer.job?.company) ? [...(c.associations ?? []), companyAssociation(answer.job.company)] : c.associations, messages: c.messages.map(m => m.id !== mid ? m : blocks ? { ...m, state: "done", text: remember ?? "", answer, blocks, versions: undefined, versionIndex: undefined, ui: {} } : { ...m, ...completeResponse(m, prompt, useMode), answer }) }) }));
    }, 1200);
  }
  const context = (messages: ChatMessage[]) => ({ earlier: messages.filter(m => m.role === "user").map(m => m.text).join(" \n "), lastKind: messages.filter(m => m.role === "assistant").at(-1)?.answer?.kind });
  function send(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;
    const user: ChatMessage = { id: makeId(), role: "user", text, files: files.length ? files : undefined, projectName: project?.name, mode };
    const ai: ChatMessage = { id: makeId(), role: "assistant", text: "", state: "generating", mode };
    const { earlier, lastKind } = context(chat?.messages ?? []);
    let cid = chat?.id;
    if (cid) patchChat(cid, c => ({ ...c, updatedAt: now(), messages: [...c.messages, user, ai] }));
    else {
      cid = makeId();
      const created: Chat = { id: cid, title: text.length > 48 ? text.slice(0, 46) + "…" : text, updatedAt: now(), projectId: projectId || undefined, contextProjectId: projectId || undefined, messages: [user, ai] };
      setState(s => ({ ...s, chats: [created, ...s.chats] })); setActiveId(cid);
    }
    finish(cid, ai.id, text, mode, earlier, lastKind); setDraft(""); setFiles([]);
  }
  // Prototype only: open the page on a finished example so each state can be reviewed.
  const queue = useRef<string[] | null>(null);
  useEffect(() => {
    if (queue.current === null) queue.current = [...(start?.ask ?? [])];
    if (busy || !queue.current.length) return;
    const id = window.setTimeout(() => { const next = queue.current?.shift(); if (next) send(next); }, 60);
    return () => window.clearTimeout(id);
  });
  const stop = (m: ChatMessage) => { if (!chat) return; window.clearTimeout(timers.current[m.id]); patchMsg(chat.id, m.id, { state: "stopped" }); };
  const regenerate = (m: ChatMessage, prompt: string) => { if (!chat) return; patchMsg(chat.id, m.id, { state: "generating" }); const at = chat.messages.findIndex(x => x.id === m.id); const { earlier, lastKind } = context(chat.messages.slice(0, Math.max(0, at - 1))); finish(chat.id, m.id, prompt, m.mode ?? mode, earlier, lastKind); };
  function saveEdit(mid: string) {
    const text = editText.trim();
    if (!chat || !text || busy) return;
    const at = chat.messages.findIndex(x => x.id === mid);
    if (at < 0) return;
    const ai: ChatMessage = { id: makeId(), role: "assistant", text: "", state: "generating", mode };
    patchChat(chat.id, c => ({ ...c, updatedAt: now(), messages: [...c.messages.slice(0, at), { ...c.messages[at], text }, ai] }));
    const { earlier, lastKind } = context(chat.messages.slice(0, at));
    finish(chat.id, ai.id, text, mode, earlier, lastKind); setEditId(null);
  }
  function dictate() {
    if (listening) { setListening(false); return; }
    setListening(true);
    timers.current.dictate = window.setTimeout(() => { setListening(false); setDraft(d => (d ? d + " " : "") + "Am I a good fit for the Northstar Labs job?"); inputRef.current?.focus(); }, 2200);
  }
  const newChat = () => { setActiveId(null); setDraft(""); setFiles([]); window.setTimeout(() => inputRef.current?.focus(), 0); };
  const openPanel = (p: Panel) => { setPanel(cur => cur === p ? null : p); setLastPanel(p); };
  const fill = (text: string) => { setDraft(text); inputRef.current?.focus(); };

  const hour = new Date().getHours();
  const greeting = start?.newUser ? "Welcome" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const activeTopic = topics.find(t => t.id === topic) ?? topics[0];
  const ops = { activeId, onOpen: (c: Chat) => setActiveId(c.id), onPatch: (id: string, patch: Partial<Chat>) => patchChat(id, c => ({ ...c, ...patch })), onDelete: (id: string) => { setState(s => ({ ...s, chats: s.chats.filter(x => x.id !== id) })); if (activeId === id) setActiveId(null); } };
  const deeper = mode === "deeper";
  const composer = (hero: boolean) => <div className="an-composer-wrap">
    {idFile && <div className="ac-idwarn" role="alert"><AlertTriangle size={18} aria-hidden="true" /><p><strong>This looks like an ID document</strong>ResKit AI doesn't need it to help you. Remove it?</p><button type="button" className="ac-btn" data-kind="main" onClick={() => setFiles(old => old.filter(f => f.id !== idFile.id))}>Remove it</button><button type="button" className="ac-btn" onClick={() => setKeepId(k => [...k, idFile.id])}>Keep it</button></div>}
    <form className="an-composer" data-hero={hero} data-listening={listening} onSubmit={e => { e.preventDefault(); send(draft); }} data-design-id="an-composer">
      {(project || !!files.length) && <ul className="an-files">
        {project && <li className="an-inproject"><span className="an-file-icon"><FolderKanban size={14} /></span><span className="an-file-name">{project.name}<small>New chats are saved here</small></span>{!chat && <Tip label="Leave project"><button type="button" aria-label={`Leave ${project.name}`} onClick={() => setProjectId("")}><X size={13} /></button></Tip>}</li>}
        {files.map(f => <li key={f.id}><span className="an-file-icon"><FileText size={14} /></span><span className="an-file-name">{f.name}<small>{formatSize(f.size)}</small></span><Tip label="Remove file"><button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles(old => old.filter(x => x.id !== f.id))}><X size={13} /></button></Tip></li>)}
      </ul>}
      <label className="an-sr" htmlFor={hero ? "an-input" : "an-input-dock"}>Message ResKit AI</label>
      <textarea ref={inputRef} id={hero ? "an-input" : "an-input-dock"} rows={hero ? 2 : 1} value={draft} placeholder={listening ? "Listening…" : hero ? "Ask about a job, your resume, or anything else" : "Ask a follow-up"} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(draft); } }} />
      <div className="an-bar">
        <div className="an-bar-group">
          <input ref={fileRef} type="file" hidden multiple onChange={e => { const list = Array.from(e.target.files ?? []).map(previewFile); setFiles(old => [...old, ...list]); e.target.value = ""; }} />
          <Tip label="Attach files or images"><button type="button" className="an-icon-btn" aria-label="Attach files" onClick={() => fileRef.current?.click()}><Paperclip size={18} /></button></Tip>
          <Tip label={deeper ? "On: slower, more careful answers" : "Slower, more careful answers"}><button type="button" className="an-think" aria-pressed={deeper} onClick={() => setMode(deeper ? "standard" : "deeper")}><Brain size={16} aria-hidden="true" />Think deeper</button></Tip>
        </div>
        <div className="an-bar-group">
          <Tip label={listening ? "Stop listening" : "Dictate"}><button type="button" className="an-icon-btn an-mic" aria-label={listening ? "Stop listening" : "Dictate"} aria-pressed={listening} onClick={dictate}><Mic size={18} /></button></Tip>
          {busy && chat
            ? <Tip label="Stop generating"><button type="button" className="an-send" data-stop aria-label="Stop generating" onClick={() => { const m = chat.messages.find(x => x.state === "generating"); if (m) stop(m); }}><Square size={13} fill="currentColor" /></button></Tip>
            : <Tip label={draft.trim() ? "Send (Enter)" : "Type a message to send"}><button type="submit" className="an-send" disabled={!draft.trim()} aria-label="Send message"><ArrowUp size={18} /></button></Tip>}
        </div>
      </div>
    </form>
  </div>;
  const suggest = (s: Suggestion) => { const I = suggestionIcons[s.id] ?? Sparkles; return <li key={s.id}><button type="button" className="an-sug" data-tone={s.tone} onClick={() => send(s.question)}><span className="an-sug-icon"><I size={17} aria-hidden="true" /></span><span><small>{s.reason}</small><strong>{s.question}</strong></span><ArrowRight size={16} aria-hidden="true" /></button></li>; };

  const railItems: { id: Panel; label: string; Icon: typeof Plus }[] = [
    { id: "chats", label: "Chats and search", Icon: MessagesSquare },
    { id: "projects", label: "Projects", Icon: FolderKanban },
    { id: "library", label: "Library", Icon: LibraryBig },
  ];
  const panelTitle: Record<Panel, string> = { chats: "Chats", projects: "Projects", library: "Library", knows: "What ResKit AI knows" };

  return <ApplicationLayout activeItem="ask-reskit">
    <div className="an-page" data-header={header} data-panel={panel ? "open" : "closed"} data-design-id="ask-reskit" data-design-name="Ask ResKit">
      <section className="an-stage" aria-label="Ask ResKit" data-mode={chat ? "chat" : "home"} data-look={wash ? "wash" : undefined} data-scrolled={scrolled}>
        {wash ? <LookFrame chat={!!chat} /> : <Backdrop />}
        <header className="an-top">
          {chat ? <div className="an-top-chat"><Tip label="Back to home" side="bottom"><button type="button" className="an-icon-btn" aria-label="Back to home" onClick={newChat}><ChevronLeft size={18} /></button></Tip><div><h1>{chat.title}</h1><p>{state.projects.find(p => p.id === chat.projectId)?.name ?? chat.associations?.map(a => a.label).slice(0, 2).join(", ") ?? "General chat"}</p></div></div>
            : <span className="an-badge"><AiIcon size={13} /> Ask ResKit <em>Knows your career, answers anything</em></span>}
          <span className="an-top-right"><button type="button" className="an-safe" onClick={() => { setPanel("knows"); setLastPanel("knows"); }}><ShieldCheck size={14} /> Private to you</button></span>
        </header>

        <div className="an-scroll" ref={scrollRef} data-chat={!!chat} onScroll={e => { const el = e.currentTarget; setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 160); setScrolled(el.scrollTop > 24); }}>
          {!chat ? <div className="an-home" data-design-id="an-home">
            {wash ? <LookIcon /> : <div className="an-orbit-wrap"><span className="an-orbit-ring" /><span className="an-orbit-ring an-orbit-ring-2" /><span className="an-sat an-sat-1"><BookOpenText size={13} /></span><span className="an-sat an-sat-2"><Lightbulb size={13} /></span><span className="an-sat an-sat-3"><BriefcaseBusiness size={13} /></span><Orb /></div>}
            <h2>{greeting}, Alex<span className="an-wave">.</span></h2>
            <p className="an-lede">What shall we <span className="an-grad">explore</span> today?</p>
            <div className="an-home-composer">{composer(true)}</div>
            {wash
              ? <AskSuggestions personal={jobs.length ? "Your job search" : "Getting started"} items={ideas} topics={topics.filter(t => t.id !== "career")} onAsk={send} />
              : <><section className="an-sugs" aria-labelledby="an-sugs-h"><h3 id="an-sugs-h">{jobs.length ? "From your job search" : "Good first questions"}</h3><ul>{ideas.map(suggest)}</ul></section>
            <h3 className="an-or">Or ask about anything</h3>
            <div className="an-explorer" style={{ "--i": topics.findIndex(t => t.id === topic) } as React.CSSProperties} data-tone={activeTopic.id}>
              <div className="an-cards" role="tablist" aria-label="What would you like to do?">
                {topics.map(t => <button key={t.id} type="button" role="tab" id={`an-tab-${t.id}`} aria-controls="an-ideas" aria-selected={t.id === topic} className="an-card" data-tone={t.id} onClick={() => { setTopic(t.id); setShuffle(0); }}>
                  <span className="an-card-check" aria-hidden="true"><Check size={11} strokeWidth={3} /></span>
                  <span className="an-card-stage"><Art kind={t.id} className="an-card-art" /></span><strong>{t.label}</strong><small>{t.blurb}</small>
                </button>)}
              </div>
              <div className="an-ideas" id="an-ideas" role="tabpanel" aria-labelledby={`an-tab-${activeTopic.id}`} data-tone={activeTopic.id}>
                <div className="an-ideas-head">
                  <span className="an-ideas-badge"><activeTopic.Icon size={15} /></span>
                  <p><strong>Try asking</strong><small>{activeTopic.label} · {activeTopic.blurb.toLowerCase()}</small></p>
                  <Tip label="Show different ideas"><button type="button" className="an-shuffle" onClick={() => setShuffle(n => n + 1)}><RefreshCw size={13} /> More ideas</button></Tip>
                </div>
                <ul key={activeTopic.id + shuffle}>{[0, 1, 2, 3].map(k => activeTopic.items[(shuffle * 4 + k) % activeTopic.items.length].question).map((it, k) => <li key={it} style={{ "--d": k } as React.CSSProperties}>
                  <button type="button" className="an-idea-main" onClick={() => fill(it)}><span className="an-idea-num">{k + 1}</span><span className="an-idea-text">{it}</span></button>
                  <Tip label="Ask now" side="left"><button type="button" className="an-idea-send" aria-label={`Ask: ${it}`} onClick={() => send(it)}><ArrowUp size={14} /></button></Tip>
                </li>)}</ul>
              </div>
            </div></>}
          </div> : <div className="an-thread" role="log" aria-live="polite">
            {chat.messages.map((m, i) => {
              if (m.role === "user") {
                return <article key={m.id} ref={i === chat.messages.length - 2 ? lastRef : undefined} className="an-msg an-user" aria-label="You" data-editing={editId === m.id}>
                  <div className="an-user-col">
                    {editId === m.id ? <form className="an-edit" onSubmit={e => { e.preventDefault(); saveEdit(m.id); }}>
                      <label className="an-sr" htmlFor={`an-edit-${m.id}`}>Edit your message</label>
                      <textarea id={`an-edit-${m.id}`} autoFocus value={editText} onChange={e => setEditText(e.target.value)} onKeyDown={e => { if (e.key === "Escape") setEditId(null); if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); saveEdit(m.id); } }} />
                      <div className="an-edit-bar"><small><Info size={12} /> ResKit AI will answer again from here</small><button type="button" className="an-edit-cancel" onClick={() => setEditId(null)}>Cancel</button><button type="submit" className="an-edit-save" disabled={!editText.trim() || busy}><Check size={14} /> Save and send</button></div>
                    </form> : <div className="an-bubble"><p>{m.text}</p>{!!m.files?.length && <ul className="an-files an-files-sent">{m.files.map(f => <li key={f.id}><FileText size={13} />{f.name}</li>)}</ul>}</div>}
                    {editId !== m.id && <div className="an-user-tools" role="group" aria-label="Message actions">
                      <Tip label="Edit message"><button type="button" aria-label="Edit message" disabled={busy} onClick={() => { setEditId(m.id); setEditText(m.text); }}><Pencil size={14} /></button></Tip>
                      <Tip label={copiedId === m.id ? "Copied" : "Copy message"}><button type="button" aria-label="Copy message" data-done={copiedId === m.id} onClick={() => { void navigator.clipboard?.writeText(m.text).catch(() => undefined); setCopiedId(m.id); window.setTimeout(() => setCopiedId(c => c === m.id ? null : c), 1500); }}>{copiedId === m.id ? <Check size={14} /> : <Copy size={14} />}</button></Tip>
                    </div>}
                  </div>
                  <span className="an-avatar" aria-hidden="true">A</span>
                </article>;
              }
              const versions = responseVersions(m), vi = responseVersionIndex(m), blocks = versions[vi] ?? [];
              const prompt = chat.messages[i - 1]?.text ?? "";
              const last = i === chat.messages.length - 1;
              const a = m.answer;
              const asking = a?.kind === "career" && !a.role && !(m.ui?.lead && m.ui?.time);
              const card = a && a.kind !== "general" && a.kind !== "memory" && a.kind !== "web";
              const offer = m.state === "done" && a ? pageOffer?.(a) : undefined;
              const saved = !!a?.memoryId && knowledge.memory.some(x => x.id === a.memoryId);
              return <article key={m.id} className="an-msg an-ai" aria-label="ResKit AI reply">
                {wash ? <LookMark thinking={m.state === "generating"} /> : <Orb size="sm" thinking={m.state === "generating"} />}
                <div className="an-ai-col"><div className="an-ai-card">
                  <p className="an-ai-meta"><strong>ResKit AI</strong>{m.mode === "deeper" && <span className="an-mode-chip"><Brain size={12} /> Thought deeper</span>}</p>
                  {m.state === "generating" ? <div className="an-thinking" role="status"><span className="an-shimmer">{m.mode === "deeper" ? "Thinking it through" : "Finding what I need"}</span><i /><i /><i /></div>
                    : m.state === "stopped" && !blocks.length ? <p className="an-muted">You stopped this response.</p>
                    : <div className="an-prose">{card ? <AnswerCard answer={a} reply={chat.messages[i + 1]?.text} ui={m.ui ?? {}} jobs={jobs} busy={busy} onUi={patch => patchMsg(chat.id, m.id, { ui: { ...m.ui, ...patch } })} onAsk={send} onRetry={() => regenerate(m, prompt)} onEdit={() => { const mine = chat.messages[i - 1]; if (mine) { setEditId(mine.id); setEditText(mine.text); } }} onSources={() => { setPanel("knows"); setLastPanel("knows"); }} />
                      : a?.kind === "memory" && m.state === "done" ? <MemoryCard text={m.text} saved={saved} busy={busy} onAsk={send} onOpen={() => { setPanel("knows"); setLastPanel("knows"); }}
                        onUndo={() => setKnowledge(k => ({ ...k, memory: k.memory.filter(x => x.id !== a.memoryId) }))} onSave={() => setKnowledge(k => ({ ...k, memory: [{ id: a.memoryId ?? m.id, text: m.text, from: chat.title }, ...k.memory] }))} />
                      : blocks.map((b, j) => <BlockView key={j} b={b} onAction={send} />)}</div>}
                  {offer && <div className="an-page-offer"><div><strong>{offer.title}</strong><small>This chat opens there with you.</small></div><button type="button" className="ac-btn" onClick={offer.onClick}>{offer.label} <ArrowRight size={15} /></button></div>}
                  {m.state === "done" && a && !asking && <WebLine answer={a} />}
                  <div className="an-ai-foot">{m.state === "done" && a && <UsedLine items={a.used} />}
                  {m.state !== "generating" && !!blocks.length && a?.kind !== "error" && a?.kind !== "which-resume" && a?.kind !== "which-job" && <div className="an-tools" role="group" aria-label="Reply actions">
                    {versions.length > 1 && <span className="an-versions"><Tip label="Previous version"><button type="button" aria-label="Previous version" disabled={vi === 0} onClick={() => patchMsg(chat.id, m.id, { versionIndex: vi - 1 })}><ChevronLeft size={14} /></button></Tip><span>{vi + 1}/{versions.length}</span><Tip label="Next version"><button type="button" aria-label="Next version" disabled={vi === versions.length - 1} onClick={() => patchMsg(chat.id, m.id, { versionIndex: vi + 1 })}><ChevronRight size={14} /></button></Tip></span>}
                    <Tip label="Copy reply"><button type="button" aria-label="Copy reply" onClick={() => void navigator.clipboard?.writeText(blocks.map(b => "text" in b ? b.text : "").join("\n")).catch(() => undefined)}><Copy size={15} /></button></Tip>
                    {last && <Tip label="Try again"><button type="button" aria-label="Regenerate" onClick={() => regenerate(m, prompt)}><RefreshCw size={15} /></button></Tip>}
                    <Tip label="Helpful"><button type="button" aria-label="Helpful" aria-pressed={rated[m.id] === "up"} onClick={() => setRated(r => ({ ...r, [m.id]: "up" }))}><ThumbsUp size={15} /></button></Tip>
                    <Tip label="Not helpful"><button type="button" aria-label="Not helpful" aria-pressed={rated[m.id] === "down"} onClick={() => setRated(r => ({ ...r, [m.id]: "down" }))}><ThumbsDown size={15} /></button></Tip>
                  </div>}</div>
                </div>
                  {last && m.state === "done" && !asking && !!a?.next?.length && <ul className="an-next" aria-label="Suggested follow-ups">{a.next.map(n => <li key={n}><button type="button" onClick={() => send(n)}>{n}</button></li>)}</ul>}
                </div>
              </article>;
            })}
          </div>}
        </div>
        {chat && <div className="an-dock">{away && <Tip label="Jump to latest"><button type="button" className="an-jump" aria-label="Jump to latest message" onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })}><ArrowDown size={16} /></button></Tip>}<small className="an-disclaimer"><Info size={13} /> ResKit AI can make mistakes. Check important details.</small>{composer(false)}</div>}
      </section>

      {panel && <aside className="an-panel" aria-label={panelTitle[panel]} data-design-id="an-panel" data-view={panel}>
        <header className="an-panel-head"><h2>{panelTitle[panel]}</h2><Tip label="Close panel" side="left"><button type="button" className="an-icon-btn" aria-label="Close panel" onClick={() => setPanel(null)}><X size={16} /></button></Tip></header>
        <div className="an-panel-body">
          {panel === "chats" && <ChatsPanel state={state} ops={ops} />}
          {panel === "projects" && <ProjectsPanel state={state} ops={ops} current={projectId} onNewIn={id => { setProjectId(id); newChat(); }} onCreate={(name, description) => { const id = "p" + now(); setState(s => ({ ...s, projects: [...s.projects, { id, name, description, instructions: "", files: [] }] })); return id; }}
            onPatch={(id, { instructions, files: added }) => setState(s => ({ ...s, projects: s.projects.map(p => p.id === id ? { ...p, instructions: instructions ?? p.instructions, files: [...p.files, ...(added ?? []).map(previewFile)] } : p) }))} />}
          {panel === "library" && <DocumentsPanel state={state} attached={files.map(f => f.id)} onToggle={f => setFiles(old => old.some(x => x.id === f.id) ? old.filter(x => x.id !== f.id) : attachDocument(old, f))} onUpload={(list, folderId) => setState(s => list.map(previewFile).reduce((acc, f) => saveLibraryDocument(acc, { ...f, folderId, projectId: s.folders?.find(x => x.id === folderId)?.projectId }), s))} />}
          {panel === "knows" && <KnowledgePanel value={knowledge} onChange={setKnowledge} chats={state.chats.length} onDeleteChats={() => { setState(x => ({ ...x, chats: [] })); setActiveId(null); }} />}
        </div>
      </aside>}

      <nav className="an-rail" aria-label="Ask tools">
        <Tip label="New chat" side="left"><button type="button" className="an-rail-btn an-rail-new" aria-label="New chat" onClick={newChat}><Plus size={19} /></button></Tip>
        {railItems.map(({ id, label, Icon }) => <Tip key={id} label={label} side="left"><button type="button" className="an-rail-btn" aria-label={label} aria-pressed={panel === id} onClick={() => openPanel(id)}><Icon size={19} /></button></Tip>)}
        <span className="an-rail-grow" />
        <Tip label="What ResKit AI knows" side="left"><button type="button" className="an-rail-btn" aria-label="What ResKit AI knows" aria-pressed={panel === "knows"} onClick={() => openPanel("knows")}><ShieldCheck size={19} /></button></Tip>
        <Tip label={panel ? "Collapse panel" : "Expand panel"} side="left"><button type="button" className="an-rail-btn" aria-label={panel ? "Collapse panel" : "Expand panel"} onClick={() => setPanel(p => p ? null : lastPanel)}>{panel ? <PanelRightClose size={19} /> : <PanelRightOpen size={19} />}</button></Tip>
      </nav>
    </div>
  </ApplicationLayout>;
}
