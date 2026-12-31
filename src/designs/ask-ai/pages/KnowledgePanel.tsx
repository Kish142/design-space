import { useState } from "react";
import { BriefcaseBusiness, Check, FileText, Lock, Mail, Pencil, ShieldCheck, Target, Trash2, UserRound, X } from "lucide-react";
import { careerProfiles, profileSummary, sourceInfo } from "../ask-answers";
import type { AskKnowledge, SourceId } from "../ask-answers";
import { Tip } from "./AskAuroraPanels";

const icons: Record<SourceId, typeof FileText> = { profile: UserRound, resumes: FileText, applications: BriefcaseBusiness, practice: Target, mail: Mail };

/* One place for what ResKit AI can use, what it remembers, and deletion. */
export function KnowledgePanel({ value, onChange, chats, onDeleteChats }: { value: AskKnowledge; onChange: (k: AskKnowledge) => void; chats: number; onDeleteChats: () => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [confirming, setConfirming] = useState(false);
  const save = () => { if (text.trim()) onChange({ ...value, memory: value.memory.map(m => m.id === editing ? { ...m, text: text.trim() } : m) }); setEditing(null); };
  return <>
    <section className="kp-you" aria-labelledby="kp-you">
      <span className="kp-avatar" aria-hidden="true">AM</span>
      <div><h3 id="kp-you">{profileSummary.name}</h3><p>{profileSummary.headline}</p></div>
      <ul>{profileSummary.facts.map(f => <li key={f}>{f}</li>)}</ul>
      <label className="kp-profile"><span>Career profile for new chats</span><select value={value.profile} onChange={e => onChange({ ...value, profile: e.target.value })}>{careerProfiles.map((c, i) => <option key={c} value={c}>{c}{i === 0 ? " (default)" : ""}</option>)}</select></label>
      <p className="kp-note">ResKit AI always knows this summary from My Profile.</p>
    </section>

    <section className="kp-sec" aria-labelledby="kp-src"><h3 id="kp-src">What it can look up</h3><p>Fetched only when a question needs it.</p>
      <ul className="kp-list">{(Object.keys(sourceInfo) as SourceId[]).map(id => { const I = icons[id], mail = id === "mail"; return <li key={id}><label><I size={17} aria-hidden="true" /><span><strong>{sourceInfo[id].label}</strong><small>{mail ? value.sources.mail ? "You gave permission" : "Off until you give permission" : sourceInfo[id].note}</small></span><span className="an-switch"><input type="checkbox" role="switch" aria-label={sourceInfo[id].label} checked={value.sources[id]} onChange={() => onChange({ ...value, sources: { ...value.sources, [id]: !value.sources[id] } })} /></span></label></li>; })}</ul>
    </section>

    <section className="kp-sec" aria-labelledby="kp-mem"><div className="kp-head"><h3 id="kp-mem">Memory</h3><span className="an-switch"><input type="checkbox" role="switch" aria-label="Remember things between chats" checked={value.memoryOn} onChange={() => onChange({ ...value, memoryOn: !value.memoryOn })} /></span></div>
      <p>{value.memoryOn ? "Lasting facts from your chats, so you don't repeat them." : "Off. Nothing new is saved, and these aren't used."}</p>
      {value.memory.length ? <ul className="kp-mem" data-off={!value.memoryOn}>{value.memory.map(m => <li key={m.id}>{editing === m.id ? <form onSubmit={e => { e.preventDefault(); save(); }}><input autoFocus aria-label="Edit memory" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Escape") setEditing(null); }} /><button type="submit" aria-label="Save"><Check size={15} /></button><button type="button" aria-label="Cancel" onClick={() => setEditing(null)}><X size={15} /></button></form>
        : <><span><strong>{m.text}</strong><small>From "{m.from}"</small></span><Tip label="Edit" side="left"><button type="button" aria-label={`Edit: ${m.text}`} onClick={() => { setEditing(m.id); setText(m.text); }}><Pencil size={14} /></button></Tip><Tip label="Delete" side="left"><button type="button" aria-label={`Delete: ${m.text}`} onClick={() => onChange({ ...value, memory: value.memory.filter(x => x.id !== m.id) })}><Trash2 size={14} /></button></Tip></>}</li>)}</ul>
        : <p className="kp-empty">Nothing saved yet. Tell ResKit AI something lasting, such as "I can't relocate".</p>}
    </section>

    <section className="kp-sec" aria-labelledby="kp-priv"><h3 id="kp-priv">Privacy</h3>
      <ul className="kp-facts"><li><ShieldCheck size={16} /> Your data isn't used for AI training unless you agree.</li><li><Lock size={16} /> ID numbers, bank details and health information are never saved to memory.</li></ul>
      {confirming ? <div className="kp-confirm" role="alertdialog" aria-label="Delete all chats"><p>Delete all {chats} chats? This can't be undone.</p><button type="button" className="ac-btn" data-kind="danger" onClick={() => { onDeleteChats(); setConfirming(false); }}>Delete all chats</button><button type="button" className="ac-btn" onClick={() => setConfirming(false)}>Keep them</button></div>
        : <button type="button" className="ac-btn" disabled={!chats} onClick={() => setConfirming(true)}><Trash2 size={15} /> Delete all chats</button>}
    </section>
  </>;
}
