import type { ReactNode } from "react";

import { Frame } from "../ats/Frame";
import { useTestSite } from "../shared/store";
import { APPLIED_PATH, LIST_PATH } from "./jobs";
import "./successfactors.css";

export function SiteFrame({ title, children }: { title: string; children: ReactNode }) {
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");
  return (
    <Frame
      theme="sf-theme"
      title={title}
      brand="Brightpath Labs Careers"
      homePath={LIST_PATH}
      links={[
        ["Search jobs", LIST_PATH],
        [signedIn ? "Jobs Applied" : "Sign In", APPLIED_PATH],
      ]}
    >
      {children}
    </Frame>
  );
}
