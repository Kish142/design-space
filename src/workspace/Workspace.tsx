import { Link, Navigate, useParams } from "react-router";
import { Layers, MousePointer2, Scan, Minus, Plus } from "lucide-react";
import { modules, designPath } from "../designs/registry";
import { useInspector } from "../inspector/store";
import { InspectorPanel } from "../inspector/InspectorPanel";
import { DesignCanvas } from "./DesignCanvas";
import { DesignNavigator } from "./DesignNavigator";
import "./workspace.css";

export function Workspace() {
  const { moduleId, pageId } = useParams();
  const module = modules.find((item) => item.id === moduleId);
  const page = module?.pages.find((item) => item.id === pageId);
  if (!module || !page) return <Navigate to="/designs/onboarding/welcome" replace />;
  return <WorkspacePage key={designPath(module.id, page.id)} moduleId={module.id} pageId={page.id} />;
}

function WorkspacePage({ moduleId, pageId }: { moduleId: string; pageId: string }) {
  const module = modules.find((item) => item.id === moduleId)!;
  const page = module.pages.find((item) => item.id === pageId)!;
  const { inspecting, setInspecting, zoom, setZoom, select } = useInspector();
  return (
    <div className="ds-workspace">
      <header className="ds-toolbar">
        <Link to="/" onClick={() => select(null)}><Layers size={20} /> Design Space</Link>
        <span>{module.title} / {page.title}</span>
        <div className="ds-tools">
          <button type="button" aria-pressed={!inspecting} onClick={() => setInspecting(false)}><MousePointer2 size={16} /> Preview</button>
          <button type="button" aria-pressed={inspecting} onClick={() => setInspecting(true)}><Scan size={16} /> Inspect</button>
          <button type="button" aria-label="Zoom out" onClick={() => setZoom(zoom - 0.1)}><Minus size={16} /></button>
          <button type="button" title="Reset zoom to 100%" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
          <button type="button" aria-label="Zoom in" onClick={() => setZoom(zoom + 0.1)}><Plus size={16} /></button>
        </div>
      </header>
      <div className="ds-workspace-body">
        <div onClickCapture={() => select(null)}><DesignNavigator /></div>
        <DesignCanvas page={page} />
        {inspecting && <InspectorPanel key={designPath(module.id, page.id)} pagePath={designPath(module.id, page.id)} />}
      </div>
    </div>
  );
}
