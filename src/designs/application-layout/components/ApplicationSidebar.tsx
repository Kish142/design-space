import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { Link } from "react-router";
import {
  PanelLeftOpen,
  PanelLeftClose,
  BriefcaseBusiness,
  CircleHelp,
  FileText,
  Layers,
  LayoutDashboard,
  Mails,
  MessagesSquare,
  Route,
  Settings,
  UserRound,
} from "lucide-react";
import logo from "../../../assets/logos/reskit.svg";
import logoMark from "../../../assets/logos/reskit-r.svg";
import { AiIcon } from "../../../design-system/icons/AiIcon";

const groups = [
  { id: "overview", title: "Overview", items: [
    { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  ] },
  { id: "workspace", title: "Workspace", items: [
    { id: "my-profile", label: "My Profile", Icon: UserRound },
    { id: "resume-studio", label: "Resume Studio", Icon: FileText },
    { id: "job-applications", label: "Job Applications", Icon: BriefcaseBusiness },
    { id: "career-inbox", label: "Career Inbox", Icon: Mails },
  ] },
  { id: "career-development", title: "Career Development", items: [
    { id: "ask-reskit", label: "Ask ResKit", Icon: AiIcon },
    { id: "interview-hub", label: "Practice Hub", Icon: MessagesSquare },
    { id: "career-opportunities", label: "Career Opportunities", Icon: Route },
  ] },
  { id: "setup-support", title: "Setup & Support", items: [
    { id: "integrations", label: "Integrations", Icon: Layers },
    { id: "settings", label: "Settings", Icon: Settings },
    { id: "help", label: "Help & Info", Icon: CircleHelp },
  ] },
];

export function ApplicationSidebar({ activeItem, pinned, onPinnedChange }: { activeItem: string; pinned: boolean; onPinnedChange: (pinned: boolean) => void }) {
  const [hoverExpanded, setHoverExpanded] = useState(false);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressHover = useRef(false);
  const expanded = pinned || hoverExpanded;

  const clearTimers = () => {
    if (openTimer.current !== null) clearTimeout(openTimer.current);
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  useEffect(() => () => {
    if (openTimer.current !== null) clearTimeout(openTimer.current);
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
  }, []);

  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !window.matchMedia("(any-hover: hover)").matches) return;
    clearTimers();
    if (pinned || suppressHover.current || hoverExpanded) return;
    openTimer.current = setTimeout(() => setHoverExpanded(true), 300);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    clearTimers();
    suppressHover.current = false;
    if (!pinned) closeTimer.current = setTimeout(() => setHoverExpanded(false), 200);
  };

  const togglePinned = () => {
    clearTimers();
    suppressHover.current = pinned;
    setHoverExpanded(false);
    onPinnedChange(!pinned);
  };

  return (
    <aside className="app-shell-sidebar" data-expanded={expanded} data-hover-expanded={!pinned && hoverExpanded} onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave} onKeyDown={event => { if (event.key === "Escape" && !pinned) { clearTimers(); suppressHover.current = true; setHoverExpanded(false); } }} data-design-id="app-sidebar" data-design-name="Application sidebar" data-design-tokens="--primary --text-inverse">
      <div className="app-shell-brand" data-design-id="app-brand" data-design-name="Application brand">
        <img className="app-shell-logo-full" src={logo} alt="ResKit" data-design-id="app-logo" />
        <img className="app-shell-logo-mark" src={logoMark} alt="" aria-hidden="true" data-design-id="app-logo-mark" />
      </div>
      <nav className="app-shell-nav" aria-label="Application navigation">
        {groups.map(group => (
          <section key={group.id} className="app-shell-group" aria-label={group.title} data-design-id={`app-group-${group.id}`}>
            <h2 className="app-shell-group-title" data-design-id={`app-group-title-${group.id}`} data-design-tokens="--text-inverse-secondary"><span>{group.title}</span></h2>
            <ul>
              {group.items.map(({ id, label, Icon }) => {
                const props = {className:`app-shell-nav-item${activeItem === id ? " is-active" : ""}`, "aria-current":activeItem === id ? "page" as const : undefined,title:!expanded ? `${label} · ${group.title}` : undefined,"data-design-id":`app-nav-${id}`,"data-design-name":label,"data-design-tokens":"--text-inverse --text-inverse-secondary --primary-200 --success-200"};
                const content=<><span className="app-shell-nav-icon"><Icon size={18} strokeWidth={1.8} aria-hidden="true" /></span><span className="app-shell-nav-label">{label}</span></>;
                return <li key={id}>{(id==="resume-studio"||id==="job-applications"||id==="career-inbox"||id==="ask-reskit"||id==="interview-hub")?<Link {...props} to={id==="interview-hub"?"/designs/practice-hub/home-interview-soon":`/designs/${id}/overview`}>{content}</Link>:<span {...props}>{content}</span>}</li>;
              })}
            </ul>
          </section>
        ))}
      </nav>
      <div className="app-shell-sidebar-footer">
        <button type="button" className="app-shell-menu" aria-label={pinned ? "Collapse sidebar" : "Pin sidebar open"} aria-pressed={pinned} title={pinned ? "Collapse sidebar" : "Pin sidebar open"} onClick={togglePinned} data-design-id="app-sidebar-toggle">
          <span className="app-shell-nav-icon">{pinned ? <PanelLeftClose size={18} strokeWidth={1.8} aria-hidden="true" /> : <PanelLeftOpen size={18} strokeWidth={1.8} aria-hidden="true" />}</span>
          <span className="app-shell-nav-label">{pinned ? "Collapse sidebar" : "Expand sidebar"}</span>
        </button>
      </div>
    </aside>
  );
}
