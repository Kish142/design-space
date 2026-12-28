import { useState } from "react";
import { Check, Copy, CornerDownRight, ExternalLink, FileUp, FormInput, Info, MousePointerClick, RefreshCw, ScanSearch, Sparkles, TextCursorInput, TriangleAlert } from "lucide-react";

type Field = { key: string; label: string; value: string };
const groups: { title: string; fields: Field[] }[] = [
  { title: "Personal", fields: [
    { key: "name", label: "Full name", value: "Anita Raman" },
    { key: "email", label: "Email", value: "anita.raman@example.com" },
    { key: "phone", label: "Phone", value: "+91 98765 43210" },
    { key: "city", label: "Current location", value: "Bengaluru, India" } ] },
  { title: "Links", fields: [
    { key: "li", label: "LinkedIn", value: "linkedin.com/in/anita-raman" },
    { key: "gh", label: "GitHub", value: "github.com/anitaraman" } ] },
  { title: "Professional", fields: [
    { key: "role", label: "Current title", value: "Frontend Developer" },
    { key: "co", label: "Current company", value: "Pixel Works" },
    { key: "exp", label: "Total experience", value: "4 years" } ] },
];
type Scene = "ready" | "noform" | "unknown" | "locked";
const scenes: { id: Scene; label: string }[] = [{ id: "ready", label: "Detected" }, { id: "noform", label: "No form" }, { id: "unknown", label: "Unknown field" }, { id: "locked", label: "Not fillable" }];
const needsInput = ["Expected salary", "Notice period", "Why do you want to join us?"];

export function AutofillTab() {
  const [filled, setFilled] = useState<string[]>([]);
  const [focus, setFocus] = useState("phone");
  const [notice, setNotice] = useState("");
  const [scene, setScene] = useState<Scene>("ready");
  const [pick, setPick] = useState("");
  const [scanning, setScanning] = useState(false);
  const total = groups.reduce((n, g) => n + g.fields.length, 0);
  const flash = (m: string) => { setNotice(m); setTimeout(() => setNotice(""), 3000); };
  const all = groups.flatMap(g => g.fields);
  const active = all.find(f => f.key === focus)!;
  const rescan = () => { setScanning(true); setTimeout(() => { setScanning(false); flash("Still no form found. Try the options below."); }, 900); };
  const fill = (k: string) => setFilled(f => f.includes(k) ? f : [...f, k]);
  return <div className="ex-content ex-rt">
    {notice && <div className="ex-notice" role="status">{notice}</div>}
    <div className="ex-scenes" role="group" aria-label="Design preview state"><small>Preview state</small>{scenes.map(c => <button key={c.id} aria-pressed={scene === c.id} onClick={() => setScene(c.id)}>{c.label}</button>)}</div>

    {scene === "noform" ? <section className="ex-card ex-state">
      <div className="ex-card-body">
        <span className="ex-state-icon"><ScanSearch size={22} /></span>
        <strong>No application form found</strong>
        <p>This page doesn't seem to have a form ResKit can read. Your details are still here to copy.</p>
        <button className="ex-primary ex-wide" onClick={rescan} disabled={scanning}><RefreshCw size={16} className={scanning ? "ex-spin" : ""} /> {scanning ? "Scanning page…" : "Scan page again"}</button>
        <ul className="ex-tips">
          <li><MousePointerClick size={14} /><span>Open the job's <b>Apply</b> page or popup first.</span></li>
          <li><TextCursorInput size={14} /><span>Click into any form field, then press <b>Fill field</b>.</span></li>
          <li><Copy size={14} /><span>Or copy a detail below and paste it yourself.</span></li>
        </ul>
      </div>
    </section> : <section className="ex-job ex-rt-intro">
      <div className="ex-rt-intro-top"><span className="ex-category-icon sage"><FormInput size={17} /></span><div><small>Application form detected</small><strong>{total} of {total + needsInput.length} fields recognized</strong></div></div>
      <p>ResKit fills from your profile. Review every field. It never submits the form for you.</p>
      <button className="ex-primary ex-wide" onClick={() => { setFilled(all.map(f => f.key)); flash("Filled " + total + " fields. Review them on the page."); }}><Sparkles size={17} /> {filled.length === total ? "Filled all " + total + " fields" : "Fill " + total + " known fields"}</button>
    </section>}

    {scene === "unknown" && <section className="ex-card ex-active ex-warnbox">
      <div className="ex-card-body">
        <div className="ex-active-head"><TriangleAlert size={15} /><small>Field not recognized</small></div>
        <strong className="ex-field-name">“Reference code (optional)”</strong>
        <p className="ex-state-copy">ResKit isn't sure which detail belongs here. Choose one, or skip it.</p>
        <label className="ex-field"><span>Use this detail</span><select value={pick} onChange={e => setPick(e.target.value)}><option value="">Choose a detail…</option>{all.map(f => <option key={f.key} value={f.key}>{f.label}: {f.value}</option>)}</select></label>
        <div className="ex-rt-actions"><button className="ex-outline" onClick={() => setScene("ready")}>Skip field</button><button className="ex-primary" disabled={!pick} onClick={() => { flash("Filled with your selection."); setScene("ready"); }}><CornerDownRight size={15} /> Fill field</button></div>
      </div>
    </section>}

    {scene === "locked" && <section className="ex-card ex-active ex-warnbox">
      <div className="ex-card-body">
        <div className="ex-active-head"><FileUp size={15} /><small>This field can't be autofilled</small></div>
        <strong className="ex-field-name">File upload · “Resume”</strong>
        <p className="ex-state-copy">Browsers don't allow extensions to fill file, password or security-check fields. Attach your tailored resume from the Resume tab, or choose the file yourself.</p>
        <div className="ex-rt-actions"><button className="ex-outline" onClick={() => setScene("ready")}>Dismiss</button><button className="ex-primary"><FileUp size={15} /> Go to Resume tab</button></div>
      </div>
    </section>}

    {scene === "ready" && <section className="ex-card ex-active">
      <div className="ex-card-body">
        <div className="ex-active-head"><TextCursorInput size={15} /><small>Field you clicked on the page</small></div>
        <div className="ex-active-row"><div><strong>{active.label}</strong><span>{active.value}</span></div><button className="ex-primary" onClick={() => { fill(active.key); flash(active.label + " filled."); }}><CornerDownRight size={15} /> Fill field</button></div>
      </div>
    </section>}

    {groups.map(g => <section className="ex-card" key={g.title}>
      <h2 className="ex-category">{g.title}</h2>
      <div className="ex-card-body ex-af-list">
        {g.fields.map(f => <div key={f.key} className={"ex-af-row" + (focus === f.key ? " on" : "")}>
          <button className="ex-af-main" onClick={() => setFocus(f.key)} aria-label={"Select " + f.label}><small>{f.label}</small><strong>{f.value}</strong></button>
          {filled.includes(f.key) && <span className="ex-af-done"><Check size={12} /> Filled</span>}
          <button className="ex-af-icon" aria-label={"Copy " + f.label} title="Copy" onClick={() => flash(f.label + " copied.")}><Copy size={14} /></button>
        </div>)}
      </div>
    </section>)}

    <section className="ex-card">
      <h2 className="ex-category"><span className="ex-category-icon gold"><Info size={17} /></span>Needs your input</h2>
      <div className="ex-card-body">
        {needsInput.map(n => <div className="ex-need" key={n}>{n}</div>)}
        <small className="ex-rt-hint">ResKit leaves these blank. Answer them yourself on the page.</small>
        <a className="ex-job-link" href="#profile" onClick={e => e.preventDefault()}>Edit autofill details in ResKit <ExternalLink size={13} /></a>
      </div>
    </section>
  </div>;
}
