import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Archive, ArchiveRestore, ArrowLeft, ArrowRight, Check, FileCode2, FileImage, FileSpreadsheet, FileText, FolderOpen, MessageSquare, MoreHorizontal, Paperclip, Pin, PinOff, Plus, Presentation, Search, Star, Trash2, Upload, X } from "lucide-react";
import { documentCategories, documentCategory, documentType, filterDocuments, formatSize, groupHistoryBy, historySnippet, libraryDocuments, searchHistory } from "../../ask-ai/ask-data";
import type { AskState, Attachment, Chat, DocumentCategory, HistoryFilter, HistoryGrouping, LibraryDocument, } from "../../ask-ai/ask-data";
import { Art } from "./AskArt";
import type { ArtKind } from "./AskArt";

/* Panels for the Aurora right rail: Search, History, Projects, Prompts and Documents. */
const DAY = 86400000;
const now = () => Date.now();
function ago(t: number) { const d = Math.round((now() - t) / DAY); return d <= 0 ? "today" : d === 1 ? "yesterday" : d + " days ago"; }
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const projectTones = ["teal", "violet", "gold", "blue", "rose"] as const;

export function Tip({ label, side = "top", children }: { label: string; side?: "top" | "bottom" | "left"; children: ReactNode }) {
  return <span className="an-tip" data-side={side}>{children}<span className="an-tip-bubble" role="tooltip">{label}</span></span>;
}

function Hero({ art, kicker, title, stats, children }: { art: ArtKind; kicker: string; title: string; stats: [number | string, string][]; children?: ReactNode }) {
  return <header className="an-phero" data-art={art}>
    <Art kind={art} className="an-phero-art" />
    <small>{kicker}</small>
    <h3>{title}</h3>
    <p className="an-phero-stats">{stats.map(([n, l]) => <span key={l}><b>{n}</b> {l}</span>)}</p>
    {children}
  </header>;
}

function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string; count?: number; icon?: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return <div className="an-seg" role="radiogroup" aria-label={label}>{options.map(o => <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}>{o.icon}{o.label}{o.count !== undefined && <span>{o.count}</span>}</button>)}</div>;
}

function Field({ value, onChange, placeholder, label, autoFocus }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; autoFocus?: boolean }) {
  return <label className="an-search"><Search size={15} aria-hidden="true" /><input autoFocus={autoFocus} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={label} />{value && <button type="button" aria-label="Clear" onClick={() => onChange("")}><X size={13} /></button>}</label>;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const p = historySnippet(text, query);
  return <>{p.before}{p.match && <mark>{p.match}</mark>}{p.after}</>;
}

function Empty({ title, note }: { title: string; note: string }) {
  return <div className="an-empty"><Art kind="empty" className="an-empty-art" /><strong>{title}</strong><p>{note}</p></div>;
}

type ChatOps = { activeId: string | null; onOpen: (c: Chat) => void; onPatch: (id: string, patch: Partial<Chat>) => void; onDelete: (id: string) => void };

function ChatCard({ c, state, ops, query = "", matches = [], hide }: { /** Leave out what the heading above already says. */ hide?: "place" | "time"; c: Chat; state: AskState; ops: ChatOps; query?: string; matches?: { messageId: string; text: string }[] }) {
  const place = state.projects.find(p => p.id === c.projectId)?.name ?? c.associations?.[0]?.label ?? "General chat";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  return <li ref={ref} className="an-crow" data-active={c.id === ops.activeId} data-open={open}>
    <button type="button" className="an-crow-main" onClick={() => ops.onOpen(c)} aria-current={c.id === ops.activeId ? "true" : undefined}>
      <span className="an-crow-icon">{c.pinned ? <Pin size={14} /> : <MessageSquare size={14} />}</span>
      <span className="an-crow-text">
        <strong>{query ? <Highlight text={c.title} query={query} /> : c.title}</strong>
        <small>{[hide !== "place" && place, hide !== "time" && ago(c.updatedAt)].filter(Boolean).join(" · ")}</small>
        {matches.slice(0, 2).map(m => <span key={m.messageId} className="an-snippet"><Highlight text={m.text} query={query} /></span>)}
      </span>
    </button>
    <span className="an-crow-more">
      <Tip label="Actions" side="left"><button type="button" className="an-more-btn" aria-label={`Actions for ${c.title}`} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(v => !v)}><MoreHorizontal size={16} /></button></Tip>
      {open && <span className="an-actmenu" role="menu" aria-label={`Actions for ${c.title}`}>
        <button type="button" role="menuitem" onClick={() => { ops.onOpen(c); setOpen(false); }}><MessageSquare size={14} /> Open chat</button>
        <button type="button" role="menuitem" onClick={() => { ops.onPatch(c.id, { pinned: !c.pinned }); setOpen(false); }}>{c.pinned ? <PinOff size={14} /> : <Pin size={14} />} {c.pinned ? "Unpin" : "Pin to top"}</button>
        <button type="button" role="menuitem" onClick={() => { ops.onPatch(c.id, { archived: !c.archived, pinned: false }); setOpen(false); }}>{c.archived ? <ArchiveRestore size={14} /> : <Archive size={14} />} {c.archived ? "Restore" : "Archive"}</button>
        <button type="button" role="menuitem" data-danger onClick={() => { ops.onDelete(c.id); setOpen(false); }}><Trash2 size={14} /> Delete</button>
      </span>}
    </span>
  </li>;
}

/* ---------- Chats: search and history in one place ---------- */
const groupNames: Record<HistoryGrouping, string> = { date: "Date", company: "Company", job: "Job", role: "Role" };
export function ChatsPanel({ state, ops }: { state: AskState; ops: ChatOps }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [grouping, setGrouping] = useState<HistoryGrouping>("date");
  const searching = !!q.trim();
  const grouped = filter === "all" || filter === "projects";
  const results = searchHistory(state.chats, q, filter);
  const groups = groupHistoryBy(results, grouping);
  const count = (f: HistoryFilter) => searchHistory(state.chats, q, f).length;
  if (!state.chats.length) return <Empty title="No chats yet" note="Ask your first question and it will be saved here." />;
  return <>
    <Field value={q} onChange={setQ} placeholder="Search by topic, word or company" label="Search chats" />
    <Seg label="Filter" value={filter} onChange={setFilter} options={[{ id: "all", label: "All", count: count("all") }, { id: "pinned", label: "Pinned", count: count("pinned") }, { id: "projects", label: "Projects", count: count("projects") }, { id: "archived", label: "Archived", count: count("archived") }]} />
    {searching ? <section className="an-psec" aria-live="polite"><h4>{results.length} {results.length === 1 ? "result" : "results"}</h4>
      {results.length ? <ul className="an-crows">{results.slice(0, 30).map(r => <ChatCard key={r.chat.id} c={r.chat} state={state} ops={ops} query={q} matches={r.matches} />)}</ul>
        : <Empty title="No matches yet" note={`Nothing matches "${q.trim()}". Try a shorter word, a topic or a company name.`} />}
    </section> : <>
      {grouped && <label className="an-groupby">Group by<select value={grouping} onChange={e => setGrouping(e.target.value as HistoryGrouping)}>{(Object.keys(groupNames) as HistoryGrouping[]).map(g => <option key={g} value={g}>{groupNames[g]}</option>)}</select></label>}
      {results.length && !grouped ? <ul className="an-crows">{results.map(r => <ChatCard key={r.chat.id} c={r.chat} state={state} ops={ops} />)}</ul>
        : groups.length ? groups.map(g => <section key={g.key} className="an-psec"><h4>{g.key === "unlinked" ? "Other chats" : g.label}{g.detail && <em>{g.detail}</em>}<span>{g.entries.length}</span></h4><ul className="an-crows">{g.entries.map(e => <ChatCard key={g.key + e.chat.id} c={e.chat} state={state} ops={ops} hide={/^(Today|Yesterday)$/.test(g.label) ? "time" : undefined} />)}</ul></section>)
        : <Empty title={filter === "archived" ? "Nothing archived" : filter === "pinned" ? "Nothing pinned" : "No chats yet"} note={filter === "archived" ? "Chats you archive are kept here." : filter === "pinned" ? "Pin a chat from its menu to keep it here." : "Start a chat and it will appear here."} />}
    </>}
  </>;
}

/* ---------- Projects ---------- */
export function ProjectsPanel({ state, ops, current, onNewIn, onCreate, onPatch }: { state: AskState; ops: ChatOps; current: string; onNewIn: (id: string) => void; onCreate: (name: string, description: string) => string; onPatch: (id: string, patch: { instructions?: string; files?: File[] }) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [tab, setTab] = useState<"chats" | "files" | "instructions">("chats");
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const live = state.projects.filter(p => !p.archived);
  const closeForm = () => { setAdding(false); setName(""); setGoal(""); };
  const create = (e: FormEvent) => { e.preventDefault(); if (!name.trim()) return; setOpenId(onCreate(name.trim(), goal.trim())); setTab("chats"); closeForm(); };
  const pi = live.findIndex(p => p.id === openId);
  const project = live[pi];
  if (project) {
    const chats = state.chats.filter(c => c.projectId === project.id && !c.archived);
    return <>
      <button type="button" className="an-back" onClick={() => setOpenId(null)}><ArrowLeft size={14} /> All projects</button>
      <header className="an-proj-hero" data-tone={projectTones[pi % 5]}>
        <h3><FolderOpen size={18} aria-hidden="true" />{project.name}</h3>
        {project.description && <p>{project.description}</p>}
        <div className="an-proj-actions"><button type="button" className="an-btn-primary" onClick={() => onNewIn(project.id)}><Plus size={15} /> New chat here</button></div>
      </header>
      <Seg label="Project section" value={tab} onChange={t => { setTab(t); if (t === "instructions") { setDraft(project.instructions); setSaved(false); } }} options={[{ id: "chats", label: "Chats", count: chats.length }, { id: "files", label: "Files", count: project.files.length }, { id: "instructions", label: "Instructions" }]} />
      {tab === "chats" && (chats.length ? <ul className="an-crows">{chats.map(c => <ChatCard key={c.id} c={c} state={state} ops={ops} hide="place" />)}</ul> : <Empty title="No chats yet" note="Start a chat here and it will keep this project's files and instructions in mind." />)}
      {tab === "files" && <>
        {project.files.length ? <ul className="an-files-list">{project.files.map(f => <DocRow key={f.id} f={{ ...f, projectId: project.id }} />)}</ul> : <Empty title="No files yet" note="Files you add here are used in every chat of this project." />}
        <input ref={input} type="file" hidden multiple onChange={e => { onPatch(project.id, { files: Array.from(e.target.files ?? []) }); e.target.value = ""; }} />
        <button type="button" className="an-project an-project-new" onClick={() => input.current?.click()}><Plus size={16} /> Add files</button>
      </>}
      {tab === "instructions" && <div className="an-instr"><label className="an-sr" htmlFor="an-instr">Project instructions</label><textarea id="an-instr" rows={6} value={draft} placeholder="For example: keep answers short and use real examples." onChange={e => { setDraft(e.target.value); setSaved(false); }} /><div><small>Used in every chat of this project.</small><button type="button" className="an-btn-primary" onClick={() => { onPatch(project.id, { instructions: draft }); setSaved(true); }}>{saved ? <><Check size={14} /> Saved</> : "Save"}</button></div></div>}
    </>;
  }
  return <>
    <Hero art="projects" kicker="Projects" title="Organise work by goal" stats={[[live.length, live.length === 1 ? "project" : "projects"], [state.chats.filter(c => c.projectId).length, "chats inside"]]} />
    {!live.length && !adding && <Empty title="No projects yet" note="Keep the chats and files for one goal together." />}
    <ul className="an-projects">{live.map((p, i) => { const n = state.chats.filter(c => c.projectId === p.id && !c.archived).length; return <li key={p.id}><button type="button" className="an-project" data-tone={projectTones[i % 5]} onClick={() => { setOpenId(p.id); setTab("chats"); }}>
      <span className="an-project-icon"><FolderOpen size={18} /></span>
      <span className="an-project-text"><strong>{p.name}{current === p.id && <span className="an-tag">In use</span>}</strong><small>{p.description}</small><span className="an-project-meta">{plural(n, "chat")} · {plural(p.files.length, "file")}</span></span>
      <ArrowRight size={15} className="an-project-go" />
    </button></li>; })}
      <li>{adding ? <form className="an-newproj" onSubmit={create} onKeyDown={e => { if (e.key === "Escape") closeForm(); }}>
        <label>Project name<input autoFocus value={name} maxLength={60} onChange={e => setName(e.target.value)} placeholder="For example: Move to a lead role" /></label>
        <label><span>Goal <small>Optional</small></span><input value={goal} maxLength={120} onChange={e => setGoal(e.target.value)} placeholder="What do you want to achieve?" /></label>
        <div><button type="button" className="an-btn-ghost" onClick={closeForm}>Cancel</button><button type="submit" className="an-btn-primary" disabled={!name.trim()}>Create project</button></div>
      </form> : <button type="button" className="an-project an-project-new" onClick={() => setAdding(true)}><Plus size={16} /> New project</button>}</li></ul>
  </>;
}

/* ---------- Documents ---------- */
const docIcons: Record<DocumentCategory, typeof FileText> = { Documents: FileText, Images: FileImage, Spreadsheets: FileSpreadsheet, Presentations: Presentation, "Text & code": FileCode2, Other: FileText };
const docTone: Record<DocumentCategory, string> = { Documents: "rose", Images: "violet", Spreadsheets: "green", Presentations: "gold", "Text & code": "blue", Other: "plain" };
function DocRow({ f, attached, onToggle }: { f: LibraryDocument; attached?: boolean; onToggle?: () => void }) {
  const k = documentCategory(f), I = docIcons[k];
  return <li className="an-doc" data-selected={!!attached}>
    <span className="an-doc-icon" data-tone={docTone[k]}><I size={16} /><b>{documentType(f).slice(0, 4)}</b></span>
    <span className="an-doc-text"><strong title={f.name}>{f.name}</strong><small>{formatSize(f.size)}{f.addedAt ? " · " + ago(f.addedAt) : ""}</small></span>
    {f.favorite && <Star size={13} className="an-doc-star" fill="currentColor" aria-label="Favourite" />}
    {onToggle && <Tip label={attached ? "Remove from message" : "Attach to message"} side="left"><button type="button" className="an-attach" aria-pressed={!!attached} aria-label={attached ? `Remove ${f.name}` : `Attach ${f.name}`} onClick={onToggle}>{attached ? <Check size={14} /> : <Paperclip size={14} />}</button></Tip>}
  </li>;
}
export function DocumentsPanel({ state, attached, onToggle, onUpload }: { state: AskState; attached: string[]; onToggle: (f: Attachment) => void; onUpload: (files: File[], folderId?: string) => void }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<DocumentCategory | "All" | "Favorites">("All");
  const [folder, setFolder] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const all = libraryDocuments(state);
  const folders = state.folders ?? [];
  const active = folders.find(f => f.id === folder);
  const searching = !!q.trim();
  const place = active ? all.filter(f => f.folderId === active.id) : all;
  const items = filterDocuments(place, { query: q, category: cat, sort: "recent" });
  const inFolder = (id: string) => all.filter(f => f.folderId === id).length;
  const kinds = documentCategories.map(c => [c, place.filter(f => documentCategory(f) === c).length] as const).filter(([c, n]) => n || c === cat);
  const goTo = (id: string | null) => { setFolder(id); setCat("All"); };
  const total = all.reduce((n, f) => n + f.size, 0);
  return <>
    <Hero art="documents" kicker="Library" title="Your files and folders" stats={[[all.length, "files"], [folders.length, "folders"], ...(all.length ? [[formatSize(total), "total"] as [string, string]] : [])]}>
      <div className="an-hero-row"><Field value={q} onChange={setQ} placeholder="Search files" label="Search files" /><input ref={input} type="file" hidden multiple onChange={e => { onUpload(Array.from(e.target.files ?? []), active?.id); e.target.value = ""; }} /><Tip label="Upload files" side="left"><button type="button" className="an-upload" aria-label="Upload files" onClick={() => input.current?.click()}><Upload size={16} /></button></Tip></div>
    </Hero>
    {!all.length && !folders.length ? <Empty title="No files yet" note="Upload a resume, notes or a job description to use in your chats." /> : <>
      {active ? <button type="button" className="an-back" onClick={() => goTo(null)}><ArrowLeft size={14} /> All folders</button>
        : !searching && <section className="an-psec"><h4>Folders<span>{folders.length}</span></h4><div className="an-folders">{folders.map((f, i) => <button key={f.id} type="button" className="an-folder" data-tone={projectTones[i % 5]} onClick={() => goTo(f.id)}><FolderOpen size={18} aria-hidden="true" /><span><strong>{f.name}</strong><small>{plural(inFolder(f.id), "file")}</small></span></button>)}</div></section>}
      <section className="an-psec">
        <div className="an-files-head"><h4>{active ? active.name : searching ? "Results" : "Files"}<span>{items.length}</span></h4>
          {place.length > 0 && <select aria-label="File type" value={cat} onChange={e => setCat(e.target.value as typeof cat)}><option value="All">All types</option><option value="Favorites">Favourites</option>{kinds.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}</select>}</div>
        {items.length ? <ul className="an-files-list">{items.map(f => <DocRow key={f.id} f={f} attached={attached.includes(f.id)} onToggle={() => onToggle(f)} />)}</ul>
          : searching ? <Empty title="No matches yet" note={`Nothing matches "${q.trim()}". Try a shorter word or another type.`} />
          : place.length ? <Empty title="Nothing of this type" note="Choose another type to see your files." />
          : <Empty title="This folder is empty" note="Files you upload now are saved here." />}
      </section>
    </>}
  </>;
}
