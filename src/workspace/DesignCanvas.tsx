import { useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { Minus, Monitor, Plus, Scaling } from "lucide-react";
import type { DesignPage } from "../designs/types";
import { desktopFrame } from "../designs/types";
import { useInspector } from "../inspector/store";
import { inspectElement } from "../inspector/inspect-element";

export function DesignCanvas({ page, fullScreen, children }: {
  page: DesignPage;
  fullScreen: boolean;
  children?: ReactNode;
}) {
  const { inspecting, zoom, setZoom, selected, select } = useInspector();
  const width = page.width ?? desktopFrame.width;
  const height = page.height ?? desktopFrame.height;
  const Page = page.component;
  const canvas = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(0.6);
  const scale = zoom ?? fitScale;
  const canInspect = inspecting && !fullScreen;

  useLayoutEffect(() => {
    const node = canvas.current;
    if (!node || fullScreen || zoom !== null) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width: availableWidth, height: availableHeight } = entry.contentRect;
      if (availableWidth && availableHeight) {
        setFitScale(Math.min(1, availableWidth / width, availableHeight / height));
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [width, height, fullScreen, zoom]);

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (!canInspect) return;
    event.preventDefault();
    event.stopPropagation();
    const target = event.target instanceof Element
      ? event.target.closest("[data-design-id]") : null;
    select(target ? inspectElement(target) : null);
  }

  return (
    <main className="ds-canvas">
      <div className="ds-canvas-tools">
        {children}
        <span className="ds-frame-size"><Monitor size={15} aria-hidden="true" />{width} × {height}</span>
        <div className="ds-zoom" role="group" aria-label="Canvas zoom">
          <button type="button" aria-label="Zoom out" title="Zoom out" disabled={scale <= 0.2}
            onClick={() => setZoom(scale - 0.1)}><Minus size={15} /></button>
          <button type="button" aria-label="Reset zoom to 100%" title="Reset zoom to 100%"
            onClick={() => setZoom(1)}>{Math.round(scale * 100)}%</button>
          <button type="button" aria-label="Zoom in" title="Zoom in" disabled={scale >= 1.5}
            onClick={() => setZoom(scale + 0.1)}><Plus size={15} /></button>
          <button type="button" aria-pressed={zoom === null} aria-label="Fit to canvas"
            title="Fit to canvas" onClick={() => setZoom(null)}><Scaling size={15} />Fit</button>
        </div>
      </div>
      <div className="ds-stage" ref={canvas}>
        <div className="ds-frame-slot" style={fullScreen ? undefined : { width: width * scale, height: height * scale }}>
          <div className={`ds-frame ${canInspect ? "ds-inspecting" : ""}`}
            style={fullScreen ? undefined : { width, height, transform: `scale(${scale})` }}
            onClickCapture={handleClick}>
            {Page ? <Page /> : (
              <section className="ds-placeholder" data-design-id="placeholder"
                data-design-name={page.title + " placeholder"}
                data-design-tokens="--surface-card --text-primary --border-default">
                <h1 data-design-id="placeholder-title" data-design-name="Page title"
                  data-design-tokens="--text-primary">{page.title}</h1>
                <p>Design pending. This is a workspace placeholder, not an approved product screen.</p>
              </section>
            )}
            {canInspect && selected && <SelectionOutline id={selected.id} />}
          </div>
        </div>
      </div>
    </main>
  );
}

function SelectionOutline({ id }: { id: string }) {
  return <style>{`.ds-inspecting [data-design-id="${CSS.escape(id)}"] { outline: 2px solid var(--info); outline-offset: -2px; }`}</style>;
}
