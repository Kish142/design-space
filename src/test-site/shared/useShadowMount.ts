import { useCallback, useState } from "react";

const mounts = new WeakMap<Element, HTMLElement>();

/** Adds a styled shadow root to an element and returns the node to render into. */
export function mountShadow(host: Element, mode: ShadowRootMode, css: string): HTMLElement {
  const existing = mounts.get(host);
  if (existing) return existing;

  const root = host.attachShadow({ mode });
  const style = host.ownerDocument.createElement("style");
  style.textContent = css;
  const mount = host.ownerDocument.createElement("div");
  root.append(style, mount);
  mounts.set(host, mount);
  return mount;
}

export function useShadowMount(mode: ShadowRootMode, css: string) {
  const [mount, setMount] = useState<HTMLElement | null>(null);
  const hostRef = useCallback(
    (host: HTMLElement | null) => setMount(host ? mountShadow(host, mode, css) : null),
    [mode, css],
  );
  return { mount, hostRef };
}
