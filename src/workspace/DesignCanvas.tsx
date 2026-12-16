import type { MouseEvent } from "react";
import type { DesignPage } from "../designs/types";
import { desktopFrame } from "../designs/types";
import { useInspector } from "../inspector/store";
import { inspectElement } from "../inspector/inspect-element";

export function DesignCanvas({ page, fullWidth = false }: { page: DesignPage; fullWidth?: boolean }) {
  const { inspecting, zoom, selected, select } = useInspector();
  const width = page.width ?? desktopFrame.width;
  const height = page.height ?? desktopFrame.height;
  const Page = page.component;
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (!inspecting) return;
    event.preventDefault();
    event.stopPropagation();
    const target = event.target instanceof Element
      ? event.target.closest("[data-design-id]") : null;
    select(target ? inspectElement(target) : null);
  }
  return (
    <main className="ds-canvas" data-full-width={fullWidth}>
      {!fullWidth && <p className="ds-frame-label">{page.title} · {width} × {height}</p>}
      <div className="ds-frame-slot" style={fullWidth ? undefined : { width: width * zoom, height: height * zoom }}>
        <div className={`ds-frame ${inspecting ? "ds-inspecting" : ""}`}
          style={fullWidth ? undefined : { width, height, transform: `scale(${zoom})` }}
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
          {inspecting && selected && <SelectionOutline id={selected.id} />}
        </div>
      </div>
    </main>
  );
}

function SelectionOutline({ id }: { id: string }) {
  // An attribute selector targets only the selected element within this frame.
  return <style>{`.ds-inspecting [data-design-id="${CSS.escape(id)}"] { outline: 2px solid var(--info); outline-offset: -2px; }`}</style>;
}
