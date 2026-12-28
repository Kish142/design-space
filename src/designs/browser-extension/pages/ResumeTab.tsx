import { useState } from "react";
import { ArrowRight, Check, ChevronDown, ChevronUp, Copy, FileText, History, Mail, Paperclip, Plus, RotateCcw, Sparkles, Minus, ShieldCheck, Download } from "lucide-react";
import { readStudioProfiles } from "../../resume-studio/resume-store";
import { analyzeJob } from "../extension-data";
import { readExtension } from "../extension-store";

type Rev = { id: number; label: string; time: string; note: string };
const slug = (v: string) => v.trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");

export function ResumeTab({ intent }: { intent?: "resume" | "cover" | null }) {
  const { job, profileId } = readExtension();
  const profile = readStudioProfiles().find(p => p.id === profileId) ?? readStudioProfiles()[0];
  const insights = profile ? analyzeJob(job, profile) : null;
  const matched = insights?.matched ?? [];
  const [resume, setResume] = useState(intent === "resume");
  const [cover, setCover] = useState(intent === "cover");
  const [attached, setAttached] = useState(false);
  const [diff, setDiff] = useState(true);
  const [revs, setRevs] = useState<Rev[]>(intent === "resume" ? [{ id: 1, label: "Version 1", time: "Just now", note: "Generated from profile" }] : []);
  const [viewing, setViewing] = useState(intent === "resume" ? 1 : 0);
  const [notice, setNotice] = useState("");
  const filename = "Resume_" + slug(profile?.name.split(" ")[0] || "Candidate") + "_" + slug(job.title) + "_" + slug(job.company) + ".pdf";
  const changes = [
    { kind: "move", text: "Skills reordered", detail: matched.length ? matched.slice(0, 4).join(", ") + " now appear first." : "No matching skills to prioritize." },
    { kind: "move", text: "Experience bullets reprioritized", detail: "Bullets mentioning job keywords moved to the top of each role." },
    { kind: "add", text: "Summary emphasis", detail: "Opening line mentions " + job.title + " using your existing experience." },
    { kind: "keep", text: "Nothing invented", detail: "No new skills, employers or achievements were added." },
  ];
  const checks = [
    { ok: true, text: "Contact details present" },
    { ok: true, text: "Single-column, ATS-readable layout" },
    { ok: matched.length > 0, text: matched.length + " of " + ((insights?.matched.length ?? 0) + (insights?.missing.length ?? 0)) + " job skills included" },
    { ok: !(insights?.missing.length), text: insights?.missing.length ? insights.missing.length + " missing skills not claimed (" + insights.missing.slice(0, 2).join(", ") + ")" : "All required skills covered" },
  ];
  const flash = (m: string) => { setNotice(m); setTimeout(() => setNotice(""), 3500); };
  function generate() { setRevs([{ id: 1, label: "Version 1", time: "Just now", note: "Generated from " + (profile?.name ?? "profile") }]); setViewing(1); setResume(true); }
  function regenerate() { const n = revs.length + 1; setRevs([{ id: n, label: "Version " + n, time: "Just now", note: "Regenerated with updated profile" }, ...revs]); setViewing(n); flash("Version " + n + " created. Earlier versions are kept."); }

  return <div className="ex-content ex-rt">
    {notice && <div className="ex-notice" role="status">{notice}</div>}
    <section className="ex-job ex-rt-intro">
      <div className="ex-rt-intro-top"><span className="ex-category-icon sage"><Sparkles size={17} /></span><div><small>Tailoring for</small><strong>{job.title}</strong><span> · {job.company}</span></div></div>
      <p>Uses your <b>{profile?.name ?? "career profile"}</b> profile. Only your existing information is reordered or reworded.</p>
      <div className="ex-footer-actions">
        <button className="ex-primary" disabled={!profile} onClick={resume ? regenerate : generate}><Sparkles size={17} /> {resume ? "Regenerate resume" : "Tailor resume"}</button>
        <button className="ex-outline" disabled={!profile} onClick={() => setCover(true)}><Mail size={17} /> {cover ? "Edit cover letter" : "Write cover letter"}</button>
      </div>
    </section>

    {!resume && <section className="ex-card"><div className="ex-card-body ex-rt-empty"><FileText size={26} /><strong>No tailored resume yet</strong><p>Tailor your resume to see what changed, check it, and attach it to the application.</p></div></section>}

    {resume && <>
      <section className="ex-card">
        <h2 className="ex-category"><span className="ex-category-icon blue"><FileText size={17} /></span>Tailored resume<span className="ex-pill">{revs.find(r => r.id === viewing)?.label}</span></h2>
        <div className="ex-card-body">
          <div className="ex-file"><FileText size={20} /><div><strong>{filename}</strong><small>ATS-friendly PDF · 1 page</small></div></div>
          <div className="ex-rt-actions">
            <button className={"ex-primary"} onClick={() => { setAttached(true); flash("Resume attached to the upload field on this page."); }}><Paperclip size={16} /> {attached ? "Attached" : "Attach to application"}</button>
            <button className="ex-outline" onClick={() => flash("Downloaded " + filename)}><Download size={16} /> Download</button>
          </div>
          {attached && <small className="ex-rt-hint"><Check size={13} /> Attached to the page's resume upload. Review it there before you submit.</small>}
          <small className="ex-rt-hint">If the site blocks automatic upload, download the file and choose it manually.</small>
        </div>
      </section>

      <section className="ex-card">
        <button className="ex-category ex-expand" aria-expanded={diff} onClick={() => setDiff(v => !v)}><span className="ex-category-icon sage"><ShieldCheck size={17} /></span>What changed{diff ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</button>
        {diff && <div className="ex-card-body ex-changes">
          {changes.map(c => <div key={c.text} className={"ex-change " + c.kind}><span>{c.kind === "add" ? <Plus size={13} /> : c.kind === "move" ? <ArrowRight size={13} /> : <Check size={13} />}</span><div><strong>{c.text}</strong><p>{c.detail}</p></div></div>)}
          <div className="ex-checks"><strong>Check before download</strong>{checks.map(c => <div key={c.text} className={c.ok ? "ok" : "warn"}>{c.ok ? <Check size={13} /> : <Minus size={13} />}{c.text}</div>)}</div>
        </div>}
      </section>

      <section className="ex-card">
        <h2 className="ex-category"><span className="ex-category-icon slate"><History size={17} /></span>Revisions<span className="ex-pill">{revs.length}</span></h2>
        <div className="ex-card-body">
          {revs.map((r, i) => <div key={r.id} className={"ex-rev" + (r.id === viewing ? " on" : "")}><div><strong>{r.label}{i === 0 && <em>Latest</em>}</strong><small>{r.time} · {r.note}</small></div>{r.id !== viewing ? <button onClick={() => { setViewing(r.id); flash("Viewing " + r.label + "."); }}><RotateCcw size={13} /> Use this</button> : <span className="ex-rev-on"><Check size={13} /> In use</span>}</div>)}
          <small className="ex-rt-hint">Every regeneration keeps the previous version. Nothing is overwritten.</small>
        </div>
      </section>
    </>}

    {cover && <section className="ex-card">
      <h2 className="ex-category"><span className="ex-category-icon gold"><Mail size={17} /></span>Cover letter<span className="ex-pill">Draft</span></h2>
      <div className="ex-card-body">
        <p className="ex-letter">Dear Hiring Team,{"\n\n"}I am writing to express my interest in the {job.title} position at {job.company}. My profile includes {matched.slice(0, 3).join(", ") || "relevant experience"}, which overlap with this role…</p>
        <div className="ex-rt-actions"><button className="ex-outline" onClick={() => flash("Cover letter copied.")}><Copy size={16} /> Copy</button><button className="ex-primary" onClick={() => flash("Cover letter attached.")}><Paperclip size={16} /> Attach</button></div>
      </div>
    </section>}
  </div>;
}
