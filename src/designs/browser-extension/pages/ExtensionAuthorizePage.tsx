import { useState } from "react";
import { ArrowRight, Check, FileText, ShieldCheck, UserRound, BriefcaseBusiness, TriangleAlert, RefreshCw } from "lucide-react";
import logo from "../../../assets/logos/reskit.svg";
import "../extension-authorize.css";

type Scene = "signedin" | "signedout" | "connected" | "failed" | "cancelled";
const scenes: { id: Scene; label: string }[] = [{ id: "signedin", label: "Signed in" }, { id: "signedout", label: "Signed out" }, { id: "connected", label: "Connected" }, { id: "failed", label: "Failed" }, { id: "cancelled", label: "Cancelled" }];
const access = [
  { icon: UserRound, title: "Your career profile", text: "To match you to jobs and fill application forms." },
  { icon: FileText, title: "Your resumes", text: "To tailor a resume for each job and attach it." },
  { icon: BriefcaseBusiness, title: "Your applications", text: "To save jobs and track the ones you apply to." },
];

export function ExtensionAuthorizePage({ header = "light" }: { header?: "light" | "green" } = {}) {
  const [scene, setScene] = useState<Scene>("signedin");
  const isResult = scene === "connected" || scene === "failed" || scene === "cancelled";
  return <div className={"xa-page xa-" + header} data-design-id="extension-authorize">
    <div className="xa-preview" role="group" aria-label="Design preview state"><small>Preview state</small>{scenes.map(c => <button key={c.id} aria-pressed={scene === c.id} onClick={() => setScene(c.id)}>{c.label}</button>)}</div>
    <main className="xa-card">
      <header className={"xa-hero" + (isResult ? " compact" : "")}>
        <div className="xa-brandline"><i role="img" aria-label="ResKit" style={{ maskImage: `url("${logo}")`, WebkitMaskImage: `url("${logo}")` }} /></div>
        {!isResult && <><h1>{scene === "signedin" ? "Connect your account" : "Sign in to connect"}</h1>
        <p>{scene === "signedin" ? "Use ResKit on any job page you visit." : "Sign in to ResKit, then approve the extension."}</p></>}
      </header>
      <div className="xa-body">
        {scene === "signedin" && <>
          <div className="xa-account"><span className="xa-avatar">AR</span><div><strong>Anita Raman</strong><small>anita.raman@example.com</small></div><button className="xa-text">Switch</button></div>
          <h3>The extension will use</h3>
          <ul className="xa-list">{access.map(a => <li key={a.title}><span className="xa-ic"><a.icon size={17} /></span><div><strong>{a.title}</strong><small>{a.text}</small></div></li>)}</ul>
          <div className="xa-safe"><ShieldCheck size={16} /><span>It never submits applications for you or sees your password.</span></div>
          <button className="xa-btn primary" onClick={() => setScene("connected")}>Connect extension <ArrowRight size={16} /></button>
          <button className="xa-text xa-cancel-link" onClick={() => setScene("cancelled")}>Cancel</button>
        </>}
        {scene === "signedout" && <div className="xa-form">
          <label>Email<input type="email" placeholder="you@example.com" /></label>
          <label>Password<input type="password" placeholder="Your password" /></label>
          <button className="xa-btn primary" onClick={() => setScene("signedin")}>Sign in and continue <ArrowRight size={16} /></button>
          <div className="xa-or"><span>or</span></div>
          <button className="xa-btn ghost">Continue with Google</button>
          <p className="xa-fine">New to ResKit? <a href="#signup" onClick={e => e.preventDefault()}>Create a free account</a></p>
        </div>}
        {scene === "connected" && <div className="xa-r-ok">
          <h1>You're connected</h1>
          <p>The ResKit extension is ready to use.</p>
          <dl><div><dt>Account</dt><dd>anita.raman@example.com</dd></div><div><dt>Browser</dt><dd>This browser</dd></div><div><dt>Status</dt><dd className="ok"><Check size={14} strokeWidth={3} /> Active</dd></div></dl>
          <button className="xa-btn primary" onClick={() => setScene("signedin")}>Back to my job tab <ArrowRight size={16} /></button>
          <button className="xa-text xa-cancel-link">Disconnect</button>
        </div>}
        {scene === "failed" && <div className="xa-r-fail">
          <div className="xa-alert" role="alert"><TriangleAlert size={18} /><div><h1>Couldn't connect</h1><p>The extension didn't respond.</p></div></div>
          <p className="xa-fix">Make sure the ResKit extension is turned on in your browser, then reload this tab.</p>
          <div className="xa-pair"><button className="xa-btn ghost">Get help</button><button className="xa-btn primary" onClick={() => setScene("signedin")}><RefreshCw size={16} /> Try again</button></div>
        </div>}
        {scene === "cancelled" && <div className="xa-r-stop">
          <h1>Not connected</h1>
          <p>You cancelled the request, so nothing was shared. You can connect later from the extension.</p>
          <div className="xa-inline"><button className="xa-text" onClick={() => setScene("signedin")}>Connect anyway</button><span aria-hidden="true">·</span><button className="xa-text">Close this tab</button></div>
        </div>}
      </div>
    </main>
  </div>;
}

export function ExtensionAuthorizeGreenPage() {
  return <ExtensionAuthorizePage header="green" />;
}
