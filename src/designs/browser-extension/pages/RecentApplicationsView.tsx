import { useState } from "react";
import { ArrowLeft, Check, ChevronRight, ClipboardCheck, ExternalLink } from "lucide-react";

type Item = { id: number; title: string; company: string; source: string; when: string; status: "applied" | "confirm" | "saved" };
const initial: Item[] = [
  { id: 1, title: "Senior Frontend Developer", company: "Northstar Labs", source: "LinkedIn", when: "10 min ago", status: "confirm" },
  { id: 2, title: "React Engineer", company: "Pixel Works", source: "Naukri", when: "Today, 9:40 AM", status: "confirm" },
  { id: 3, title: "UI Developer", company: "Brightpath", source: "Indeed", when: "Yesterday", status: "applied" },
  { id: 4, title: "Frontend Lead", company: "Orbit Systems", source: "Wellfound", when: "3 days ago", status: "applied" },
];
const initials = (c: string) => c.split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join("");

export function RecentApplicationsView({ onBack, onOpen }: { onBack: () => void; onOpen: (title: string) => void }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState("");
  const flash = (m: string) => { setNotice(m); setTimeout(() => setNotice(""), 3000); };
  const set = (id: number, status: Item["status"], msg: string) => { setItems(l => l.map(i => i.id === id ? { ...i, status } : i)); flash(msg); };
  const pending = items.filter(i => i.status === "confirm");
  const rest = items.filter(i => i.status !== "confirm");
  const row = (i: Item) => <div key={i.id} className={"ex-app-row " + i.status}>
    <button className="ex-app-main" onClick={() => onOpen(i.title)} aria-label={"Open " + i.title + " at " + i.company}>
      <span className="ex-company-avatar">{initials(i.company)}</span>
      <span className="ex-app-text"><strong>{i.title}</strong><small>{i.company} · {i.source} · {i.when}</small></span>
      {i.status === "applied" && <span className="ex-pill"><Check size={11} /> Applied</span>}
      {i.status === "saved" && <span className="ex-pill ex-pill-soft">Saved</span>}
      <ChevronRight size={16} className="ex-app-chev" />
    </button>
    {i.status === "confirm" && <div className="ex-app-ask"><span><ClipboardCheck size={14} /> Did you apply?</span><button className="ex-tb-yes" onClick={() => set(i.id, "applied", "Marked as Applied.")}>Yes, I applied</button><button onClick={() => set(i.id, "saved", "Kept as Saved.")}>Not yet</button></div>}
  </div>;
  return <div className="ex-content ex-rt">
    {notice && <div className="ex-notice" role="status">{notice}</div>}
    <div className="ex-app-head"><button className="ex-icon-btn" onClick={onBack} aria-label="Back to job"><ArrowLeft size={17} /></button><div><strong>Applied this session</strong><small>Last 7 days · {items.length} jobs</small></div></div>
    {pending.length > 0 && <section className="ex-card ex-app-pending">
      <h2 className="ex-category">Needs confirmation<span className="ex-pill ex-pill-warn">{pending.length}</span></h2>
      <div className="ex-card-body">{pending.map(row)}<small className="ex-rt-hint">ResKit saw these application forms but could not confirm they were sent. Tracking stays on hold until you answer.</small></div>
    </section>}
    <section className="ex-card">
      <h2 className="ex-category">Recent</h2>
      <div className="ex-card-body">{rest.length ? rest.map(row) : <small className="ex-rt-hint">Nothing else yet.</small>}</div>
    </section>
    <a className="ex-job-link" href="#all" onClick={e => e.preventDefault()}>View all applications in ResKit <ExternalLink size={13} /></a>
  </div>;
}
