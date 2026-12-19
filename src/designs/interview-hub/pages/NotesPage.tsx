import { useState } from "react";
import { MessageSquareText, NotebookPen, Pencil, Pin, PinOff, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { ConfirmDialog } from "../../../design-system/components/ConfirmDialog";
import { EmptyState } from "../../../design-system/components/EmptyState";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { SelectField, TextAreaField, TextField } from "../../../design-system/forms/FormControls";
import { HubHeader, HubNav } from "../components/HubParts";
import { useNotes } from "../notes-store";
import { noteSourceLabels } from "../practice-data";
import type { NoteSource, PrepNote } from "../practice-data";
import "./interview-hub.css";
import "./practice.css";

const sourceIcons = { feedback: Sparkles, ask: MessageSquareText, manual: NotebookPen };
const jobs = ["Northstar Labs", "Vertex Labs", "Riverstone Labs", "General practice"];
const blank = (): PrepNote => ({ id: crypto.randomUUID(), title: "", body: "", source: "manual", job: jobs[0], skill: "", date: "Today" });

export function NotesPage() {
  const { notes, save, remove, togglePin } = useNotes();
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<"all" | NoteSource>("all");
  const [draft, setDraft] = useState<PrepNote | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<PrepNote | null>(null);
  const rows = notes
    .filter(n => (source === "all" || n.source === source) && (!query || (n.title + n.body + n.skill).toLowerCase().includes(query.toLowerCase())))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  function submit() {
    if (!draft) return;
    if (!draft.title.trim() || !draft.body.trim()) { setError("Add a title and some note text."); return; }
    save({ ...draft, title: draft.title.trim(), body: draft.body.trim(), skill: draft.skill.trim() });
    setDraft(null);
  }
  const count = (s: "all" | NoteSource) => s === "all" ? notes.length : notes.filter(n => n.source === s).length;

  return <ApplicationLayout activeItem="interview-hub">
    <div className="ih-page" data-design-id="ih-notes" data-design-name="Notes">
      <HubHeader />
      <HubNav active="notes" />
      <div className="nt-toolbar">
        <div className="nt-filters" role="radiogroup" aria-label="Filter notes by source">
          {(["all", "feedback", "ask", "manual"] as const).map(s => <button key={s} type="button" role="radio" aria-checked={source === s} onClick={() => setSource(s)}>{s === "all" ? "All notes" : s === "manual" ? "My notes" : noteSourceLabels[s]}<span>{count(s)}</span></button>)}
        </div>
        <label className="hs-search"><Search size={16} aria-hidden="true" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search notes" aria-label="Search notes" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={14} /></button>}</label>
        <button type="button" className="ih-primary" onClick={() => { setError(""); setDraft(blank()); }}><Plus size={16} /> New note</button>
      </div>

      {rows.length ? <div className="nt-grid">
        {rows.map(n => { const Icon = sourceIcons[n.source]; return <article key={n.id} className="nt-card" data-source={n.source} data-pinned={Boolean(n.pinned)}>
          <header>
            <span className="nt-source"><Icon size={13} /> {noteSourceLabels[n.source]}</span>
            <div className="nt-actions">
              <button type="button" aria-label={n.pinned ? `Unpin ${n.title}` : `Pin ${n.title}`} title={n.pinned ? "Unpin" : "Pin to top"} onClick={() => togglePin(n.id)}>{n.pinned ? <PinOff size={15} /> : <Pin size={15} />}</button>
              <button type="button" aria-label={`Edit ${n.title}`} title="Edit" onClick={() => { setError(""); setDraft({ ...n }); }}><Pencil size={15} /></button>
              <button type="button" aria-label={`Delete ${n.title}`} title="Delete" onClick={() => setDeleting(n)}><Trash2 size={15} /></button>
            </div>
          </header>
          <h3>{n.title}</h3>
          <p>{n.body}</p>
          <footer>{n.skill && <span className="as-tag">{n.skill}</span>}<span className="nt-meta">{n.job} · {n.date}</span></footer>
        </article>; })}
      </div> : <div className="ih-card"><EmptyState title={notes.length ? "No matching notes" : "No notes yet"} description={notes.length ? "Try a different search or filter." : "Save feedback from an assessment or an answer from Ask ResKit, or write your own."}><button type="button" className="ih-outline" onClick={() => { setQuery(""); setSource("all"); }}>Show all notes</button></EmptyState></div>}

      {draft && <FormDialog headerTone="green" title={notes.some(n => n.id === draft.id) ? "Edit note" : "New note"} description="Keep stories, answers and reminders for your interviews in one place." submitLabel="Save note" onSubmit={submit} onCancel={() => setDraft(null)}>
        <div className="nt-form">
          <TextField label="Title" required value={draft.title} onChange={e => { setDraft({ ...draft, title: e.target.value }); setError(""); }} />
          <TextAreaField label="Note" required rows={6} value={draft.body} onChange={e => { setDraft({ ...draft, body: e.target.value }); setError(""); }} help="Tip: use Situation, Task, Action, Result for behavioural stories." />
          <div className="nt-form-pair">
            <SelectField label="Job" value={draft.job} onChange={e => setDraft({ ...draft, job: e.target.value })}>{jobs.map(j => <option key={j}>{j}</option>)}</SelectField>
            <TextField label="Skill" optional value={draft.skill} onChange={e => setDraft({ ...draft, skill: e.target.value })} placeholder="For example, System design" />
          </div>
          {error && <p className="ps-error" role="alert">{error}</p>}
        </div>
      </FormDialog>}
      {deleting && <ConfirmDialog title="Delete this note?" confirmLabel="Delete note" onCancel={() => setDeleting(null)} onConfirm={() => { remove(deleting.id); setDeleting(null); }}><p>"{deleting.title}" will be removed. This can't be undone.</p></ConfirmDialog>}
    </div>
  </ApplicationLayout>;
}
