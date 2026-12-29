import { useState } from "react";
import { Mail, Check, Undo2, Trash2, ShieldCheck, Send, RefreshCw, Plus, ChevronDown } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { accounts, applicationSample, mails, needsMatch, opportunities, statusLabel } from "../email-data";
import type { Status } from "../email-data";
import "./email-sync.css";

export type EmailSyncView = "connect" | "connected" | "feed" | "reply" | "review";

const statusOrder: Status[] = ["applied", "shortlisted", "interviewing", "offer", "rejected"];

function ProviderMark({ provider }: { provider: "gmail" | "outlook" }) {
  return <span className={`es-mark es-mark-${provider}`} aria-hidden="true">{provider === "gmail" ? "G" : "O"}</span>;
}

function Connect({ view }: { view: EmailSyncView }) {
  const [accts, setAccts] = useState(accounts.map((a) => ({ ...a, connected: view === "connect" ? false : a.connected })));
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const toggle = (id: string) => setAccts((l) => l.map((a) => (a.id === id ? { ...a, connected: !a.connected } : a)));
  return (
    <div className="es-page">
      <header className="es-head">
        <p className="es-crumb">Integrations</p>
        <h1>Email</h1>
        <p className="es-lede">Connect the inbox where recruiters write to you. ResKit keeps job emails, updates your applications and drafts replies you approve.</p>
      </header>
      <div className="es-layout">
        <section className="es-accounts" aria-label="Email accounts">
          {accts.map((a) => (
            <article key={a.id} className="es-account">
              <ProviderMark provider={a.provider} />
              <div className="es-account-main">
                <h2>{a.provider === "gmail" ? "Gmail" : "Outlook"}</h2>
                {a.connected ? (
                  <>
                    <p className="es-addr">{a.address}</p>
                    <p className="es-meta"><RefreshCw size={14} aria-hidden="true" /> Synced {a.lastSync} · {a.jobEmails} job emails kept · {a.skipped} other emails ignored</p>
                  </>
                ) : <p className="es-meta">Not connected. You sign in on {a.provider === "gmail" ? "Google" : "Microsoft"}'s page, ResKit never sees your password.</p>}
              </div>
              <div className="es-account-actions">
                {a.connected ? (
                  <>
                    <button className="es-btn es-btn-quiet" onClick={() => toggle(a.id)}>Disconnect</button>
                    <button className="es-btn es-btn-danger" onClick={() => setConfirmDelete(a.id)}><Trash2 size={15} aria-hidden="true" /> Delete synced data</button>
                  </>
                ) : <button className="es-btn es-btn-primary" onClick={() => toggle(a.id)}>Connect {a.provider === "gmail" ? "Gmail" : "Outlook"}</button>}
              </div>
              {confirmDelete === a.id && (
                <div className="es-confirm" role="alertdialog" aria-label="Confirm delete">
                  <p>Delete the 38 job emails, summaries and suggestions synced from this account? Application statuses already changed stay as they are, with their notes.</p>
                  <div><button className="es-btn es-btn-danger" onClick={() => setConfirmDelete(null)}>Delete synced data</button> <button className="es-btn es-btn-quiet" onClick={() => setConfirmDelete(null)}>Keep data</button></div>
                </div>
              )}
            </article>
          ))}
          <button className="es-add"><Plus size={15} aria-hidden="true" /> Add another account</button>
        </section>
        <aside className="es-perm" aria-label="What ResKit can do">
          <h2><ShieldCheck size={18} aria-hidden="true" /> What you allow</h2>
          <dl>
            <dt>Read job emails</dt><dd>ResKit filters your inbox and keeps only emails about jobs. Other emails are never stored.</dd>
            <dt>Send replies you approve</dt><dd>A reply goes out only after you press Send, from the account that received the email.</dd>
            <dt>Change application statuses</dt><dd>Statuses update automatically from emails. Every change is logged and can be undone.</dd>
          </dl>
          <p className="es-fine">You can disconnect at any time. Deleting synced data removes stored emails and summaries.</p>
        </aside>
      </div>
    </div>
  );
}

function Feed() {
  const [status, setStatus] = useState<Status>(applicationSample.status);
  const [menu, setMenu] = useState(false);
  const changed = status !== applicationSample.previous;
  return (
    <div className="es-page">
      <header className="es-head">
        <p className="es-crumb">Job Applications · {applicationSample.company}</p>
        <h1>{applicationSample.role}</h1>
        <div className="es-tabs" role="tablist"><span role="tab">Overview</span><span role="tab">Resume</span><span role="tab" aria-selected="true" className="is-on">Emails <b>3</b></span><span role="tab">Notes</span></div>
      </header>
      <div className="es-layout">
        <section>
          <div className="es-status-row">
            <span className="es-label">Status</span>
            <span className={`es-pill es-pill-${status}`}>{statusLabel[status]}</span>
          </div>
          {status === applicationSample.status && (
            <div className="es-auto" role="status">
              <AiIcon size={16} />
              <div>
                <p><strong>Automated update from email.</strong> Changed from {statusLabel[applicationSample.previous]} to {statusLabel[applicationSample.status]} today at 9:42 AM, based on "Interview invitation: Product Designer, round 1".</p>
                <div className="es-auto-actions">
                  <button className="es-btn es-btn-quiet" onClick={() => setStatus(applicationSample.previous)}><Undo2 size={15} aria-hidden="true" /> Undo</button>
                  <div className="es-menu-wrap">
                    <button className="es-btn es-btn-quiet" aria-expanded={menu} onClick={() => setMenu(!menu)}>Change status <ChevronDown size={15} aria-hidden="true" /></button>
                    {menu && <ul className="es-menu">{statusOrder.map((s) => <li key={s}><button onClick={() => { setStatus(s); setMenu(false); }}>{statusLabel[s]}{s === status && <Check size={14} aria-hidden="true" />}</button></li>)}</ul>}
                  </div>
                </div>
              </div>
            </div>
          )}
          {changed && status !== applicationSample.status && <p className="es-reverted">Status set to {statusLabel[status]} by you. Future emails can still update it, and each change will be noted.</p>}
          <ol className="es-thread">
            {mails.map((m) => (
              <li key={m.id}>
                <div className="es-mail-top"><strong>{m.subject}</strong><time>{m.date}</time></div>
                <p className="es-from">{m.from} · {m.account}</p>
                <p className="es-summary"><AiIcon size={13} /> {m.summary}</p>
                {m.signal && <p className="es-signal">Moved status: {statusLabel[m.signal.from]} to {statusLabel[m.signal.to]}</p>}
                {m.id === "m3" && <button className="es-btn es-btn-primary es-reply-btn"><Send size={15} aria-hidden="true" /> Draft a reply</button>}
              </li>
            ))}
          </ol>
        </section>
        <aside className="es-perm">
          <h2>Interview details found</h2>
          <dl><dt>When</dt><dd>Thu 2 Jan, 11:00 AM IST · 45 min</dd><dt>Format</dt><dd>Video call, link in email</dd><dt>With</dt><dd>Priya Nair, Design Recruiter</dd></dl>
          <p className="es-fine">Add to calendar arrives with calendar sync.</p>
        </aside>
      </div>
    </div>
  );
}

function Reply() {
  const tones = ["Friendly", "Formal", "Short"];
  const bodies: Record<string, string> = {
    Friendly: "Hi Priya,\n\nThank you for the invitation. Thursday 2 January at 11:00 AM IST works well for me, and I'm glad to join the video interview for the Product Designer role.\n\nPlease send the call link when it's ready.\n\nBest regards,\nSample User",
    Formal: "Dear Priya,\n\nThank you for inviting me to interview for the Product Designer position. I confirm my availability on Thursday 2 January at 11:00 AM IST.\n\nI look forward to meeting the team.\n\nSincerely,\nSample User",
    Short: "Hi Priya, Thursday 2 January at 11:00 AM IST works for me. Please send the link. Thanks, Sample User",
  };
  const [tone, setTone] = useState("Friendly");
  const [body, setBody] = useState(bodies.Friendly);
  const [sent, setSent] = useState(false);
  return (
    <div className="es-page">
      <header className="es-head"><p className="es-crumb">Job Applications · Northwind Labs · Emails</p><h1>Reply to Priya Nair</h1></header>
      <div className="es-layout">
        <section className="es-compose">
          <div className="es-fields">
            <div><span>From</span> sample.user@gmail.com <em>the account that received this email</em></div>
            <div><span>To</span> Priya Nair</div>
            <div><span>Subject</span> Re: Interview invitation: Product Designer, round 1</div>
          </div>
          <div className="es-tones" role="radiogroup" aria-label="Tone">
            {tones.map((t) => <button key={t} role="radio" aria-checked={tone === t} className={tone === t ? "is-on" : ""} onClick={() => { setTone(t); setBody(bodies[t]); setSent(false); }}>{t}</button>)}
          </div>
          <label className="es-sr" htmlFor="es-body">Reply text</label>
          <textarea id="es-body" value={body} onChange={(e) => setBody(e.target.value)} rows={10} />
          <p className="es-fine"><AiIcon size={13} /> Drafted from this email. Edit freely. Nothing is sent until you press Send.</p>
          <div className="es-compose-actions">
            <button className="es-btn es-btn-primary" onClick={() => setSent(true)} disabled={sent}><Send size={15} aria-hidden="true" /> {sent ? "Sent" : "Send reply"}</button>
            <button className="es-btn es-btn-quiet" onClick={() => setBody(bodies[tone])}>Regenerate</button>
          </div>
          {sent && <p className="es-reverted" role="status">Reply sent from sample.user@gmail.com and added to this application's emails.</p>}
        </section>
        <aside className="es-perm"><h2>Replying to</h2><p className="es-quote">{mails[0].summary}</p></aside>
      </div>
    </div>
  );
}

function Review() {
  const [added, setAdded] = useState<string[]>([]);
  return (
    <div className="es-page">
      <header className="es-head"><p className="es-crumb">Job Applications</p><h1>Email review</h1><p className="es-lede">Things ResKit found in your inbox that need a decision from you.</p></header>
      <section className="es-block">
        <h2>New opportunities <span className="es-count">{opportunities.length}</span></h2>
        <ul className="es-rows">
          {opportunities.map((o) => (
            <li key={o.id}>
              <div><strong>{o.role}</strong> · {o.company}<p className="es-meta">{o.source} · {o.date}</p><p>{o.detail}</p></div>
              <div className="es-row-actions">
                {added.includes(o.id) ? <span className="es-pill es-pill-applied"><Check size={13} aria-hidden="true" /> Added</span> : <><button className="es-btn es-btn-primary" onClick={() => setAdded([...added, o.id])}>Add to applications</button><button className="es-btn es-btn-quiet">Not a job</button></>}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="es-block">
        <h2>Which application is this? <span className="es-count">{needsMatch.length}</span></h2>
        <ul className="es-rows">
          {needsMatch.map((n) => (
            <li key={n.id}>
              <div><strong>{n.subject}</strong><p className="es-meta">{n.from}</p></div>
              <div className="es-row-actions">{n.candidates.map((c) => <button key={c} className="es-btn es-btn-quiet">{c}</button>)}<button className="es-btn es-btn-quiet">Neither</button></div>
            </li>
          ))}
        </ul>
      </section>
      <p className="es-fine"><Mail size={13} aria-hidden="true" /> Sample data. Statuses that clear emails support are updated automatically and logged in each application.</p>
    </div>
  );
}

export function EmailSyncPage({ view }: { view: EmailSyncView }) {
  const active = view === "connect" || view === "connected" ? "integrations" : "job-applications";
  return (
    <ApplicationLayout activeItem={active}>
      {view === "feed" ? <Feed /> : view === "reply" ? <Reply /> : view === "review" ? <Review /> : <Connect view={view} />}
    </ApplicationLayout>
  );
}
