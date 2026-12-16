import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import {
  ChevronRight, Layers, Maximize2, Minimize2, MousePointer2,
  PanelLeftClose, PanelLeftOpen, Scan, Star,
} from "lucide-react";
import { modules, designPath } from "../designs/registry";
import type { DesignModule, DesignPage } from "../designs/types";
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
  const workspace = useRef<HTMLDivElement>(null);
  const launch = useRef<HTMLButtonElement>(null);
  const exit = useRef<HTMLButtonElement>(null);
  const [fullScreen, setFullScreen] = useState(false);
  const [navOpen, setNavOpen] = useState(() => !window.matchMedia("(max-width: 900px)").matches);
  const { inspecting, setInspecting, select } = useInspector();

  function enterPreview() {
    setFullScreen(true);
    // Embedded previews may disallow native fullscreen. The same layout fills the tab.
    const root = workspace.current;
    if (root && document.fullscreenEnabled && !document.fullscreenElement) {
      void root.requestFullscreen().catch(() => {});
    }
  }

  const exitPreview = useCallback(() => {
    if (document.fullscreenElement && document.fullscreenElement === workspace.current) {
      void document.exitFullscreen().catch(() => {});
    }
    setFullScreen(false);
  }, []);

  useEffect(() => {
    if (!fullScreen) return;
    exit.current?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat) return;
      if (document.querySelector("dialog[open]")) return;
      exitPreview();
    }

    function onFullscreenChange() {
      // Native Escape, browser controls and OS gestures can all end fullscreen.
      if (document.fullscreenElement !== workspace.current) setFullScreen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      launch.current?.focus({ preventScroll: true });
    };
  }, [fullScreen, exitPreview]);

  if (!module || !page) return <Navigate to="/designs/onboarding/welcome" replace />;
  const navLabel = navOpen ? "Hide screens" : "Show screens";
  return (
    <div className="ds-workspace" ref={workspace} data-fullscreen={fullScreen}>
      <header className="ds-toolbar">
        <div className="ds-brand">
          <Link to="/" onClick={() => select(null)}>
            <span><Layers size={20} aria-hidden="true" /></span>Design Space
          </Link>
          <button type="button" aria-controls="ds-navigation" aria-expanded={navOpen}
            aria-label={navLabel} title={navLabel} onClick={() => setNavOpen(!navOpen)}>
            {navOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
          </button>
        </div>
        <div className="ds-location">
          <span>{module.title}</span><ChevronRight size={14} aria-hidden="true" />
          <strong>{page.title}</strong>
        </div>
        <div className="ds-tools">
          <TestDataMenu pageKey={module.id + "/" + page.id} />
          <div className="ds-modes" role="group" aria-label="Canvas mode">
            <button type="button" aria-pressed={!inspecting} aria-label="Preview" title="Preview" onClick={() => setInspecting(false)}>
              <MousePointer2 size={16} /><span>Preview</span>
            </button>
            <button type="button" aria-pressed={inspecting} aria-label="Inspect" title="Inspect" onClick={() => setInspecting(true)}>
              <Scan size={16} /><span>Inspect</span>
            </button>
          </div>
          <button className="ds-launch" ref={launch} type="button" aria-label="Full screen"
            title="Full screen at actual size" onClick={enterPreview}>
            <Maximize2 size={16} /><span>Full screen</span>
          </button>
        </div>
      </header>
      <div className="ds-workspace-body">
        <div className="ds-navigation" id="ds-navigation" hidden={!navOpen}>
          <DesignNavigator onNavigate={() => {
            select(null);
            if (window.matchMedia("(max-width: 900px)").matches) setNavOpen(false);
          }} />
        </div>
        <WorkspacePage key={designPath(module.id, page.id)} module={module} page={page} fullScreen={fullScreen} />
      </div>
      {fullScreen && (
        <button ref={exit} type="button" className="ds-exit" onClick={exitPreview}
          aria-label="Exit full screen" aria-keyshortcuts="Escape" title="Exit full screen (Esc)">
          <Minimize2 size={18} aria-hidden="true" />
          <span aria-hidden="true">Exit full screen <kbd>Esc</kbd></span>
        </button>
      )}
    </div>
  );
}

function WorkspacePage({ module, page, fullScreen }: {
  module: DesignModule;
  page: DesignPage;
  fullScreen: boolean;
}) {
  const { inspecting, select } = useInspector();
  const [params, setParams] = useSearchParams();
  const path = designPath(module.id, page.id);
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
    if (id === variant?.id) return;
    setParams(previous => {
      const next = new URLSearchParams(previous);
      next.set("variant", id);
      return next;
    });
  }

  function saveDefault() {
    if (!variant) return;
    try { localStorage.setItem(storageKey, variant.id); } catch { /* Session only */ }
    setSaved(variant.id);
  }

  return (
    <>
      <DesignCanvas key={variantPath} fullScreen={fullScreen}
        page={variant ? { ...page, component: variant.component } : page}>
        {variants.length > 1 && (
          <div className="ds-variants" role="group" aria-label="Design variants">
            {variants.map(v => (
              <button key={v.id} type="button" aria-pressed={variant?.id === v.id} onClick={() => chooseVariant(v.id)}>
                {v.title}
                {defaultVariant?.id === v.id && <Star size={13} fill="currentColor" aria-label="Default design" />}
              </button>
            ))}
            {variant?.id !== defaultVariant?.id && (
              <button className="ds-set-default" type="button" onClick={saveDefault} aria-label="Set as default" title="Set as default">
                <Star size={14} /><span>Set as default</span>
              </button>
            )}
          </div>
        )}
      </DesignCanvas>
      {inspecting && <InspectorPanel key={variantPath} pagePath={variantPath} />}
    </>
  );
}
