import { useState } from "react";
import { ArrowRight, Check, FileText, Lock, ShieldCheck, Sparkles, UserRound, BriefcaseBusiness, X, Puzzle } from "lucide-react";
import logo from "../../../assets/logos/reskit.svg";
import "../extension-authorize.css";

type Scene = "signedin" | "signedout" | "connected" | "cancelled";
const scenes: { id: Scene; label: string }[] = [{ id: "signedin", label: "Signed in" }, { id: "signedout", label: "Signed out" }, { id: "connected", label: "Connected" }, { id: "cancelled", label: "Cancelled" }];
const access = [
  { icon: UserRound, title: "Your career profile", text: "To match you to jobs and fill application forms." },
  { icon: FileText, title: "Your resumes", text: "To tailor a resume for each job and attach it." },
  { icon: BriefcaseBusiness, title: "Your applications", text: "To save jobs and track the ones you apply to." },
];
const notAccess = ["Submit applications for you", "Fill a form unless you ask it to", "See your ResKit password"];

export function ExtensionAuthorizePage() {
  const [scene, setScene] = useState<Scene>("signedin");
  return <div className="xa-page" data-design-id="extension-authorize">
    <div className="xa-preview" role="group" aria-label="Design preview state"><small>Preview state</small>{scenes.map(c => <button key={c.id} aria-pressed={scene === c.id} onClick={() => setScene(c.id)}>{c.label}</button>)}</div>
    <aside className="xa-brand">
      <img src={logo} alt="ResKit" className="xa-logo" />
      <div className="xa-brand-copy">
        <h2>Bring ResKit to every job page</h2>
        <ul><li><Sparkles size={18} /> Instant match and skill gaps</li><li><FileText size={18} /> Tailored resumes in one click</li><li><UserRound size={18} /> Autofill from your profile</li></ul>
      </div>
      <small>You can disconnect the extension any time from Settings.</small>
    </aside>
    <main className="xa-main">
      <div className="xa-card">
        <div className="xa-link"><span className="xa-r">R</span><span className="xa-dots"><i /><i /><i /></span><span className="xa-chrome"><Puzzle size={22} /></span></div>
        {scene === "signedin" && <>
          <h1>Allow the ResKit extension to connect?</h1>
          <p className="xa-sub">The extension is asking to use your ResKit account.</p>
          <div className="xa-account"><span className="xa-avatar">AR</span><div><strong>Anita Raman</strong><small>anita.raman@example.com</small></div><button className="xa-text">Switch account</button></div>
          <div className="xa-block"><h3>It will be able to</h3>{access.map(a => <div className="xa-row" key={a.title}><span className="xa-ic"><a.icon size={16} /></span><div><strong>{a.title}</strong><small>{a.text}</small></div></div>)}</div>
          <div className="xa-block xa-no"><h3>It will not</h3>{notAccess.map(n => <div className="xa-row xa-row-no" key={n}><X size={14} />{n}</div>)}</div>
          <div className="xa-actions"><button className="xa-btn ghost" onClick={() => setScene("cancelled")}>Cancel</button><button className="xa-btn primary" onClick={() => setScene("connected")}>Connect extension <ArrowRight size={16} /></button></div>
          <p className="xa-fine"><Lock size={12} /> Only connect if you started this from the ResKit extension.</p>
        </>}
        {scene === "signedout" && <>
          <h1>Sign in to connect the extension</h1>
          <p className="xa-sub">Sign in to ResKit, then approve the extension.</p>
          <div className="xa-form">
            <label>Email<input type="email" placeholder="you@example.com" /></label>
            <label>Password<input type="password" placeholder="Your password" /></label>
            <button className="xa-btn primary full" onClick={() => setScene("signedin")}>Sign in and continue</button>
            <div className="xa-or"><span>or</span></div>
            <button className="xa-btn ghost full">Continue with Google</button>
          </div>
          <p className="xa-fine">New to ResKit? <a href="#signup" onClick={e => e.preventDefault()}>Create a free account</a></p>
        </>}
        {scene === "connected" && <>
          <span className="xa-done"><Check size={30} strokeWidth={2.5} /></span>
          <h1>Extension connected</h1>
          <p className="xa-sub">You can close this tab and go back to your job search. The ResKit panel is signed in as <b>anita.raman@example.com</b>.</p>
          <button className="xa-btn primary full" onClick={() => setScene("signedin")}>Close this tab</button>
          <p className="xa-fine"><ShieldCheck size={12} /> Disconnect any time in Settings → Extension.</p>
        </>}
        {scene === "cancelled" && <>
          <span className="xa-done xa-cancel"><X size={28} /></span>
          <h1>Connection cancelled</h1>
          <p className="xa-sub">The extension was not connected, and nothing was shared. You can try again from the extension panel.</p>
          <div className="xa-actions"><button className="xa-btn ghost" onClick={() => setScene("signedin")}>Review again</button><button className="xa-btn primary" onClick={() => setScene("signedin")}>Close this tab</button></div>
        </>}
      </div>
    </main>
  </div>;
}
