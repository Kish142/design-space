import { useState } from "react";
import type { ReactNode } from "react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { ConnectMail } from "../components/ConnectMail";
import { InboxHeader } from "../components/InboxHeader";
import { InboxList } from "../components/InboxList";
import { JobCard } from "../components/JobCard";
import { MailSettings } from "../components/MailSettings";
import { Reader } from "../components/Reader";
import { conversations } from "../mail-data";
import type { Conversation, Outcome, Provider, Slot } from "../mail.types";
import "./mail.css";
import "./career-inbox.css";

type View = "connect" | "mail" | "settings";
const toggle = (list: string[], id: string) => list.includes(id) ? list.filter(x => x !== id) : [...list, id];

/** What a page assistant can read and change. */
export type MailAssistantApi = { item: Conversation; items: Conversation[]; outcomes: Record<string, Outcome>; slot?: Slot; openEmail: (id: string) => void; openReply: () => void };

/** Where a flow opens. Everything after that is the same working inbox. */
type Props = { start?: View; open?: string; outcome?: Outcome; replying?: boolean; asking?: boolean; connecting?: Provider; found?: boolean; only?: Provider; assistant?: (api: MailAssistantApi) => ReactNode };

export function MailPage({ start = "mail", open = "northstar", outcome, replying: replyOpen = false, asking, connecting, found, only, assistant }: Props) {
  const [view, setView] = useState<View>(start);
  const [accounts, setAccounts] = useState<Provider[]>(only ? [only] : ["gmail", "outlook"]);
  const [account, setAccount] = useState<Provider | "all">(only ?? "all");
  const [selected, setSelected] = useState(open);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>(outcome ? { [open]: outcome } : {});
  const [unread, setUnread] = useState(() => conversations.filter(c => c.unread && c.id !== open).map(c => c.id));
  const [starred, setStarred] = useState(() => conversations.filter(c => c.starred).map(c => c.id));
  const [slots, setSlots] = useState<Record<string, Slot>>({});
  const [replying, setReplying] = useState(replyOpen);
  const [panel, setPanel] = useState(true);

  const items = conversations.filter(c => accounts.includes(c.provider) && (account === "all" || c.provider === account));
  const item = items.find(c => c.id === selected) ?? items[0];
  const index = items.indexOf(item);
  const slot = slots[item.id] ?? item.slots?.[0];
  const show = (id: string) => { setSelected(id); setUnread(list => list.filter(x => x !== id)); setReplying(false); };
  const change = (next: Outcome) => setOutcomes(all => ({ ...all, [item.id]: { ...all[item.id], ...next } }));
  const pick = (next: Slot) => setSlots(all => ({ ...all, [item.id]: next }));

  return (
    <ApplicationLayout activeItem="career-inbox" overlay={view === "mail" && assistant?.({ item, items, outcomes, slot, openEmail: show, openReply: () => setReplying(true) })}>
      {view === "connect" && <ConnectMail provider={connecting} found={found} onOpen={provider => { setAccounts([provider]); setAccount(provider); setView("mail"); }} />}
      {view === "settings" && <MailSettings only={accounts.length === 1 ? accounts[0] : undefined} onBack={() => setView("mail")} />}
      {view === "mail" && (
        <div className="ci-page">
          <InboxHeader accounts={accounts} account={account} onAccount={setAccount} onSettings={() => setView("settings")} />
          <div className="ci-desk" data-panel={panel || undefined}>
            <InboxList items={items} outcomes={outcomes} unread={unread} starred={starred} selected={item.id} onSelect={show} onStar={id => setStarred(list => toggle(list, id))} />
            <Reader key={item.id} item={item} outcome={outcomes[item.id]} position={index + 1} total={items.length} starred={starred.includes(item.id)} panel={panel} slot={slot} replying={replying}
              onMove={step => show(items[index + step].id)} onStar={() => setStarred(list => toggle(list, item.id))} onUnread={() => setUnread(list => [...new Set([...list, item.id])])} onPanel={() => setPanel(!panel)} onSlot={pick} onReplying={setReplying} onChange={change} />
            {panel && <JobCard key={`${item.id}-job`} item={item} asking={asking && item.id === open} outcome={outcomes[item.id]} onChange={change} />}
          </div>
        </div>
      )}
    </ApplicationLayout>
  );
}
