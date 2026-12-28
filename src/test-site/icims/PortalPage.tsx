import { useEffect, useRef, type ReactNode } from "react";
import { useLocation } from "react-router";

import { Frame } from "../ats/Frame";
import { useMarkup } from "../shared/useMarkup";
import "./icims.css";
import { DASHBOARD_PATH, inFrame, LIST_PATH } from "./jobs";

/**
 * The company's page around the portal. The job and every step of the form are in an iframe,
 * whose page changes while this page's address stays the same.
 */
export function PortalPage({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { cx } = useMarkup();
  const isFrame = window.parent !== window;

  if (isFrame) {
    return (
      <div className="at-page ic-theme ic-portal">
        <main className={cx("at-content", "iCIMS_MainWrapper")}>{children}</main>
      </div>
    );
  }
  return (
    <Frame
      theme="ic-theme"
      title="Careers at Brightpath Labs"
      brand="Brightpath Labs"
      homePath={LIST_PATH}
      links={[
        ["Search jobs", LIST_PATH],
        ["Dashboard", DASHBOARD_PATH],
      ]}
    >
      <PortalFrame key={pathname} path={pathname} />
    </Frame>
  );
}

/** Grows with the page inside it, which is on the same origin. */
function PortalFrame({ path }: { path: string }) {
  const { data } = useMarkup();
  const observer = useRef<ResizeObserver>(null);
  useEffect(() => () => observer.current?.disconnect(), []);

  return (
    <iframe
      className="ic-frame"
      title="Career portal"
      src={`/test-site${inFrame(path)}`}
      {...data({ id: "icims_content_iframe", name: "icims_content_iframe" })}
      onLoad={({ currentTarget: frame }) => {
        const page = frame.contentDocument?.getElementById("root");
        observer.current?.disconnect();
        if (!page) return;
        observer.current = new ResizeObserver(() => {
          frame.style.height = `${page.scrollHeight}px`;
        });
        observer.current.observe(page);
      }}
    />
  );
}
