import { useState } from "react";
import { FileText, PenLine, RefreshCw, X, BriefcaseBusiness, History } from "lucide-react";
import { RecentApplicationsView } from "./RecentApplicationsView";
import { AutofillTab } from "./AutofillTab";
import { ResumeTab } from "./ResumeTab";
import { ExtensionPanelPage } from "./ExtensionPanelPage";
import "../extension-panel.css";
import "../extension-tabs.css";

const tabs = [
  { id: "overview", label: "Job", icon: BriefcaseBusiness },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "autofill", label: "Autofill", icon: PenLine },
] as const;
type TabId = (typeof tabs)[number]["id"];

export function ExtensionTabsPage() {
  const [tab, setTab] = useState<TabId>("overview");
  const [scene, setScene] = useState<"none" | "auto" | "confirm">("none");
  const [recent, setRecent] = useState(false);
  const [intent, setIntent] = useState<"resume" | "cover" | null>(null);
  const active = tabs.find(t => t.id === tab)!;
  return <div className="ex-shell ex-tabs-shell" data-design-id="extension-tabs">
    <header className="ex-header">
      <div className="ex-brand"><span className="ex-brand-mark">R</span><div><strong>ResKit</strong><small>{recent ? "Applied jobs" : active.label}</small></div></div>
      <div className="ex-header-actions"><button title="Applied this session" aria-label="Applied this session" aria-pressed={recent} onClick={() => setRecent(v => !v)}><History size={17} /><i className="ex-dot" /></button><button title="Refresh career profile" aria-label="Refresh career profile"><RefreshCw size={17} /></button><button title="Close panel" aria-label="Close panel"><X size={19} /></button></div>
    </header>
    {tab === "overview" && !recent && <div className="ex-scenes ex-scenes-bar" role="group" aria-label="Design preview state"><small>Preview state</small>{([["none", "Not applied"], ["auto", "Auto-detected"], ["confirm", "Ask to confirm"]] as const).map(([id, l]) => <button key={id} aria-pressed={scene === id} onClick={() => setScene(id)}>{l}</button>)}</div>}
    <div className="ex-tab-body" role="tabpanel" id="ex-tabpanel" aria-labelledby={"ex-tab-" + tab}>
      {recent ? <RecentApplicationsView onBack={() => setRecent(false)} onOpen={() => { setRecent(false); setTab("overview"); }} /> : tab === "overview" ? <ExtensionPanelPage key={scene} embedded trackScene={scene} onOpenResume={i => { setIntent(i); setTab("resume"); }} /> : tab === "resume" ? <ResumeTab key={intent ?? "none"} intent={intent} /> : tab === "autofill" ? <AutofillTab /> : <div className="ex-soon"><active.icon size={26} /><strong>{active.label}</strong><p>Design in progress. Pending review.</p></div>}
    </div>
    <nav className="ex-tabbar" role="tablist" aria-label="ResKit sections">
      {tabs.map(t => <button key={t.id} id={"ex-tab-" + t.id} role="tab" aria-selected={tab === t.id} aria-controls="ex-tabpanel" className={"ex-tabbtn" + (tab === t.id ? " on" : "")} onClick={() => { setIntent(null); setTab(t.id); }}><t.icon size={18} /><span>{t.label}</span></button>)}
    </nav>
  </div>;
}
