import { useState } from "react";
import { ArrowRight, Check, FileText, ShieldCheck, UserRound, BriefcaseBusiness, X, Unplug, Puzzle, Wifi, RefreshCw } from "lucide-react";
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
        {isResult && <div className={"xa-result " + scene}>
          <div className="xa-emblem" aria-hidden="true">{scene === "connected" ? <Check size={34} strokeWidth={3} /> : scene === "failed" ? <Unplug size={32} /> : <X size={32} strokeWidth={2.5} />}</div>
          <h1>{scene === "connected" ? "Extension connected" : scene === "failed" ? "Connection failed" : "Connection cancelled"}</h1>
          <p>{scene === "connected" ? "Signed in as anita.raman@example.com" : scene === "failed" ? "We couldn't reach the extension. Your account is unchanged." : "Nothing was shared with the extension."}</p>
          {scene === "connected" && <ol className="xa-steps">{["Go to a job page", "Open ResKit from your toolbar", "See how well you match"].map((t, n) => <li key={t}><span>{n + 1}</span>{t}</li>)}</ol>}
          {scene === "failed" && <ul className="xa-checks"><li><Puzzle size={16} />Check that the ResKit extension is turned on</li><li><Wifi size={16} />Check your internet connection</li><li><RefreshCw size={16} />Reload this tab, then try again</li></ul>}
          {scene === "connected"
            ? <button className="xa-btn primary" onClick={() => setScene("signedin")}>Back to my job tab <ArrowRight size={16} /></button>
            : <button className="xa-btn primary" onClick={() => setScene("signedin")}><RefreshCw size={16} /> Try again</button>}
          {scene === "connected" ? <small className="xa-fine">Disconnect any time in Settings.</small> : <button className="xa-text xa-cancel-link">{scene === "failed" ? "Get help" : "Close this tab"}</button>}
        </div>}
      </div>
    </main>
  </div>;
}

export function ExtensionAuthorizeGreenPage() {
  return <ExtensionAuthorizePage header="green" />;
}
