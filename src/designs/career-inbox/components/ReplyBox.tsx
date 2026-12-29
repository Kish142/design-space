import { useEffect, useState } from "react";
import { Check, Send, X } from "lucide-react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { mailAccounts } from "../mail-data";
import type { Conversation, Draft, Slot, Tone } from "../mail.types";
import { ProviderLogo } from "./ProviderLogo";

const tones: { id: Tone; label: string }[] = [{ id: "friendly", label: "Friendly" }, { id: "formal", label: "Formal" }, { id: "short", label: "Short" }];
const undoSeconds = 8;

export function ReplyBox({ item, draft, slot, onSlot, open, onOpen, sent, onSent }: { item: Conversation; draft: Draft; slot?: Slot; onSlot: (slot: Slot) => void; open: boolean; onOpen: (open: boolean) => void; sent: boolean; onSent: () => void }) {
  const [tone, setTone] = useState<Tone>("friendly");
  const [edited, setEdited] = useState<string | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const account = mailAccounts[item.provider];
  const [editedSlot, setEditedSlot] = useState(slot?.date);
  /* Picking another time redrafts the reply, so the text never names the wrong one. */
  const text = (editedSlot === slot?.date ? edited : null) ?? draft[tone].replaceAll("{slot}", slot?.label ?? "");
  const isEdited = edited !== null && editedSlot === slot?.date;

  const gap = text.match(/\[(add [^\]]+)\]/)?.[1];

  useEffect(() => {
    if (left === null) return;
    const timer = setTimeout(() => { if (left <= 1) { setLeft(null); onSent(); } else setLeft(left - 1); }, 1000);
    return () => clearTimeout(timer);
  }, [left, onSent]);

  if (sent) return <div className="ml-reply is-done" role="status"><Check size={18} aria-hidden="true" /><p><strong>Reply sent to {item.sender}</strong><span>From {account.address}</span></p></div>;
  if (left !== null) return <div className="ml-reply is-done" role="status"><Send size={17} aria-hidden="true" /><p><strong>Sending in {left} seconds</strong><span>To {item.sender}, from {account.address}</span></p><button type="button" className="ml-button is-small" onClick={() => { setLeft(null); onOpen(true); }}>Undo send</button></div>;

  const slots = item.slots && (
    <div className="ml-slots" role="radiogroup" aria-label="Time to accept">
      {item.slots.map(s => <button type="button" key={s.date} role="radio" aria-checked={slot?.date === s.date} onClick={() => onSlot(s)}>{s.day} {s.date}, {s.time}</button>)}
    </div>
  );

  if (!open) return (
    <div className="ml-reply is-closed">
      <div className="ml-reply-lead"><AiIcon size={17} /><p><strong>Your reply is ready</strong><span>{text.split("\n\n")[1]}</span></p></div>
      <button type="button" className="ml-button is-primary" onClick={() => onOpen(true)}>Review reply</button>
    </div>
  );

  return (
    <section className="ml-reply is-open" aria-label={`Reply to ${item.sender}`}>
      <header>
        <p>To <strong>{item.sender}</strong><span className="ml-from">from <ProviderLogo provider={item.provider} size={14} />{account.address}</span></p>
        <button type="button" className="ml-icon-button" aria-label="Close reply" onClick={() => onOpen(false)}><X size={17} /></button>
      </header>
      {slots}
      <textarea aria-label="Reply" value={text} onChange={e => { setEdited(e.target.value); setEditedSlot(slot?.date); }} />
      {gap && <p className="ml-gap">ResKit does not know this yet: {gap.replace("add ", "")}. Fill in the bracket to send.</p>}
      <footer>
        <div className="ml-tones" role="radiogroup" aria-label="Tone">{tones.map(t => <button type="button" key={t.id} role="radio" aria-checked={tone === t.id} onClick={() => { setTone(t.id); setEdited(null); }}>{t.label}</button>)}</div>
        {isEdited && <button type="button" className="ml-link" onClick={() => setEdited(null)}>Discard my edits</button>}
        <button type="button" className="ml-button is-primary" disabled={!text.trim() || !!gap} onClick={() => { onOpen(false); setLeft(undoSeconds); }}><Send size={16} aria-hidden="true" />Send reply</button>
      </footer>
    </section>
  );
}
