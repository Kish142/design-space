import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Download, FileText, Mail, Paperclip, Plus, ArrowRight, ShieldCheck, Minus, Sparkles } from "lucide-react";
import { readStudioProfiles } from "../../resume-studio/resume-store";
import { analyzeJob } from "../extension-data";
import { readExtension } from "../extension-store";

const slug = (v: string) => v.trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");

export function ResumeTab({ intent }: { intent?: "resume" | "cover" | null }) {
  const { job, profileId } = readExtension();
  const profile = readStudioProfiles().find(p => p.id === profileId) ?? readStudioProfiles()[0];
  const insights = profile ? analyzeJob(job, profile) : null;
  const matched = insights?.matched ?? [];
  const [resume, setResume] = useState(intent === "resume");
  const [cover, setCover] = useState(intent === "cover");
  const [attached, setAttached] = useState(false);
  const [coverAttached, setCoverAttached] = useState(false);
  const [diff, setDiff] = useState(false);
  const [notice, setNotice] = useState("");
  const flash = (m: string) => { setNotice(m); setTimeout(() => setNotice(""), 3500); };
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

  return <div className="ex-content ex-rt">
    {notice && <div className="ex-notice" role="status">{notice}</div>}
    <div className="ex-rt-for"><small>Tailoring for</small><strong>{job.title}</strong><span>{job.company} · using your {profile?.name ?? "career"} profile</span></div>

    <section className="ex-card">
      <h2 className="ex-category"><span className="ex-category-icon blue"><FileText size={17} /></span>Resume</h2>
      <div className="ex-card-body">
        {!resume ? <div className="ex-step">
          <p>Create a version of your resume that puts the skills and experience for this job first. Only your existing information is reordered or reworded.</p>
          <button className="ex-primary ex-wide" disabled={!profile} onClick={() => setResume(true)}><Sparkles size={17} /> Tailor resume</button>
        </div> : <>
          <div className="ex-file"><FileText size={20} /><div><strong>{filename}</strong><small>ATS-friendly PDF · 1 page</small></div></div>
          <div className="ex-rt-actions ex-rt-actions-main">
            <button className="ex-primary" onClick={() => { setAttached(true); flash("Resume attached to the upload field on this page."); }}>{attached ? <Check size={16} /> : <Paperclip size={16} />} {attached ? "Attached" : "Attach to application"}</button>
            <button className="ex-icon-btn" aria-label="Download resume" title="Download" onClick={() => flash("Downloaded " + filename)}><Download size={17} /></button>
          </div>
          <small className="ex-rt-hint">If the site blocks automatic upload, download the file and choose it manually.</small>
          <div className="ex-linkrow"><button onClick={() => { flash("Resume regenerated from your latest profile."); }}>Regenerate</button><button aria-expanded={diff} onClick={() => setDiff(v => !v)}>What changed {diff ? <ChevronUp size={13} /> : <ChevronDown size={13} />}</button></div>
          {diff && <div className="ex-changes ex-changes-in">
            {changes.map(c => <div key={c.text} className={"ex-change " + c.kind}><span>{c.kind === "add" ? <Plus size={13} /> : c.kind === "move" ? <ArrowRight size={13} /> : <Check size={13} />}</span><div><strong>{c.text}</strong><p>{c.detail}</p></div></div>)}
            <div className="ex-checks"><strong><ShieldCheck size={13} /> Check before download</strong>{checks.map(c => <div key={c.text} className={c.ok ? "ok" : "warn"}>{c.ok ? <Check size={13} /> : <Minus size={13} />}{c.text}</div>)}</div>
          </div>}
        </>}
      </div>
    </section>

    <section className="ex-card">
      <h2 className="ex-category"><span className="ex-category-icon gold"><Mail size={17} /></span>Cover letter</h2>
      <div className="ex-card-body">
        {!cover ? <div className="ex-step">
          <p>Write a short letter for this role from your profile. You can edit it before using it.</p>
          <button className="ex-outline ex-wide" disabled={!profile} onClick={() => setCover(true)}><Mail size={17} /> Write cover letter</button>
        </div> : <>
          <p className="ex-letter">Dear Hiring Team,{"\n\n"}I am writing to express my interest in the {job.title} position at {job.company}. My profile includes {matched.slice(0, 3).join(", ") || "relevant experience"}, which overlap with this role…</p>
          <div className="ex-rt-actions ex-rt-actions-main">
            <button className="ex-outline" onClick={() => { setCoverAttached(true); flash("Cover letter attached."); }}>{coverAttached ? <Check size={16} /> : <Paperclip size={16} />} {coverAttached ? "Attached" : "Attach"}</button>
            <button className="ex-icon-btn" aria-label="Copy cover letter" title="Copy" onClick={() => flash("Cover letter copied.")}><Copy size={17} /></button>
          </div>
        </>}
      </div>
    </section>
  </div>;
}
