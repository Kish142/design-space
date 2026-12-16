import { Link, Navigate, useParams, useSearchParams } from "react-router";
import { useState, useLayoutEffect } from "react";
import { Layers, MousePointer2, Scan, Minus, Plus, Maximize2, Minimize2 } from "lucide-react";
import { modules, designPath } from "../designs/registry";
import { useInspector } from "../inspector/store";
import { InspectorPanel } from "../inspector/InspectorPanel";
import { DesignCanvas } from "./DesignCanvas";
import { TestDataMenu } from "./components/TestDataMenu";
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
  const [params, setParams] = useSearchParams();
  const [fullWidth, setFullWidth] = useState(false);
  const path = designPath(moduleId, pageId);
  const variants = page.variants ?? [];
  const storageKey = "reskit:default-variant:" + path;
  const [saved, setSaved] = useState(() => {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  });
  const defaultVariant = variants.find(v => v.id === saved) ?? variants.find(v => v.id === page.defaultVariant) ?? variants[0];
  const variant = variants.find(v => v.id === params.get("variant")) ?? defaultVariant;
  const variantPath = variant ? path + "?variant=" + encodeURIComponent(variant.id) : path;
  useLayoutEffect(() => { select(null); }, [variantPath, select]);
  function chooseVariant(id: string) {
    select(null);
    setParams(previous => { const next = new URLSearchParams(previous); next.set("variant", id); return next; });
  }
  function toggleFullWidth() {
    if (!fullWidth) setInspecting(false);
    setFullWidth(!fullWidth);
  }
  function openInspector() {
    setFullWidth(false);
    setInspecting(true);
  }
  function saveDefault() {
    if (!variant) return;
    try { localStorage.setItem(storageKey, variant.id); } catch { /* storage unavailable */ }
    setSaved(variant.id);
  }
  return (
    <div className="ds-workspace">
      <header className="ds-toolbar">
        <Link to="/" onClick={() => select(null)}><Layers size={20} /> Design Space</Link>
        <span>{module.title} / {page.title}</span>
        <div className="ds-tools">
          <TestDataMenu pageKey={moduleId + "/" + pageId} />
          <button type="button" aria-pressed={!inspecting} onClick={() => setInspecting(false)}><MousePointer2 size={16} /> Preview</button>
          <button type="button" aria-pressed={inspecting} onClick={openInspector}><Scan size={16} /> Inspect</button>
          <button type="button" aria-pressed={fullWidth} title={fullWidth ? "Return to the fixed design frame" : "Use the entire browser width at actual size"} onClick={toggleFullWidth}>
            {fullWidth ? <Minimize2 size={16} /> : <Maximize2 size={16} />} Full width
          </button>
          <button type="button" aria-label="Zoom out" disabled={fullWidth} onClick={() => setZoom(zoom - 0.1)}><Minus size={16} /></button>
          <button type="button" title={fullWidth ? "Full width uses actual size" : "Reset zoom to 100%"} disabled={fullWidth} onClick={() => setZoom(1)}>{fullWidth ? 100 : Math.round(zoom * 100)}%</button>
          <button type="button" aria-label="Zoom in" disabled={fullWidth} onClick={() => setZoom(zoom + 0.1)}><Plus size={16} /></button>
        </div>
      </header>
      {variants.length > 1 && <div className="ds-variant-bar">
        <span className="ds-variant-label">Design variants</span>
        <div className="ds-variant-options" role="group" aria-label="Design variants">
          {variants.map(v => <button key={v.id} type="button" aria-pressed={variant?.id === v.id} onClick={() => chooseVariant(v.id)}>{v.title}{defaultVariant?.id === v.id && <small>Default</small>}</button>)}
        </div>
        <button className="ds-variant-default" type="button" disabled={variant?.id === defaultVariant?.id} onClick={saveDefault}>{variant?.id === defaultVariant?.id ? "Default design" : "Set as default"}</button>
      </div>}
      <div className="ds-workspace-body">
        <div hidden={fullWidth} onClickCapture={() => select(null)}><DesignNavigator /></div>
        <DesignCanvas key={variantPath} fullWidth={fullWidth} page={variant ? { ...page, component: variant.component, title: page.title + " · " + variant.title } : page} />
        {!fullWidth && inspecting && <InspectorPanel key={variantPath} pagePath={variantPath} />}
      </div>
    </div>
  );
}
