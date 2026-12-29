import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ConfirmDialog } from "../../../design-system/components/ConfirmDialog";
import { mailAccounts, stageLabel } from "../mail-data";
import type { Provider, Stage } from "../mail.types";
import { ProviderLogo } from "./ProviderLogo";

const automatic: { stage: Stage; when: string }[] = [
  { stage: "shortlisted", when: "They say you passed the first review" },
  { stage: "interviewing", when: "They invite you or confirm a time" },
  { stage: "offer", when: "They send an offer" },
  { stage: "rejected", when: "They say they are not moving forward" },
];
type Account = { provider: Provider; connected: boolean; synced: string; kept: number };

export function MailSettings({ only, onBack }: { only?: Provider; onBack: () => void }) {
  const [accounts, setAccounts] = useState<Account[]>(([["gmail", 5], ["outlook", 3]] as const).map(([provider, kept]) => ({ provider, connected: !only || only === provider, synced: "2 minutes ago", kept: !only || only === provider ? kept : 0 })));
  const [on, setOn] = useState<Stage[]>(["shortlisted", "interviewing", "offer", "rejected"]);
  const [deleting, setDeleting] = useState<Provider | null>(null);
  const patch = (provider: Provider, next: Partial<Account>) => setAccounts(list => list.map(a => a.provider === provider ? { ...a, ...next } : a));

  return (
    <div className="ml-settings">
      <button type="button" className="ml-link" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" />Back to Career inbox</button>
      <h1>Mail settings</h1>
      <div className="ml-settings-grid">
        <section>
          <h2>Connected inboxes</h2>
          <div className="ml-accounts">{accounts.map(a => (
            <article key={a.provider} data-off={!a.connected || undefined}>
              <header><ProviderLogo provider={a.provider} size={28} /><div><h3>{mailAccounts[a.provider].name}</h3><p>{mailAccounts[a.provider].address}</p></div><span data-on={a.connected || undefined}>{a.connected ? "Connected" : "Not connected"}</span></header>
              <p>{a.connected ? `Checked ${a.synced}. ` : ""}{a.kept ? `${a.kept} job conversations stored.` : "No mail stored."}</p>
              <footer>
                {a.connected ? <button type="button" className="ml-button is-small" onClick={() => patch(a.provider, { connected: false })}>Disconnect</button> : <button type="button" className="ml-button is-small is-solid" onClick={() => patch(a.provider, { connected: true, synced: "just now" })}>Connect</button>}
                {a.kept > 0 && <button type="button" className="ml-link is-danger" onClick={() => setDeleting(a.provider)}>Delete stored mail</button>}
              </footer>
            </article>
          ))}</div>
        </section>
        <section>
          <h2>Update status automatically</h2>
          <p>Turn one off and ResKit will ask you first.</p>
          <ul className="ml-rules">{automatic.map(({ stage, when }) => {
            const active = on.includes(stage);
            return <li key={stage}><div><b data-stage={stage}>{stageLabel[stage]}</b><span>{when}</span></div><button type="button" role="switch" className="ml-switch" aria-checked={active} aria-label={`Automatic updates to ${stageLabel[stage]}`} onClick={() => setOn(active ? on.filter(s => s !== stage) : [...on, stage])}><i /></button></li>;
          })}</ul>
        </section>
      </div>
      {deleting && <ConfirmDialog title={`Delete stored ${mailAccounts[deleting].name} mail?`} confirmLabel="Delete stored mail" onCancel={() => setDeleting(null)} onConfirm={() => { patch(deleting, { kept: 0, connected: false }); setDeleting(null); }}><p>Summaries and matches from {mailAccounts[deleting].address} are removed and the inbox is disconnected. Your original emails and application statuses stay as they are.</p></ConfirmDialog>}
    </div>
  );
}
