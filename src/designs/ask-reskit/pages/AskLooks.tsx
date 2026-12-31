import { AiIcon } from "../../../design-system/icons/AiIcon";
import "./ask-looks.css";

/* The chosen Home look: one soft colour wash and an outline ring icon. SVG in token colours only. */
const spark = "M0-50C4-20 20-4 50 0 20 4 4 20 0 50-4 20-20 4-50 0-20-4-4-20 0-50Z";

/** Fixed behind the page. Green flows through blue into violet, then fades down; quieter behind a chat. */
export function LookFrame({ chat }: { chat: boolean }) {
  return <div className="al-frame" data-chat={chat} aria-hidden="true"><i className="al-blend" /><i className="an-dots" /></div>;
}
export function LookIcon() {
  return <span className="al-icon-wrap" aria-hidden="true"><svg className="al-icon" viewBox="-50 -50 100 100"><circle r="47" fill="var(--surface-card)" stroke="var(--primary)" strokeWidth="2" /><path d={spark} transform="scale(.48)" fill="var(--primary)" /></svg></span>;
}
export function LookMark({ thinking }: { thinking: boolean }) {
  return <span className="al-mark" data-thinking={thinking} aria-hidden="true"><AiIcon size={16} /></span>;
}
