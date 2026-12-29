import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, RefreshCw, Settings } from "lucide-react";
import { mailAccounts } from "../mail-data";
import type { Provider } from "../mail.types";
import { ProviderLogo } from "./ProviderLogo";

type Props = { accounts: Provider[]; account: Provider | "all"; onAccount: (a: Provider | "all") => void; onSettings: () => void };

export function InboxHeader({ accounts, account, onAccount, onSettings }: Props) {
  const [menu, setMenu] = useState(false);
  const [sync, setSync] = useState<"idle" | "busy" | "done">("idle");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sync !== "busy") return;
    const timer = setTimeout(() => setSync("done"), 1200);
    return () => clearTimeout(timer);
  }, [sync]);
  useEffect(() => {
    if (!menu) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [menu]);
  const synced = sync === "busy" ? "Checking" : sync === "done" ? "Just now" : "2 min ago";
  const title = account === "all" ? "All inboxes" : mailAccounts[account].name;

  return (
    <header className="ci-head">
      <h1>Career inbox</h1>
      <div className="ci-mailbox">
        <div className="ml-menu ci-account" ref={root} onKeyDown={e => { if (e.key === "Escape") setMenu(false); }}>
          <button type="button" aria-expanded={menu} aria-label={`Inbox: ${title}`} onClick={() => setMenu(!menu)}>
            <span className="ci-logos">{(account === "all" ? accounts : [account]).map(p => <span key={p}><ProviderLogo provider={p} size={18} /></span>)}</span>
            <strong>{title}</strong><ChevronDown size={16} aria-hidden="true" />
          </button>
          {menu && <ul aria-label="Choose inbox">{(accounts.length > 1 ? (["all", ...accounts] as const) : accounts).map(a => <li key={a}><button type="button" aria-pressed={account === a} onClick={() => { onAccount(a); setMenu(false); }}><span>{a === "all" ? "All inboxes" : mailAccounts[a].name}{a !== "all" && <em>{mailAccounts[a].address}</em>}</span>{account === a && <Check size={15} />}</button></li>)}</ul>}
        </div>
        <button type="button" title="Sync now" aria-label={`Sync now. ${synced}`} aria-disabled={sync === "busy"} data-busy={sync === "busy" || undefined} onClick={() => setSync("busy")}><RefreshCw size={16} aria-hidden="true" /><span role="status">{synced}</span></button>
      </div>
      <button type="button" className="ci-square" aria-label="Mail settings" title="Mail settings" onClick={onSettings}><Settings size={18} /></button>
    </header>
  );
}
