import { useState } from "react";
import { createPortal } from "react-dom";
import { useHref, useLocation, useNavigate } from "react-router";

import { findCaseSite, TEST_CASES } from "../hub/cases";
import { useTestSite, type TestSettings } from "./store";
import css from "./test-bar.css?inline";
import { useShadowMount } from "./useShadowMount";

type Options = { [Key in keyof TestSettings]: [TestSettings[Key], string][] };

const LABELS: Record<keyof TestSettings, string> = {
  outcome: "After Submit",
  upload: "File upload",
  savedResumes: "Saved resumes",
  structure: "Form is inside",
  markup: "Class names",
  steps: "Form steps",
  account: "Account",
  profiles: "Profiles",
  securityCode: "Security code",
  parsing: "Resume reading",
  session: "Sign-in",
};

const OPTIONS: Options = {
  outcome: [
    ["success", "Confirmation shown"],
    ["toast", "Short pop-up only"],
    ["no-message", "No message"],
    ["error", "Error, not sent"],
    ["slow", "Confirmation after 6 seconds"],
    ["hang", "Never answers"],
  ],
  upload: [
    ["normal", "Works"],
    ["slow", "Takes 6 seconds"],
    ["fails", "Fails with an error"],
    ["ignored", "Ignored, nothing shown"],
  ],
  savedResumes: [
    ["several", "Four, newest selected"],
    ["one", "One, selected"],
    ["none", "None"],
  ],
  structure: [
    ["page", "The page"],
    ["shadow", "Shadow DOM"],
    ["iframe", "Iframe with shadow DOM"],
  ],
  markup: [
    ["classic", "Readable"],
    ["hashed", "Removed"],
  ],
  steps: [
    ["instant", "Appear at once"],
    ["late", "Appear after 2 seconds"],
  ],
  account: [
    ["normal", "Signed in"],
    ["limit", "Limit reached"],
    ["limit-silent", "Limit reached, no message"],
    ["signed-out", "Signed out"],
  ],
  profiles: [
    ["one", "One"],
    ["several", "Two, choose when applying"],
    ["no-resume", "One, without a resume"],
  ],
  securityCode: [
    ["off", "Not asked"],
    ["on", "Asked after Submit"],
  ],
  parsing: [
    ["correct", "Fills in correct details"],
    ["wrong", "Fills in wrong details"],
    ["unreadable", "Can’t read the file"],
  ],
  session: [
    ["signed-in", "Signed in"],
    ["signed-out", "Signed out"],
    ["expires", "Ends when submitting"],
  ],
};

const ALL_SETTINGS = Object.keys(LABELS) as (keyof TestSettings)[];

/** The settings that change something on each site. Other pages show all of them. */
const SITE_SETTINGS: Record<string, (keyof TestSettings)[]> = {
  linkedin: ["outcome", "upload", "savedResumes", "structure", "markup", "steps"],
  naukri: ["outcome", "upload", "account", "profiles", "markup"],
  greenhouse: ["outcome", "upload", "steps", "securityCode", "markup"],
  lever: ["outcome", "upload", "parsing", "markup"],
  workday: ["outcome", "upload", "steps", "session", "parsing", "markup"],
  ashby: ["outcome", "upload", "steps", "parsing", "markup"],
  indeed: ["outcome", "upload", "savedResumes", "session", "markup"],
  foundit: ["outcome", "upload", "profiles", "session", "markup"],
  instahyre: ["outcome", "upload", "profiles", "session", "markup"],
  wellfound: ["outcome", "upload", "steps", "account", "profiles", "session", "markup"],
  smartrecruiters: ["outcome", "upload", "steps", "parsing", "markup"],
  successfactors: ["outcome", "upload", "profiles", "session", "markup"],
  icims: ["outcome", "upload", "profiles", "session", "parsing", "markup"],
  taleo: ["outcome", "upload", "steps", "profiles", "session", "parsing", "markup"],
  careers: ["outcome", "upload"],
};

/** Choices that a site has no use for, as "setting:choice". */
const UNUSED_CHOICES: Record<string, string[]> = {
  foundit: ["profiles:several"],
  instahyre: ["profiles:several"],
  successfactors: ["profiles:several"],
  icims: ["profiles:several"],
  taleo: ["profiles:several"],
  wellfound: ["profiles:several", "account:limit-silent", "account:signed-out"],
};

/**
 * Lives in a closed shadow root, so an extension reading the page never picks up
 * its text (for example "Confirmation shown") as part of the job site.
 */
export function TestBar() {
  const { mount, hostRef } = useShadowMount("closed", css);
  return <div ref={hostRef}>{mount && createPortal(<TestBarPanel />, mount)}</div>;
}

function TestBarPanel() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const site = useLocation().pathname.split("/")[1];
  const { settings, activeCaseId, submissions, changeSettings, resetAll } = useTestSite();
  // A company's own page belongs to the site whose case led there.
  const homeSite = findCaseSite(site) ?? findCaseSite(activeCaseId);
  const homeHref = useHref(homeSite ? `/?site=${homeSite.id}` : "/");
  const activeCase = TEST_CASES.find((testCase) => testCase.id === activeCaseId);

  return (
    <aside className="bar" aria-label="Test controls">
      {open && (
        <div className="panel">
          {activeCase && (
            <section className="case">
              <strong>{activeCase.title}</strong>
              <p>{activeCase.steps}</p>
              <p>
                Expected in ResKit: <b>{activeCase.expected}</b>
              </p>
            </section>
          )}
          {(SITE_SETTINGS[site] ?? ALL_SETTINGS).map((key) => (
            <label key={key}>
              <span>{LABELS[key]}</span>
              <select
                value={settings[key]}
                onChange={(event) => changeSettings({ [key]: event.target.value })}
              >
                {OPTIONS[key]
                  .filter(([value]) => !UNUSED_CHOICES[site]?.includes(`${key}:${value}`))
                  .map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
              </select>
            </label>
          ))}
          <button type="button" className="reset" onClick={resetAll}>
            Reset everything
          </button>
        </div>
      )}
      <div className="strip">
        <a className="home" href={homeHref}>
          <span aria-hidden>←</span> Test site home
        </a>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Hide controls" : "Test controls"}
        </button>
        <button type="button" onClick={() => navigate("/received")}>
          Received ({submissions.length})
        </button>
        <span className="note">Nothing leaves this browser.</span>
      </div>
    </aside>
  );
}
