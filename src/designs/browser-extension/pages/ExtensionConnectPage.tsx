import { useState } from "react";
import { ArrowRight, Check, ExternalLink, FileText, Link2, LoaderCircle, RefreshCw, ShieldCheck, Sparkles, TriangleAlert, UserRound, X, BriefcaseBusiness } from "lucide-react";
import "../extension-panel.css";
import "../extension-tabs.css";

type Scene = "signedout" | "waiting" | "connected" | "expired";
const scenes: { id: Scene; label: string }[] = [{ id: "signedout", label: "Signed out" }, { id: "waiting", label: "Waiting" }, { id: "connected", label: "Connected" }, { id: "expired", label: "Expired" }];
const perks = [
  { icon: Sparkles, text: "See how well each job matches your profile" },
  { icon: FileText, text: "Tailor your resume and write cover letters" },
  { icon: UserRound, text: "Autofill applications from your profile" },
  { icon: BriefcaseBusiness, text: "Track applied jobs in one place" },
];

export function ExtensionConnectPage() {
  const [scene, setScene] = useState<Scene>("signedout");
  return <div className="ex-shell ex-tabs-shell" data-design-id="extension-connect">
    <header className="ex-header">
      <div className="ex-brand"><span className="ex-brand-mark">R</span><div><strong>ResKit</strong><small>{scene === "connected" ? "Connected" : "Connect your account"}</small></div></div>
      <div className="ex-header-actions"><button title="Close panel" aria-label="Close panel"><X size={19} /></button></div>
    </header>
    <div className="ex-scenes ex-scenes-bar" role="group" aria-label="Design preview state"><small>Preview state</small>{scenes.map(c => <button key={c.id} aria-pressed={scene === c.id} onClick={() => setScene(c.id)}>{c.label}</button>)}</div>
    <div className="ex-tab-body"><div className="ex-content ex-connect">
      {scene === "signedout" && <>
        <section className="ex-job ex-connect-hero">
          <span className="ex-connect-link"><span className="ex-brand-mark ex-cm-r">R</span><Link2 size={18} /><span className="ex-cm-browser"><ShieldCheck size={20} /></span></span>
          <h1>Connect to ResKit</h1>
          <p>Sign in with your ResKit account to use your profile and resumes on job pages.</p>
          <button className="ex-primary ex-wide" onClick={() => setScene("waiting")}>Connect with ResKit <ExternalLink size={15} /></button>
          <small>New to ResKit? <a href="#signup" onClick={e => e.preventDefault()}>Create a free account</a></small>
        </section>
        <section className="ex-card"><h2 className="ex-category">What you can do</h2>
          <div className="ex-card-body ex-perks">{perks.map(p => <div key={p.text}><span className="ex-fact-icon sage"><p.icon size={15} /></span>{p.text}</div>)}</div></section>
        <p className="ex-connect-note"><ShieldCheck size={14} /> You stay in control. ResKit never submits an application for you.</p>
      </>}
      {scene === "waiting" && <section className="ex-card ex-state"><div className="ex-card-body">
        <span className="ex-state-icon ex-wait"><LoaderCircle size={22} className="ex-spin" /></span>
        <strong>Finish signing in on ResKit</strong>
        <p>We opened ResKit in a new tab. Sign in there and approve this extension. This panel updates by itself.</p>
        <button className="ex-outline ex-wide" onClick={() => flashOpen()}><ExternalLink size={15} /> Reopen sign-in tab</button>
        <button className="ex-linkbtn" onClick={() => setScene("signedout")}>Cancel</button>
      </div></section>}
      {scene === "connected" && <section className="ex-card ex-state"><div className="ex-card-body">
        <span className="ex-state-icon ex-ok"><Check size={24} strokeWidth={2.5} /></span>
        <strong>You're connected</strong>
        <p>Signed in as <b>anita.raman@example.com</b>. Open any job page to see your match.</p>
        <button className="ex-primary ex-wide">Go to this page <ArrowRight size={15} /></button>
        <button className="ex-linkbtn" onClick={() => setScene("signedout")}>Disconnect</button>
      </div></section>}
      {scene === "expired" && <section className="ex-card ex-state ex-warnbox"><div className="ex-card-body">
        <span className="ex-state-icon"><TriangleAlert size={22} /></span>
        <strong>Your session expired</strong>
        <p>Sign in again to keep using your profile and resumes. Your saved jobs and tracked applications are safe.</p>
        <button className="ex-primary ex-wide" onClick={() => setScene("waiting")}><RefreshCw size={16} /> Reconnect</button>
      </div></section>}
    </div></div>
  </div>;
  function flashOpen() { /* design preview only */ }
}
