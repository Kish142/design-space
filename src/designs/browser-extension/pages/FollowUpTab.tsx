import { useState } from "react";
import { Bell, BellRing, Bookmark, BriefcaseBusiness, CalendarPlus, Check, Copy, Mail, MessageSquare, Plus, Send, Trash2, UserRound } from "lucide-react";
import { readExtension } from "../extension-store";

type Reminder = { id: number; label: string; date: string; done: boolean };
const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const fmt = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const steps = ["Saved", "Applied", "Follow-up", "Interview"];

export function FollowUpTab() {
  const { job } = readExtension();
  const [stage, setStage] = useState(1);
  const [reminders, setReminders] = useState<Reminder[]>([{ id: 1, label: "Follow up with recruiter", date: addDays(5), done: false }]);
  const [custom, setCustom] = useState(addDays(10));
  const [channel, setChannel] = useState<"email" | "linkedin">("email");
  const [tone, setTone] = useState("Polite");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"intro" | "followup">("followup");
  const [notice, setNotice] = useState("");
  const flash = (m: string) => { setNotice(m); setTimeout(() => setNotice(""), 3500); };
  const hello = name.trim() ? "Hi " + name.trim().split(" ")[0] + "," : "Hi [Recruiter name],";
  const body = kind === "followup"
    ? hello + "\n\nI applied for the " + job.title + " role at " + job.company + " and wanted to follow up on my application. I remain very interested and would be glad to share anything that helps your review.\n\nThank you for your time.\n[Your name]"
    : hello + "\n\nI came across the " + job.title + " opening at " + job.company + " and believe my background is a good fit. I would welcome a short conversation about the role.\n\nThank you,\n[Your name]";
  const subject = (kind === "followup" ? "Following up: " : "Interested in: ") + job.title;
  const [draft, setDraft] = useState("");
  const text = draft || body;
  function add(label: string, date: string) { setReminders(r => [...r, { id: Date.now(), label, date, done: false }].sort((a, b) => a.date.localeCompare(b.date))); flash("Reminder set for " + fmt(date) + "."); }

  return <div className="ex-content ex-rt">
    {notice && <div className="ex-notice" role="status">{notice}</div>}
    <section className="ex-card">
      <h2 className="ex-category"><span className="ex-category-icon sage"><BriefcaseBusiness size={17} /></span>Application status<span className="ex-pill">{steps[stage]}</span></h2>
      <div className="ex-card-body">
        <div className="ex-steps">{steps.map((s, i) => <button key={s} className={(i <= stage ? "done " : "") + (i === stage ? "cur" : "")} onClick={() => setStage(i)} aria-label={"Mark as " + s}><span>{i < stage ? <Check size={11} /> : i === 0 ? <Bookmark size={11} /> : i + 1}</span>{s}</button>)}</div>
        <small className="ex-rt-hint">{stage === 1 ? "Marked applied by you. ResKit cannot verify submission on this site." : "Status syncs to Job Applications in ResKit."}</small>
      </div>
    </section>

    <section className="ex-card">
      <h2 className="ex-category"><span className="ex-category-icon gold"><BellRing size={17} /></span>Follow-up reminders<span className="ex-pill">{reminders.filter(r => !r.done).length}</span></h2>
      <div className="ex-card-body">
        <div className="ex-quick">{[["In 3 days", 3], ["In 1 week", 7], ["In 2 weeks", 14]].map(([l, n]) => <button key={l as string} onClick={() => add("Follow up on " + job.title, addDays(n as number))}><Plus size={12} />{l}</button>)}</div>
        <div className="ex-custom"><input type="date" aria-label="Custom reminder date" min={addDays(0)} value={custom} onChange={e => setCustom(e.target.value)} /><button className="ex-outline" onClick={() => custom && add("Follow up on " + job.title, custom)}><CalendarPlus size={15} /> Set</button></div>
        {reminders.map(r => <div key={r.id} className={"ex-rem" + (r.done ? " done" : "")}><button aria-label={r.done ? "Mark not done" : "Mark done"} onClick={() => setReminders(list => list.map(x => x.id === r.id ? { ...x, done: !x.done } : x))}>{r.done && <Check size={12} />}</button><div><strong>{r.label}</strong><small>{fmt(r.date)}</small></div><button aria-label="Delete reminder" className="ex-rem-del" onClick={() => setReminders(list => list.filter(x => x.id !== r.id))}><Trash2 size={14} /></button></div>)}
        {!reminders.length && <small className="ex-rt-hint"><Bell size={13} /> No reminders yet.</small>}
        <small className="ex-rt-hint">Reminders appear in your ResKit dashboard and notify you.</small>
      </div>
    </section>

    <section className="ex-card">
      <h2 className="ex-category"><span className="ex-category-icon blue"><Mail size={17} /></span>Message to recruiter<span className="ex-pill">Draft only</span></h2>
      <div className="ex-card-body ex-msg">
        <div className="ex-seg" role="group" aria-label="Message type">{(["followup", "intro"] as const).map(k => <button key={k} aria-pressed={kind === k} onClick={() => { setKind(k); setDraft(""); }}>{k === "followup" ? "Follow-up" : "Introduction"}</button>)}</div>
        <div className="ex-seg" role="group" aria-label="Channel">{(["email", "linkedin"] as const).map(c => <button key={c} aria-pressed={channel === c} onClick={() => setChannel(c)}>{c === "email" ? <Mail size={13} /> : <MessageSquare size={13} />}{c === "email" ? "Email" : "LinkedIn"}</button>)}</div>
        <label className="ex-field"><span><UserRound size={13} /> Recruiter name (optional)</span><input value={name} onChange={e => { setName(e.target.value); setDraft(""); }} placeholder="e.g. Priya Sharma" /></label>
        <label className="ex-field"><span>Tone</span><select value={tone} onChange={e => setTone(e.target.value)}>{["Polite", "Direct", "Warm"].map(t => <option key={t}>{t}</option>)}</select></label>
        {channel === "email" && <div className="ex-subject"><small>Subject</small><strong>{subject}</strong></div>}
        <textarea aria-label="Message draft" rows={9} value={text} onChange={e => setDraft(e.target.value)} />
        <div className="ex-rt-actions"><button className="ex-outline" onClick={() => flash("Message copied.")}><Copy size={16} /> Copy</button><button className="ex-primary" onClick={() => flash(channel === "email" ? "Opened in your mail app. Review and send there." : "Copied. Paste it into LinkedIn.")}><Send size={16} /> {channel === "email" ? "Open in mail app" : "Copy for LinkedIn"}</button></div>
        <small className="ex-rt-hint">ResKit never sends messages for you. You review and send them yourself.</small>
      </div>
    </section>
  </div>;
}
