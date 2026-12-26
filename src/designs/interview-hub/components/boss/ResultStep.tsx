import { BadgeCheck, Check, CircleAlert, RotateCcw, X } from "lucide-react";
import type { BossScenario, Explanation, Flags } from "../../boss.types";
import { explanationLength, modeLabels, passPercent, scoreFlags } from "../../boss-data";
import { HelperBot } from "./BossArt";

type LineResult = "caught" | "missed" | "wrong";
const resultLabels: Record<LineResult, string> = { caught: "You caught it", missed: "You missed it", wrong: "This line was correct" };
const resultIcons = { caught: Check, missed: CircleAlert, wrong: X };

export function ResultStep({ scenario, flags, explanation, onRetry, onAdd }: { scenario: BossScenario; flags: Flags; explanation: Explanation; onRetry: () => void; onAdd: () => void }) {
  const score = scoreFlags(scenario, flags);
  const passed = score.percent >= passPercent;
  const reviewed = scenario.lines.filter(line => line.mistake || flags[line.id]);
  return (
    <div className="boss-result">
      <section className="boss-score" aria-labelledby="boss-score-title" data-design-id="boss-score" data-design-name="Score">
        <HelperBot mood={passed ? "proud" : "sorry"} />
        <h2 id="boss-score-title">{score.caught === score.mistakes && !score.wrongFlags ? "You caught everything!" : `You caught ${score.caught} of ${score.mistakes} mistakes`}</h2>
        <strong>{score.percent}<small>%</small></strong>
        <div className="ihf-meter" aria-hidden="true"><i style={{ width: `${score.percent}%` }} /></div>
        <dl>
          <div><dt>Marks</dt><dd>{score.marks} / {score.maxMarks}</dd></div>
          <div><dt>Correct lines flagged</dt><dd>{score.wrongFlags}</dd></div>
          <div><dt>Explanation</dt><dd>{modeLabels[explanation.mode]}, {explanationLength(explanation)}</dd></div>
        </dl>
        <button type="button" className="ih-text-link" onClick={onRetry}><RotateCcw size={14} aria-hidden="true" /> Try again</button>
      </section>
      <div className="boss-result-main">
        <section className="boss-earned" data-passed={passed} data-design-id="boss-earned" data-design-name="New proof">
          <BadgeCheck size={34} strokeWidth={1.7} aria-hidden="true" />
          <div><p>{passed ? "New proof for your resume" : `Score ${passPercent}% to earn this proof`}</p><h2>{scenario.earnedLine}</h2></div>
          {passed && <button type="button" className="ihf-start" onClick={onAdd}>Add to Proof Resume</button>}
        </section>
        <section className="boss-review" aria-labelledby="boss-review-title" data-design-id="boss-review" data-design-name="Line review">
          <h2 id="boss-review-title">What the AI got wrong</h2>
          <ul data-code={scenario.code}>
            {reviewed.map(line => {
              const state: LineResult = !line.mistake ? "wrong" : flags[line.id] ? "caught" : "missed";
              const Icon = resultIcons[state];
              const fix = flags[line.id]?.fix;
              const unchanged = !fix || fix === line.text.trim();
              const matches = fix === line.mistake?.correct.trim();
              return (
                <li key={line.id} data-result={state}>
                  <span className="boss-review-state"><Icon size={15} strokeWidth={2.5} aria-hidden="true" /> {resultLabels[state]}</span>
                  {line.mistake ? <>
                    <p>{line.mistake.why}</p>
                    <del>{line.text.trim()}</del><ins>{line.mistake.correct.trim()}</ins>
                    {fix !== undefined && <small>{unchanged ? "You flagged it but didn't rewrite it." : matches ? "Your fix matches this." : <>Your version: <q>{fix}</q></>}</small>}
                  </> : <p>{line.text.trim()}</p>}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
