import { useHref, useLocation } from "react-router";

import "./hub.css";

/** Says so instead of leading back to the cases, which would look as if a link did nothing. */
export function UnknownPage() {
  const { pathname } = useLocation();
  const home = useHref("/");
  return (
    <main className="hub hub-narrow">
      <h1>This page isn’t in the test site</h1>
      <p>
        <code>{pathname}</code> doesn’t match any page. If you just pulled new code, restart{" "}
        <code>yarn dev</code> and open the case again.
      </p>
      <a href={home} className="hub-button">
        Back to all cases
      </a>
    </main>
  );
}
