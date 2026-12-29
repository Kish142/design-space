import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  Check,
  CircleCheck,
  Clock3,
  LoaderCircle,
  Mail,
  Minus,
  ShieldCheck,
  X,
} from "lucide-react";
import mark from "../../../assets/logos/reskit-r.svg";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { accounts } from "../email-data";
import "./gmail-connect.css";

const gmail = accounts.find((a) => a.provider === "gmail")!;
const messages = [
  ["NL", "Northstar Labs", "Interview invitation", "blue"],
  ["VR", "Vertex Retail", "Application shortlisted", "mint"],
  ["MS", "Meridian Studio", "New job opportunity", "violet"],
] as const;
const results = [
  [Bell, "Interview request", "Review interview details", "violet"],
  [CircleCheck, "Status change", "Confirm shortlisted status", "mint"],
  [BriefcaseBusiness, "New opportunity", "Review before adding", "gold"],
] as const;

function Gmail() {
  return (
    <svg aria-hidden="true" width="24" height="19" viewBox="0 0 32 24">
      <path fill="#4285f4" d="M0 6v16q0 2 2 2h5V10Z" />
      <path fill="#34a853" d="M32 6v16q0 2-2 2h-5V10Z" />
      <path fill="#ea4335" d="M7 2l9 7 9-7v8l-9 7-9-7Z" />
      <path fill="#c5221f" d="M0 6V3Q1-2 6 1.25L7 2v8Z" />
      <path fill="#fbbc04" d="M32 6V3Q31-2 26 1.25L25 2v8Z" />
    </svg>
  );
}
function Logos() {
  return (
    <div className="gc-logos" aria-label="Gmail to ResKit">
      <span>
        <Gmail />
      </span>
      <div className="gc-dots">
        <i />
        <i />
        <i />
        <i />
      </div>
      <span>
        <img alt="ResKit" src={mark} />
        <b>
          <AiIcon size={16} />
        </b>
      </span>
    </div>
  );
}
function Flow() {
  return (
    <div
      className="gc-flow"
      data-design-id="gmail-flow"
      data-design-name="Gmail integration diagram"
    >
      <div>
        {messages.map(([initials, name, subject, tone]) => (
          <div className="gc-item" key={name}>
            <span data-tone={tone}>{initials}</span>
            <div>
              <strong>{name}</strong>
              {subject}
            </div>
          </div>
        ))}
      </div>
      <div className="gc-engine">
        <svg
          aria-hidden="true"
          viewBox="0 0 400 224"
          preserveAspectRatio="none"
        >
          <path d="M0 32H34Q54 32 54 52V92Q54 112 74 112H125 M0 112H125 M0 192H34Q54 192 54 172V132Q54 112 74 112H125 M275 112H326Q346 112 346 92V52Q346 32 366 32H400 M275 112H400 M275 112H326Q346 112 346 132V172Q346 192 366 192H400" />
        </svg>
        <Logos />
        <strong>Match &amp; summarise</strong>
      </div>
      <div>
        {results.map(([Icon, title, description, tone]) => (
          <div className="gc-item" key={title}>
            <span data-tone={tone}>
              <Icon size={18} />
            </span>
            <div>
              <strong>{title}</strong>
              {description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
const allowed = [
  "Read messages to identify job-related emails",
  "Match recruiter emails to applications",
  "Generate summaries and notifications",
  "Suggest updates for your approval",
];
const excluded = [
  "Send or reply to emails",
  "Edit or delete Gmail messages",
  "Change your application status without approval",
  "Add opportunities without confirmation",
];
function Landing({ start }: { start: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const privacy = (
    <p className="gc-note">
      <ShieldCheck size={16} />
      Disconnect or delete synced data at any time.
    </p>
  );
  return (
    <>
      <h2>
        Your inbox, <span>connected to your career.</span>
      </h2>
      <p>
        ResKit finds job-related emails, matches them to your applications and
        brings important updates to your attention.
      </p>
      <Flow />
      <div className="gc-actions">
        <button onClick={start}>
          <Gmail />
          Connect Gmail
        </button>
        <button className="gc-link" onClick={() => dialog.current?.showModal()}>
          Review permissions <ArrowRight size={16} />
        </button>
      </div>
      {privacy}
      <footer>
        Application changes and new opportunities always require your
        confirmation.
      </footer>
      <dialog ref={dialog} aria-labelledby="gc-permissions">
        <header>
          <h3 id="gc-permissions">Review Gmail permissions</h3>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </header>
        <section>
          ResKit requests read-only access to your Gmail mailbox. Here’s how
          that access will be used.
          <div className="gc-lists">
            {[allowed, excluded].map((items, i) => (
              <div key={i}>
                <strong>
                  {i ? "What ResKit won’t do" : "What ResKit can do"}
                </strong>
                <ul>
                  {items.map((item) => (
                    <li key={item}>
                      {i ? <Minus size={16} /> : <Check size={16} />}
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <details>
            <summary>Why does ResKit need mailbox access?</summary>Gmail’s
            read-only permission covers your whole mailbox. ResKit checks which
            messages relate to your job search and syncs only those emails to
            your career inbox.
          </details>
          {privacy}
        </section>
        <footer>
          <button className="gc-link" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button
            onClick={() => {
              dialog.current?.close();
              start();
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.5 12.3q0-1-.2-2.3H12v4.5h6.5q-.5 2.3-2.5 3.5l3.8 3q3.7-3.4 3.7-8.7"
              />
              <path
                fill="#34A853"
                d="M12 24q4.6 0 7.8-3L16 18a7.2 7.2 0 0 1-10.8-3.7l-4 3A12 12 0 0 0 12 24"
              />
              <path
                fill="#FBBC05"
                d="M5.2 14.3a7 7 0 0 1 0-4.6l-4-3a12 12 0 0 0 0 10.6Z"
              />
              <path
                fill="#EA4335"
                d="M5.2 9.7A7.2 7.2 0 0 1 17 6.6l3.5-3.4A12 12 0 0 0 1.2 6.7Z"
              />
            </svg>
            Continue with Google
          </button>
        </footer>
      </dialog>
    </>
  );
}

const count = gmail.jobEmails;
const stages = {
  finding: [
    "Finding career emails",
    "Looking for messages about applications, interviews and opportunities.",
    1,
    [12, null, null],
  ],
  matching: [
    "Organising your career inbox",
    "Matching job-related emails to your applications.",
    2,
    [count, 14, null],
  ],
  preparing: [
    "Preparing summaries",
    "Highlighting important messages and suggested changes for your review.",
    3,
    [count, 21, 6],
  ],
  ready: [
    "Your career inbox is ready",
    "Review your messages and confirm any suggested changes.",
    4,
    [count, 21, 8],
  ],
  paused: [
    "Sync interrupted",
    "We saved your progress. Retry to finish matching your applications.",
    2,
    [count, 14, null],
  ],
  empty: [
    "No job-related emails found",
    "Gmail is connected. New job-related messages will appear here when they arrive.",
    1,
    [0, 0, 0],
  ],
} as const;
type Stage = keyof typeof stages;
const next: Partial<Record<Stage, Stage>> = {
  finding: "matching",
  matching: "preparing",
  preparing: "ready",
};
const metrics = [
  [Mail, "Career emails", "blue"],
  [BriefcaseBusiness, "Applications matched", "mint"],
  [Bell, "Updates to review", "violet"],
] as const;

function Sync({ initial }: { initial: Stage }) {
  const [stage, setStage] = useState(initial);
  const [compact, setCompact] = useState(false);
  const [title, detail, step, values] = stages[stage];
  useEffect(() => {
    const target = next[stage];
    if (!target) return;
    const timer = window.setTimeout(() => setStage(target), 4000);
    return () => window.clearTimeout(timer);
  }, [stage]);
  return (
    <>
      <Logos />
      <div role="status">
        <h2>{title}</h2>
        <p>{detail}</p>
      </div>
      <div className="gc-address">
        <Gmail />
        {gmail.address}
        <strong>
          <Check size={14} />
          Connected
        </strong>
      </div>
      {!compact && (
        <>
          <ol className="gc-steps">
            {[
              "Gmail connected",
              "Find emails",
              "Match applications",
              "Prepare summaries",
            ].map((label, i) => (
              <li
                key={label}
                data-done={i < step}
                aria-current={i === step ? "step" : undefined}
              >
                <span>
                  {i < step ? (
                    <Check size={17} />
                  ) : i === step && next[stage] ? (
                    <LoaderCircle className="gc-spin" size={18} />
                  ) : stage === "empty" ? (
                    <Minus size={16} />
                  ) : (
                    i + 1
                  )}
                </span>
                {label}
              </li>
            ))}
          </ol>
          <div className="gc-metrics">
            {metrics.map(([Icon, label, tone], i) => (
              <div key={label}>
                <span data-tone={tone}>
                  <Icon size={19} />
                </span>
                <div>
                  <strong>{values[i] ?? "—"}</strong>
                  {label}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <footer>
        {stage === "paused" ? (
          <button onClick={() => setStage("matching")}>Retry sync</button>
        ) : stage === "ready" ? (
          <Link to="/designs/email-sync/application-emails">
            Open career inbox <ArrowRight size={16} />
          </Link>
        ) : stage === "empty" ? (
          <Link to="/designs/email-sync/connected">Manage connection</Link>
        ) : (
          <>
            <p className="gc-note">
              <Clock3 size={16} />
              {compact
                ? "Syncing in the background."
                : "You can use ResKit while we finish. We’ll notify you when it’s ready."}
            </p>
            <button onClick={() => setCompact(!compact)}>
              {compact ? "Show progress" : "Continue in background"}
            </button>
          </>
        )}
      </footer>
    </>
  );
}

export function GmailConnect({ initial }: { initial?: Stage }) {
  const [sync, setSync] = useState(initial);
  return (
    <ApplicationLayout activeItem="integrations">
      <div className="gc">
        <header>
          <div>
            <h1>Career inbox</h1>
            <p>
              Manage your job-related emails and application updates in one
              place.
            </p>
          </div>
          <small>
            Sample data{" "}
            {sync && (
              <button className="gc-link" onClick={() => setSync(undefined)}>
                Restart demo
              </button>
            )}
          </small>
        </header>
        <section
          className="gc-panel"
          data-design-id="gmail-connect"
          data-design-name="Career inbox"
          data-design-tokens="--surface-card --primary --secondary-gradient-start"
        >
          {sync ? (
            <Sync initial={sync} />
          ) : (
            <Landing start={() => setSync("finding")} />
          )}
        </section>
      </div>
    </ApplicationLayout>
  );
}
