import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import type { TestSettings } from "../shared/store";
import { mountShadow, useShadowMount } from "../shared/useShadowMount";
import css from "./linkedin.css?inline";

interface SurfaceProps {
  structure: TestSettings["structure"];
  onEscape: () => void;
  children: ReactNode;
}

/** Renders the application form in the page, a shadow root, or a same-origin iframe. */
export function FormSurface({ structure, onEscape, children }: SurfaceProps) {
  const content = (
    <>
      <EscapeKey onEscape={onEscape} />
      {children}
    </>
  );
  if (structure === "shadow") return <ShadowSurface>{content}</ShadowSurface>;
  if (structure === "iframe") return <IframeSurface>{content}</IframeSurface>;
  return createPortal(content, document.body);
}

/** Listens on the document that holds the form, because a disabled button drops the focus to its body. */
function EscapeKey({ onEscape }: { onEscape: () => void }) {
  const markerRef = useRef<HTMLSpanElement>(null);
  const handleEscape = useEffectEvent(onEscape);

  useEffect(() => {
    const owner = markerRef.current?.ownerDocument;
    if (!owner) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleEscape();
    };
    owner.addEventListener("keydown", onKeyDown);
    return () => owner.removeEventListener("keydown", onKeyDown);
  }, []);

  return <span hidden ref={markerRef} />;
}

function ShadowSurface({ children }: { children: ReactNode }) {
  const { mount, hostRef } = useShadowMount("open", css);
  return createPortal(
    <div id="interop-outlet" ref={hostRef}>
      {mount && createPortal(children, mount)}
    </div>,
    document.body,
  );
}

function IframeSurface({ children }: { children: ReactNode }) {
  const [mount, setMount] = useState<HTMLElement | null>(null);
  return createPortal(
    <>
      <iframe
        className="ln-form-frame"
        title="Application form"
        src="/test-site/apply-frame.html"
        onLoad={(event) => {
          const frame = event.currentTarget.contentDocument;
          if (!frame) return;
          const host = frame.createElement("div");
          frame.body.append(host);
          setMount(mountShadow(host, "open", css));
        }}
      />
      {mount && createPortal(children, mount)}
    </>,
    document.body,
  );
}
