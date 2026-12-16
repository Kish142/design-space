import {
  AlignLeft,
  BriefcaseBusiness,
  CircleHelp,
  FileText,
  Layers,
  LayoutDashboard,
  MessagesSquare,
  Route,
  Settings,
  UserRound,
} from "lucide-react";
import logo from "../../../assets/logos/reskit.svg";
import { AiIcon } from "../../../design-system/icons/AiIcon";

const groups = [
  { id: "overview", title: "Overview", items: [
    { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  ] },
  { id: "workspace", title: "Workspace", items: [
    { id: "my-profile", label: "My Profile", Icon: UserRound },
    { id: "resume-studio", label: "Resume Studio", Icon: FileText },
    { id: "job-applications", label: "Job Applications", Icon: BriefcaseBusiness },
  ] },
  { id: "career-development", title: "Career Development", items: [
    { id: "ask-reskit", label: "Ask ResKit", Icon: AiIcon },
    { id: "interview-hub", label: "Interview Hub", Icon: MessagesSquare },
    { id: "career-opportunities", label: "Career Opportunities", Icon: Route },
  ] },
  { id: "setup-support", title: "Setup & Support", items: [
    { id: "integrations", label: "Integrations", Icon: Layers },
    { id: "settings", label: "Settings", Icon: Settings },
    { id: "help", label: "Help & Info", Icon: CircleHelp },
  ] },
];

export function ApplicationSidebar({ activeItem }: { activeItem: string }) {
  return (
    <aside className="app-shell-sidebar" data-design-id="app-sidebar" data-design-name="Application sidebar" data-design-tokens="--primary --primary-100 --text-inverse">
      <div className="app-shell-brand" data-design-id="app-brand" data-design-name="Brand and sidebar control">
        <img src={logo} alt="ResKit" data-design-id="app-logo" />
        <span className="app-shell-menu" aria-hidden="true"><AlignLeft size={24} strokeWidth={1.8} /></span>
      </div>
      <nav className="app-shell-nav" aria-label="Application navigation">
        {groups.map(group => (
          <section key={group.id} className="app-shell-group" aria-label={group.title} data-design-id={`app-group-${group.id}`}>
            <h2 className="app-shell-group-title" data-design-id={`app-group-title-${group.id}`} data-design-tokens="--text-inverse-secondary">{group.title}</h2>
            <ul>
              {group.items.map(({ id, label, Icon }) => (
                <li key={id}>
                  <span className={`app-shell-nav-item${activeItem === id ? " is-active" : ""}`} aria-current={activeItem === id ? "page" : undefined} data-design-id={`app-nav-${id}`} data-design-name={label} data-design-tokens="--text-inverse --text-inverse-secondary --primary-200 --success-200">
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </aside>
  );
}
