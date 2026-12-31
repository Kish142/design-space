import { useState } from "react";
import { BriefcaseBusiness, Check, FileText, Lock, Mail, Pencil, Phone, ShieldCheck, Target, Trash2, UserRound, X } from "lucide-react";
import { careerProfiles, profileSummary, sourceInfo } from "../ask-answers";
import type { AskKnowledge, MemoryItem, SourceId } from "../ask-answers";
import { Tip } from "./AskPanels";

const icons: Record<SourceId, typeof FileText> = { profile: UserRound, resumes: FileText, applications: BriefcaseBusiness, practice: Target, mail: Mail };

/* One place for what ResKit AI can use, what it remembers, and deletion. */
export function KnowledgePanel({ value, onChange, chats, onDeleteChats }: { value: AskKnowledge; onChange: (k: AskKnowledge) => void; chats: number; onDeleteChats: () => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [removed, setRemoved] = useState<{ item: MemoryItem; at: number } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const save = () => { if (text.trim()) onChange({ ...value, memory: value.memory.map(m => m.id === editing ? { ...m, text: text.trim() } : m) }); setEditing(null); };
  const remove = (item: MemoryItem) => { setRemoved({ item, at: value.memory.indexOf(item) }); onChange({ ...value, memory: value.memory.filter(m => m.id !== item.id) }); };
  const undo = () => { if (removed) onChange({ ...value, memory: value.memory.toSpliced(removed.at, 0, removed.item) }); setRemoved(null); };
  return <>
    <header className="an-phero" data-art="prompts">
      <small>Always knows</small>
      <div className="kp-who"><span aria-hidden="true">AM</span><div><h3>{profileSummary.name}</h3><p>{profileSummary.headline}</p></div></div>
      <ul className="kp-about">{profileSummary.facts.map(f => <li key={f}>{f}</li>)}</ul>
      <label className="kp-profile"><span>Career profile for new chats</span><select value={value.profile} onChange={e => onChange({ ...value, profile: e.target.value })}>{careerProfiles.map((c, i) => <option key={c} value={c}>{c}{i === 0 ? " (default)" : ""}</option>)}</select></label>
    </header>

    <section className="an-psec" aria-labelledby="kp-src">
      <div className="kp-head"><h4 id="kp-src">Can look up</h4><p>Only when a question needs it</p></div>
      <ul className="kp-card">{(Object.keys(sourceInfo) as SourceId[]).map(id => { const I = icons[id], on = value.sources[id]; return <li key={id}><label className="kp-row"><I size={17} aria-hidden="true" /><span><strong>{sourceInfo[id].label}</strong><small>{id !== "mail" ? sourceInfo[id].note : on ? "You gave permission" : "Off until you allow it"}</small></span><span className="an-switch"><input type="checkbox" role="switch" aria-label={sourceInfo[id].label} checked={on} onChange={() => onChange({ ...value, sources: { ...value.sources, [id]: !on } })} /></span></label></li>; })}</ul>
    </section>

    <section className="an-psec" aria-labelledby="kp-mem">
      <div className="kp-head"><h4 id="kp-mem">Memory</h4><p>Facts kept from your chats</p></div>
      <ul className="kp-card" data-off={!value.memoryOn}>
        <li><label className="kp-row"><span><strong>Remember between chats</strong><small>{value.memoryOn ? "You don't have to repeat yourself" : "Off. Nothing is saved or used"}</small></span><span className="an-switch"><input type="checkbox" role="switch" aria-label="Remember between chats" checked={value.memoryOn} onChange={() => onChange({ ...value, memoryOn: !value.memoryOn })} /></span></label></li>
        {value.memory.map(m => <li key={m.id} className="kp-fact">{editing === m.id ? <form onSubmit={e => { e.preventDefault(); save(); }}><input autoFocus aria-label="Edit memory" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Escape") setEditing(null); }} /><button type="submit" aria-label="Save"><Check size={15} /></button><button type="button" aria-label="Cancel" onClick={() => setEditing(null)}><X size={15} /></button></form>
          : <><span><strong>{m.text}</strong><small>From "{m.from}"</small></span><Tip label="Edit" side="left"><button type="button" aria-label={`Edit: ${m.text}`} onClick={() => { setEditing(m.id); setText(m.text); }}><Pencil size={14} /></button></Tip><Tip label="Delete" side="left"><button type="button" aria-label={`Delete: ${m.text}`} onClick={() => remove(m)}><Trash2 size={14} /></button></Tip></>}</li>)}
        {removed ? <li className="kp-undo" role="status">Memory deleted<button type="button" onClick={undo}>Undo</button></li>
          : !value.memory.length && <li className="kp-empty">Nothing saved yet. Try telling it "I can't relocate".</li>}
      </ul>
    </section>

    <section className="an-psec" aria-labelledby="kp-priv">
      <div className="kp-head"><h4 id="kp-priv">Privacy</h4></div>
      <ul className="kp-card kp-facts"><li><ShieldCheck size={16} aria-hidden="true" />Not used for AI training unless you agree</li><li><Lock size={16} aria-hidden="true" />ID, bank and health details are never remembered</li><li><Phone size={16} aria-hidden="true" />Phone, email and address are used only when needed, such as in a cover letter</li></ul>
      {confirming ? <div className="kp-confirm" role="alertdialog" aria-label="Delete all chats"><p>Delete {chats} {chats === 1 ? "chat" : "chats"}? This can't be undone.</p><button type="button" className="ac-btn" data-kind="danger" onClick={() => { onDeleteChats(); setConfirming(false); }}>Delete all</button><button type="button" className="ac-btn" onClick={() => setConfirming(false)}>Keep them</button></div>
        : <button type="button" className="ac-btn kp-delete" disabled={!chats} onClick={() => setConfirming(true)}><Trash2 size={15} />{chats ? "Delete all chats" : "No chats to delete"}</button>}
    </section>
  </>;
}
