import { useEffect, useState } from "react";
import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { mailAccounts } from "../mail-data";
import type { Provider } from "../mail.types";
import { ProviderLogo } from "./ProviderLogo";

const inbox = [
  { from: "Northstar Labs", subject: "Interview invitation", stage: "Interviewing", tone: "interviewing" },
  { from: "City Electricity", subject: "Your October bill" },
  { from: "Vertex Retail", subject: "You have been shortlisted", stage: "Shortlisted", tone: "shortlisted" },
  { from: "Mum", subject: "Photos from Sunday" },
  { from: "Atlas Logistics", subject: "Your offer letter", stage: "Offer received", tone: "offer" },
];
const results: Record<Provider, string[]> = {
  gmail: ["5 job conversations", "3 matched to your applications", "1 new job, 1 to check with you"],
  outlook: ["3 job conversations", "3 matched to your applications", "1 shortlisted"],
};

export function ConnectMail({ provider: chosen, found: done, onOpen }: { provider?: Provider; found?: boolean; onOpen: (provider: Provider) => void }) {
  const [provider, setProvider] = useState<Provider | null>(chosen ?? null);
  const [step, setStep] = useState(done ? 3 : 0);
  const found = results[provider ?? "gmail"];
  useEffect(() => {
    if (!provider || step >= found.length) return;
    const timer = setTimeout(() => setStep(step + 1), 900);
    return () => clearTimeout(timer);
  }, [provider, step, found.length]);
  const ready = step >= found.length;

  return (
    <div className="ml-connect">
      <section className="ml-connect-copy">
        {!provider ? <>
          <h1>Let your inbox update your applications</h1>
          <p>When a recruiter writes, ResKit moves the job to the right stage and drafts your reply.</p>
          <div className="ml-connect-buttons">{(["gmail", "outlook"] as const).map(p => <button type="button" key={p} onClick={() => setProvider(p)}><ProviderLogo provider={p} size={24} /><span>Connect {mailAccounts[p].name}</span><ArrowRight size={17} aria-hidden="true" /></button>)}</div>
          <ul className="ml-promises">
            <li><Check size={16} aria-hidden="true" />Only job mail is kept. Everything else is skipped.</li>
            <li><Check size={16} aria-hidden="true" />Nothing is sent until you press Send.</li>
            <li><Check size={16} aria-hidden="true" />Every automatic change can be undone.</li>
          </ul>
          <p className="ml-secure"><LockKeyhole size={14} aria-hidden="true" />You sign in with Google or Microsoft. ResKit never sees your password.</p>
        </> : <div aria-live="polite">
          <ProviderLogo provider={provider} size={40} />
          <h1>{ready ? "Your job mail is ready" : "Looking for job mail"}</h1>
          <p>{mailAccounts[provider].address}, last 90 days</p>
          <ul className="ml-found">{found.map((f, i) => <li key={f} data-done={i < step || undefined}><i aria-hidden="true">{i < step && <Check size={13} strokeWidth={3} />}</i>{f}</li>)}</ul>
          <button type="button" className="ml-button is-primary" disabled={!ready} onClick={() => onOpen(provider)}>Open Career inbox</button>
        </div>}
      </section>
      <section className="ml-sorting" aria-label="Example: job emails update applications, personal emails are skipped">
        <div className="ml-sorting-heads"><span>Your inbox</span><span>Your applications</span></div>
        <ul>{inbox.map(m => (
          <li key={m.subject} data-kept={m.stage ? true : undefined}>
            <div className="ml-envelope"><strong>{m.from}</strong><span>{m.subject}</span></div>
            {m.stage ? <><span className="ml-wire" aria-hidden="true"><AiIcon size={15} /></span><b data-stage={m.tone}>{m.stage}</b></> : <em>Skipped, not stored</em>}
          </li>
        ))}</ul>
      </section>
    </div>
  );
}
