import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";

import { useTestSite } from "../shared/store";
import "./ats.css";
import "./fields.css";

interface FrameProps {
  /** Sets the site's colors and shape. */
  theme: string;
  title: string;
  brand: string;
  homePath: string;
  links?: [label: string, path: string][];
  children: ReactNode;
}

export function Frame({ theme, title, brand, homePath, links = [], children }: FrameProps) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div className={`at-page ${theme}`}>
      <header className="at-header">
        <Link to={homePath} className="at-brand">
          {brand}
        </Link>
        {links.length > 0 && (
          <nav aria-label="Account">
            {links.map(([label, path]) => (
              <Link key={path} to={path}>
                {label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main className="at-content">{children}</main>
    </div>
  );
}

/** The real page asks for an email and password. This one has a single button and no fields. */
export function SignIn({ heading, hookId }: { heading: string; hookId?: string }) {
  const changeSettings = useTestSite((state) => state.changeSettings);
  return (
    <>
      <h1>{heading}</h1>
      <p>Sign in to continue. This practice site uses a made-up account.</p>
      <button
        type="button"
        className="at-button"
        id={hookId}
        onClick={() => changeSettings({ session: "signed-in" })}
      >
        Sign in as Test Candidate
      </button>
    </>
  );
}
