import { ChevronLeft, ChevronRight, ExternalLink, MailOpen, PanelRight, Star } from "lucide-react";
import { kindLabel, mailAccounts, matchedTo } from "../mail-data";
import type { Conversation, Outcome, Paragraph, Slot } from "../mail.types";
import { KindArt } from "./KindArt";
import { ProviderLogo } from "./ProviderLogo";
import { ReplyBox } from "./ReplyBox";

const text = (p: Paragraph) => typeof p === "string" ? p : <>{p.before}<mark>{p.evidence}</mark>{p.after}</>;
type Props = {
  item: Conversation; outcome?: Outcome; position: number; total: number; starred: boolean; panel: boolean; slot?: Slot; replying: boolean;
  onMove: (step: number) => void; onStar: () => void; onUnread: () => void; onPanel: () => void; onSlot: (slot: Slot) => void; onReplying: (open: boolean) => void; onChange: (next: Outcome) => void;
};

export function Reader({ item, outcome, position, total, starred, panel, slot, replying, onMove, onStar, onUnread, onPanel, onSlot, onReplying, onChange }: Props) {
  const match = matchedTo(item, outcome);
  const account = mailAccounts[item.provider];
  return (
    <section className="ci-reader" data-kind={item.kind} aria-label={`Email from ${item.company}`}>
      <div className="ml-scroll ci-reader-scroll">
        <header className="ci-hero">
          <div className="ci-toolbar">
            <button type="button" aria-label="Previous email" disabled={position <= 1} onClick={() => onMove(-1)}><ChevronLeft size={18} /></button>
            <span>{position} of {total}</span>
            <button type="button" aria-label="Next email" disabled={position >= total} onClick={() => onMove(1)}><ChevronRight size={18} /></button>
            <i />
            <button type="button" className="ci-star" aria-label={starred ? "Remove star" : "Star email"} aria-pressed={starred} onClick={onStar}><Star size={17} /></button>
            <button type="button" aria-label="Mark as unread" title="Mark as unread" onClick={onUnread}><MailOpen size={17} /></button>
            <a href={account.url} target="_blank" rel="noreferrer" aria-label={`Open in ${account.name}`} title={`Open in ${account.name}`}><ExternalLink size={17} /></a>
            <button type="button" aria-label={panel ? "Hide job" : "Show job"} title={panel ? "Hide job" : "Show job"} aria-pressed={panel} onClick={onPanel}><PanelRight size={17} /></button>
          </div>
          <div className="ci-hero-main">
            <div><span className="ci-chip">{kindLabel[item.kind]}</span><h2>{item.subject}</h2><p>{match?.role ?? item.role} at {item.company}</p></div>
            <KindArt kind={item.kind} />
          </div>
          <dl className="ci-facts">{item.facts.map(f => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
        </header>
        <article className="ci-letter">
          <header>
            <span className="ci-avatar" aria-hidden="true">{item.senderInitials}</span>
            <div><strong>{item.sender}</strong><span>{item.address}</span></div>
            <p><time>{item.day === "Earlier this week" ? item.time : `${item.day}, ${item.time}`}</time><ProviderLogo provider={item.provider} size={16} /></p>
          </header>
          {item.body.map((p, i) => <p key={i}>{text(p)}</p>)}
        </article>
      </div>
      {item.draft && (!item.candidates || outcome?.settled) && outcome?.settled !== "Dismissed" && <ReplyBox item={item} draft={item.draft} slot={slot} onSlot={onSlot} open={replying} onOpen={onReplying} sent={!!outcome?.sent} onSent={() => onChange({ sent: true })} />}
    </section>
  );
}
