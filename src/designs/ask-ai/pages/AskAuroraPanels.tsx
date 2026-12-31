import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Archive, ArchiveRestore, ArrowLeft, ArrowRight, ArrowUp, BriefcaseBusiness, Building2, Check, Code2, FileCode2, FileImage, FileSpreadsheet, FileText, FolderOpen, GraduationCap, LayoutGrid, Lightbulb, MessageSquare, MoreHorizontal, Paperclip, Pencil, Pin, PinOff, Plus, Presentation, Search, Star, Trash2, Upload, UserRound, X } from "lucide-react";
import { documentCategories, documentCategory, documentType, filterDocuments, filterPrompts, formatSize, groupHistoryBy, groupingLabels, historySnippet, libraryDocuments, promptCategories, promptCategory, promptTitle, searchHistory } from "../ask-data";
import type { AskState, Attachment, Chat, DocumentCategory, HistoryFilter, HistoryGrouping, LibraryDocument, PromptCategory } from "../ask-data";
import { Art } from "./AskArt";
import type { ArtKind } from "./AskArt";

/* Panels for the Aurora right rail: Search, History, Projects, Prompts and Documents. */
const DAY = 86400000;
const now = () => Date.now();
function ago(t: number) { const d = Math.round((now() - t) / DAY); return d <= 0 ? "today" : d === 1 ? "yesterday" : d + " days ago"; }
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

function ChatCard({ c, state, ops, query = "", matches = [] }: { c: Chat; state: AskState; ops: ChatOps; query?: string; matches?: { messageId: string; text: string }[] }) {
  const pi = state.projects.findIndex(p => p.id === c.projectId);
  const project = state.projects[pi];
  const links = c.associations ?? [];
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
      <span className="an-crow-icon" data-tone={project ? projectTones[pi % 5] : "plain"}>{c.pinned ? <Pin size={14} /> : <MessageSquare size={14} />}</span>
      <span className="an-crow-text">
        <strong>{query ? <Highlight text={c.title} query={query} /> : c.title}</strong>
        <small>{project ? project.name + " · " : ""}{ago(c.updatedAt)}{links[0] ? " · " + links[0].label : ""}</small>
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

/* ---------- Search ---------- */
export function SearchPanel({ state, ops }: { state: AskState; ops: ChatOps }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const results = searchHistory(state.chats, q, filter);
  const count = (f: HistoryFilter) => searchHistory(state.chats, q, f).length;
  return <>
    <Hero art="search" kicker="Search" title="Find any conversation" stats={[[state.chats.filter(c => !c.archived).length, "active chats"], [state.chats.filter(c => c.archived).length, "archived"]]}>
      <Field autoFocus value={q} onChange={setQ} placeholder="Search by topic, word or company" label="Search chats" />
    </Hero>
    <Seg label="Filter" value={filter} onChange={setFilter} options={[{ id: "all", label: "All", count: count("all") }, { id: "pinned", label: "Pinned", count: count("pinned") }, { id: "projects", label: "Projects", count: count("projects") }, { id: "archived", label: "Archived", count: count("archived") }]} />
    <section className="an-psec"><h4>{q.trim() ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "Recent"}</h4>
      {results.length ? <ul className="an-crows">{results.slice(0, q.trim() ? 30 : 6).map(r => <ChatCard key={r.chat.id} c={r.chat} state={state} ops={ops} query={q} matches={r.matches} />)}</ul>
        : <Empty title="No matches yet" note={`Nothing matches "${q}". Try a shorter word, a topic or a company name.`} />}
    </section>
  </>;
}

/* ---------- History ---------- */
export function HistoryPanel({ state, ops }: { state: AskState; ops: ChatOps }) {
  const [grouping, setGrouping] = useState<HistoryGrouping>("date");
  const [archived, setArchived] = useState(false);
  const entries = searchHistory(state.chats, "", archived ? "archived" : "all");
  const groups = groupHistoryBy(entries, grouping);
  const thisWeek = state.chats.filter(c => now() - c.updatedAt < 7 * DAY).length;
  const groupIcons: Record<HistoryGrouping, ReactNode> = { date: null, company: <Building2 size={13} />, job: <BriefcaseBusiness size={13} />, role: <UserRound size={13} /> };
  return <>
    <Hero art="history" kicker="History" title="Your conversations" stats={[[state.chats.filter(c => !c.archived).length, "active"], [thisWeek, "this week"], [state.chats.filter(c => c.pinned).length, "pinned"]]} />
    <div className="an-prow"><Seg label="Show" value={archived ? "arch" : "act"} onChange={v => setArchived(v === "arch")} options={[{ id: "act", label: "Active" }, { id: "arch", label: "Archived", icon: <Archive size={12} />, count: state.chats.filter(c => c.archived).length }]} /></div>
    <div className="an-group-by" role="radiogroup" aria-label="Group by">{(Object.keys(groupingLabels) as HistoryGrouping[]).map(g => <button key={g} type="button" role="radio" aria-checked={grouping === g} onClick={() => setGrouping(g)}>{groupIcons[g]}{groupingLabels[g].replace("By ", "")}</button>)}</div>
    {groups.length ? groups.map(g => <section key={g.key} className="an-psec"><h4>{g.label}{g.detail && <em>{g.detail}</em>}<span>{g.entries.length}</span></h4><ul className="an-crows">{g.entries.map(e => <ChatCard key={g.key + e.chat.id} c={e.chat} state={state} ops={ops} />)}</ul></section>)
      : <Empty title={archived ? "Nothing archived" : "No conversations yet"} note={archived ? "Chats you archive are kept here, out of the way." : "Start a chat and it will appear here."} />}
  </>;
}

/* ---------- Projects ---------- */
export function ProjectsPanel({ state, ops, current, onPick, onNewIn, onInstructions }: { state: AskState; ops: ChatOps; current: string; onPick: (id: string) => void; onNewIn: (id: string) => void; onInstructions: (id: string, text: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [tab, setTab] = useState<"chats" | "files" | "instructions">("chats");
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  const live = state.projects.filter(p => !p.archived);
  const pi = live.findIndex(p => p.id === openId);
  const project = live[pi];
  if (project) {
    const chats = state.chats.filter(c => c.projectId === project.id && !c.archived);
    return <>
      <button type="button" className="an-back" onClick={() => setOpenId(null)}><ArrowLeft size={14} /> All projects</button>
      <header className="an-proj-hero" data-tone={projectTones[pi % 5]}>
        <span className="an-proj-icon"><FolderOpen size={20} /></span>
        <h3>{project.name}</h3><p>{project.description}</p>
        <p className="an-phero-stats"><span><b>{chats.length}</b> chats</span><span><b>{project.files.length}</b> files</span><span><b>{state.prompts.filter(x => x.projectId === project.id).length}</b> prompts</span></p>
        <div className="an-proj-actions"><button type="button" className="an-btn-primary" onClick={() => onNewIn(project.id)}><Plus size={15} /> New chat here</button><Tip label={current === project.id ? "Used for new chats" : "Use for new chats"}><button type="button" className="an-btn-ghost" aria-pressed={current === project.id} onClick={() => onPick(project.id)}>{current === project.id ? <><Check size={14} /> Selected</> : "Select"}</button></Tip></div>
      </header>
      <Seg label="Project section" value={tab} onChange={t => { setTab(t); if (t === "instructions") { setDraft(project.instructions); setSaved(false); } }} options={[{ id: "chats", label: "Chats", count: chats.length }, { id: "files", label: "Files", count: project.files.length }, { id: "instructions", label: "Instructions" }]} />
      {tab === "chats" && (chats.length ? <ul className="an-crows">{chats.map(c => <ChatCard key={c.id} c={c} state={state} ops={ops} />)}</ul> : <Empty title="No chats yet" note="Start a chat here and it will keep this project's files and instructions in mind." />)}
      {tab === "files" && (project.files.length ? <ul className="an-files-list">{project.files.map(f => <DocRow key={f.id} f={{ ...f, projectId: project.id }} />)}</ul> : <Empty title="No files yet" note="Add files from Documents to give this project more context." />)}
      {tab === "instructions" && <div className="an-instr"><label className="an-sr" htmlFor="an-instr">Project instructions</label><textarea id="an-instr" rows={6} value={draft} placeholder="For example: keep answers short and use real examples." onChange={e => { setDraft(e.target.value); setSaved(false); }} /><div><small>ResKit follows these in every chat of this project.</small><button type="button" className="an-btn-primary" onClick={() => { onInstructions(project.id, draft); setSaved(true); }}>{saved ? <><Check size={14} /> Saved</> : "Save"}</button></div></div>}
    </>;
  }
  return <>
    <Hero art="projects" kicker="Projects" title="Organise work by goal" stats={[[live.length, "projects"], [state.chats.filter(c => c.projectId).length, "chats inside"]]} />
    <ul className="an-projects">{live.map((p, i) => { const n = state.chats.filter(c => c.projectId === p.id && !c.archived).length; return <li key={p.id}><button type="button" className="an-project" data-tone={projectTones[i % 5]} onClick={() => { setOpenId(p.id); setTab("chats"); }}>
      <span className="an-project-icon"><FolderOpen size={18} /></span>
      <span className="an-project-text"><strong>{p.name}{current === p.id && <span className="an-tag">Selected</span>}</strong><small>{p.description}</small><span className="an-project-meta"><span><MessageSquare size={11} /> {n}</span><span><Paperclip size={11} /> {p.files.length}</span><span><Pencil size={11} /> {p.instructions ? "Instructions" : "No instructions"}</span></span></span>
      <ArrowRight size={15} className="an-project-go" />
    </button></li>; })}
      <li><button type="button" className="an-project an-project-new"><Plus size={16} /> New project</button></li></ul>
  </>;
}

/* ---------- Prompts ---------- */
const promptIcons: Record<PromptCategory, typeof FileText> = { Resume: FileText, Interview: MessageSquare, Career: BriefcaseBusiness, General: Lightbulb, Learning: GraduationCap, Writing: Pencil, Development: Code2 };
const promptTone: Record<PromptCategory, string> = { Resume: "gold", Interview: "teal", Career: "green", General: "rose", Learning: "blue", Writing: "gold", Development: "violet" };
export function PromptsPanel({ state, onUse, onFavorite }: { state: AskState; onUse: (text: string) => void; onFavorite: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<PromptCategory | "All">("All");
  const [fav, setFav] = useState(false);
  const items = filterPrompts(state.prompts, { query: q, category: cat, favorites: fav });
  return <>
    <Hero art="prompts" kicker="Prompt library" title="Reuse your best prompts" stats={[[state.prompts.length, "saved"], [state.prompts.filter(p => p.favorite).length, "favourites"]]}>
      <Field value={q} onChange={setQ} placeholder="Search prompts" label="Search prompts" />
    </Hero>
    <div className="an-chipscroll" role="radiogroup" aria-label="Category">
      <button type="button" role="checkbox" aria-checked={fav} className="an-fav-chip" onClick={() => setFav(v => !v)}><Star size={12} fill={fav ? "currentColor" : "none"} /> Favourites</button>
      {(["All", ...promptCategories] as const).map(c => <button key={c} type="button" role="radio" aria-checked={cat === c} onClick={() => setCat(c)}>{c}</button>)}
    </div>
    {items.length ? <ul className="an-prompts">{items.map(p => { const k = promptCategory(p), I = promptIcons[k]; return <li key={p.id} className="an-prompt" data-tone={promptTone[k]}>
      <div className="an-prompt-head"><span className="an-prompt-icon"><I size={15} /></span><span className="an-prompt-title"><strong>{promptTitle(p)}</strong><small>{k}{p.projectId ? " · " + (state.projects.find(x => x.id === p.projectId)?.name ?? "") : " · Personal"}</small></span>
        <Tip label={p.favorite ? "Remove from favourites" : "Add to favourites"} side="left"><button type="button" className="an-star" aria-pressed={!!p.favorite} aria-label="Favourite" onClick={() => onFavorite(p.id)}><Star size={15} fill={p.favorite ? "currentColor" : "none"} /></button></Tip></div>
      <p>{p.text}</p>
      <button type="button" className="an-use" onClick={() => onUse(p.text)}>Use prompt <ArrowUp size={13} /></button>
    </li>; })}</ul> : <Empty title="No prompts found" note="Try another word or category." />}
    <button type="button" className="an-project an-project-new"><Plus size={16} /> Create prompt</button>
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
export function DocumentsPanel({ state, attached, onToggle, onUpload }: { state: AskState; attached: string[]; onToggle: (f: Attachment) => void; onUpload: (files: File[]) => void }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<DocumentCategory | "All" | "Favorites">("All");
  const [folder, setFolder] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const all = libraryDocuments(state);
  const folders = state.folders ?? [];
  const active = folders.find(f => f.id === folder);
  const items = filterDocuments(all, { query: q, category: cat, sort: "recent" }).filter(f => !active || f.folderId === active.id);
  const total = all.reduce((n, f) => n + f.size, 0);
  return <>
    <Hero art="documents" kicker="Library" title="Your files and folders" stats={[[all.length, "files"], [folders.length, "folders"], [formatSize(total), "total"]]}>
      <div className="an-hero-row"><Field value={q} onChange={setQ} placeholder="Search files" label="Search files" /><input ref={input} type="file" hidden multiple onChange={e => { onUpload(Array.from(e.target.files ?? [])); e.target.value = ""; }} /><Tip label="Upload files" side="left"><button type="button" className="an-upload" aria-label="Upload files" onClick={() => input.current?.click()}><Upload size={16} /></button></Tip></div>
    </Hero>
    {active ? <button type="button" className="an-back" onClick={() => setFolder(null)}><ArrowLeft size={14} /> All folders · <b>{active.name}</b></button>
      : <section className="an-psec"><h4>Folders<span>{folders.length}</span></h4><div className="an-folders">{folders.map((f, i) => <button key={f.id} type="button" className="an-folder" data-tone={projectTones[i % 5]} onClick={() => setFolder(f.id)}><FolderOpen size={18} /><strong>{f.name}</strong><small>{all.filter(d => d.folderId === f.id).length} files{f.pinned ? " · pinned" : ""}</small></button>)}</div></section>}
    <div className="an-typegrid" role="radiogroup" aria-label="File type">{(["All", "Favorites", ...documentCategories] as const).map(c => { const I = c === "All" ? LayoutGrid : c === "Favorites" ? Star : docIcons[c]; const n = c === "All" ? all.length : c === "Favorites" ? all.filter(f => f.favorite).length : all.filter(f => documentCategory(f) === c).length; return <button key={c} type="button" role="radio" aria-checked={cat === c} data-tone={c === "All" ? "green" : c === "Favorites" ? "gold" : docTone[c]} onClick={() => setCat(c)}><I size={14} aria-hidden="true" /><span>{c === "Favorites" ? "Favourites" : c === "Text & code" ? "Code" : c === "Presentations" ? "Slides" : c === "Spreadsheets" ? "Sheets" : c}</span><b>{n}</b></button>; })}</div>
    <section className="an-psec"><h4>Files<span>{items.length}</span></h4>
      {items.length ? <ul className="an-files-list">{items.map(f => <DocRow key={f.id} f={f} attached={attached.includes(f.id)} onToggle={() => onToggle(f)} />)}</ul> : <Empty title="No files here" note="Upload a file or change the filter." />}
    </section>
    <p className="an-privacy">{attached.length ? `${attached.length} attached to your next message` : "Attach a file to use it in your next message"}</p>
  </>;
}
