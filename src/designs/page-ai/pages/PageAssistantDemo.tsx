import { useEffect, useState } from "react";
import "./page-ai.css";

export type Stage = "launcher" | "panel" | "thinking" | "answer" | "handoff";

// Spark with two corner ticks (the shortlisted ResKit AI icon). Animated by CSS.
export function SparkIcon({ size = 24 }: { size?: number }) {
  return (
    <svg className="pai-spark" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path className="pai-spark-main" fillRule="evenodd" fill="currentColor" d="M12 3Q13.5 10.5 21 12Q13.5 13.5 12 21Q10.5 13.5 3 12Q10.5 10.5 12 3ZM12 8.5Q12.8 11.2 15.5 12Q12.8 12.8 12 15.5Q11.2 12.8 8.5 12Q11.2 11.2 12 8.5Z" />
      <path className="pai-tick" d="M17.7 4.3l2 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path className="pai-tick pai-tick-2" d="M6.3 19.7l-2-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const suggestions = ["Why is my fit score low?", "Make this bullet stronger", "What is missing for this job?"];
const answerText = "Redesigned checkout flow, cutting load time by 38% and lifting conversion 12%.";

export function PageAssistantDemo({ stage }: { stage: Stage }) {
  const [open, setOpen] = useState(stage !== "launcher" && stage !== "handoff");
  const [phase, setPhase] = useState<"chat" | "thinking" | "answer">(stage === "thinking" ? "thinking" : stage === "answer" ? "answer" : "chat");
  const [inAsk, setInAsk] = useState(stage === "handoff");

  useEffect(() => {
    if (phase !== "thinking") return;
    const t = window.setTimeout(() => setPhase("answer"), 2200);
    return () => window.clearTimeout(t);
  }, [phase]);

  const ask = () => setPhase("thinking");
  const showUser = phase !== "chat";

  if (inAsk) {
    return (
      <div className="pai-app">
        <Side active="Ask AI" />
        <main className="pai-ask">
          <h1>Ask AI</h1>
          <div className="pai-chat">
            <div className="pai-m pai-u">How can I make my resume bullets stronger?</div>
            <div className="pai-m pai-a">Quick take: lead with the result, add a number, and start each bullet with a strong verb. For example, “Improved things” becomes “Cut checkout load time by 38%”.</div>
            <div className="pai-offer">
              <strong>Want to go deeper? Continue in Resume Studio.</strong>
              <span>The assistant there can see your resume and apply edits directly. This conversation comes with you.</span>
              <button type="button" onClick={() => { setInAsk(false); setOpen(true); }}>Continue in Resume Studio</button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={`pai-app${open ? " is-open" : ""}`}>
      <Side active="Resume Studio" />
      <main className="pai-main">
        <h1>Resume Studio</h1>
        <div className="pai-doc">
          <h2>Experience</h2>
          <p>Led a team of 4 engineers to ship the checkout redesign. <mark>Improved things and made them faster for customers.</mark></p>
          <h2>Skills</h2>
          <p>React, TypeScript, Node, SQL</p>
        </div>
      </main>
      {!open && (
        <button type="button" className="pai-fab" onClick={() => setOpen(true)} aria-label="Ask ResKit AI about this page">
          <span className="pai-halo" />
          <SparkIcon size={26} />
          <span className="pai-fab-label">Ask about this page</span>
        </button>
      )}
      <aside className="pai-panel" aria-hidden={!open}>
        <header>
          <span className="pai-ic"><SparkIcon size={22} /></span>
          <div><strong>ResKit AI</strong><small>Resume Studio</small></div>
          <span className="pai-grow" />
          <button type="button" className="pai-link" onClick={() => setInAsk(true)}>Continue in Ask AI ↗</button>
          <button type="button" className="pai-link" onClick={() => setOpen(false)} aria-label="Close">✕</button>
        </header>
        <p className="pai-ctx">Reading: Senior Engineer resume · 2 sections</p>
        <div className="pai-msgs">
          {!showUser && (<>
            <div className="pai-m pai-a">Hi! Ask me anything about this resume.</div>
            <div className="pai-sug">{suggestions.map((s) => <button type="button" key={s} onClick={ask}>{s}</button>)}</div>
          </>)}
          {showUser && <div className="pai-m pai-u">Make this bullet stronger</div>}
          {phase === "thinking" && <div className="pai-think"><SparkIcon size={22} />Reading your resume…</div>}
          {phase === "answer" && (
            <div className="pai-m pai-a">
              Here is a version with a number and a result:
              <b className="pai-quote">“{answerText}”</b>
              <div className="pai-apply"><button type="button">Apply to resume</button><button type="button" className="pai-ghost">Try another</button></div>
            </div>
          )}
        </div>
        <div className="pai-in"><input placeholder="Ask about this resume…" /><button type="button" aria-label="Send">➤</button></div>
      </aside>
    </div>
  );
}

function Side({ active }: { active: string }) {
  return (
    <nav className="pai-side">
      <b>ResKit</b>
      {["Home", "Resume Studio", "Jobs", "Practice Hub", "Calendar", "Ask AI"].map((n) => <i key={n} className={n === active ? "cur" : ""}>{n}</i>)}
    </nav>
  );
}
