import { useState } from "react";
import { ArrowLeft, BookOpen, Check, RotateCcw, TriangleAlert } from "lucide-react";
import type { ClaimStatus, PrepAnswer, ResumeClaim } from "../../prep.types";
import { goalLabels } from "../../prep-data";

export function DefenceReview({ claim, answers, status, onBack, onAgain }: { claim: ResumeClaim; answers: PrepAnswer[]; status: ClaimStatus; onBack: () => void; onAgain: () => void }) {
  const [saved, setSaved] = useState(false);
  const defended = status === "defended";
  return (
    <div className="prep-session">
      <header className="prep-session-top">
        <button type="button" className="ih-text-link" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> Interview Hub</button>
        <h1>Your answers</h1>
        <button type="button" className="ih-text-link" onClick={onAgain}><RotateCcw size={15} aria-hidden="true" /> Practise again</button>
      </header>
      <section className="prep-verdict" data-status={status} data-design-id="prep-verdict" data-design-name="Claim result">
        <i>{defended ? <Check size={24} strokeWidth={2.5} aria-hidden="true" /> : <TriangleAlert size={24} aria-hidden="true" />}</i>
        <div><h2>{defended ? "You can defend this line" : "This line needs more evidence"}</h2><p><mark>{claim.text}</mark></p>{!defended && <p>Until you have it, this wording is safer: <b>{claim.honest}</b></p>}</div>
        {defended && <button type="button" className="prep-primary" disabled={saved} onClick={() => setSaved(true)}><BookOpen size={16} aria-hidden="true" /> {saved ? "Saved to your stories" : "Save as a story"}</button>}
      </section>
      <section className="prep-replay" aria-labelledby="prep-replay-title" data-design-id="prep-replay" data-design-name="Answer review">
        <h2 id="prep-replay-title">What you said</h2>
        <ol>
          {answers.map(answer => (
            <li key={answer.goal} data-clear={answer.clear}>
              <div><strong>{goalLabels[answer.goal]}</strong><span>{answer.clear ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : <TriangleAlert size={14} aria-hidden="true" />} {answer.clear ? "Clear" : "Needs evidence"}</span></div>
              <div><p>{answer.ask}</p><blockquote>{answer.text}</blockquote>
                <small>{answer.clear ? (answer.followedUp ? "The follow-up helped. Give this detail in your first answer next time." : "Specific enough to stand on its own.") : answer.goal === "measure" ? "Add a number, a date or a record that supports it." : "Add one specific detail about what happened."}</small></div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
