import { useEffect, useState } from "react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { ResumeStudioPage } from "../../resume-studio/pages/ResumeStudioPage";
import "./page-ai.css";

export type Stage = "launcher" | "panel" | "thinking" | "answer" | "handoff";

// The real ResKit AI icon, animated by CSS.
export function SparkIcon({ size = 24 }: { size?: number }) {
  return <span className="pai-spark"><AiIcon size={size} strokeWidth={1.2} /></span>;
}

const suggestions = ["Why is my fit score low?", "Make this bullet stronger", "What is missing for this job?"];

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
    <div className="pai-real">
      <ResumeStudioPage variant="c" />
      {!open && (
        <button type="button" className="pai-fab" onClick={() => setOpen(true)} aria-label="Open AI chat">
          <span className="pai-halo" />
          <SparkIcon size={24} />
          <span className="pai-fab-label">AI chat</span>
        </button>
      )}
      {open && (
        <section className="pai-window" aria-label="AI chat">
          <header>
            <span className="pai-ic"><SparkIcon size={20} /></span>
            <div><strong>ResKit AI</strong><small>Resume Builder</small></div>
            <span className="pai-grow" />
            <button type="button" className="pai-link" onClick={() => setInAsk(true)}>Continue in Ask AI ↗</button>
            <button type="button" className="pai-link" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </header>
          <p className="pai-ctx">Reading: Alex Morgan · Frontend Developer resume</p>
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
                <b className="pai-quote">“Improved application performance by 30%, cutting page load time from 3.2s to 2.2s.”</b>
                <div className="pai-apply"><button type="button">Apply to resume</button><button type="button" className="pai-ghost">Try another</button></div>
              </div>
            )}
          </div>
          <div className="pai-in"><input placeholder="Ask about this resume…" /><button type="button" aria-label="Send">➤</button></div>
        </section>
      )}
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
