import { useState } from "react";
import { RotateCcw } from "lucide-react";
import type { Scenario, ScenarioChoice } from "../../journey.types";
import { Choice } from "../studio/StudioParts";

export function ScenarioSim({ scenarios }: { scenarios: Scenario[] }) {
  const [id, setId] = useState(scenarios[0].id);
  const [picks, setPicks] = useState<ScenarioChoice[]>([]);
  const scenario = scenarios.find(item => item.id === id) ?? scenarios[0];
  const step = scenario.steps[picks.length];
  const best = (index: number) => scenario.steps.reduce((sum, item) => sum + Math.max(...item.choices.map(choice => choice.scores[index])), 0);
  const score = (index: number) => picks.reduce((sum, choice) => sum + choice.scores[index], 0);
  return (
    <>
      <header className="ivj-pagehead">
        <div><h2>{scenario.title}</h2><p>{scenario.setting}</p></div>
        {scenarios.length > 1 && <Choice label="Situation" value={scenario.id} onChange={next => { setId(next); setPicks([]); }} options={scenarios.map(item => ({ id: item.id, label: item.title }))} />}
      </header>
      <div className="ivj-sim">
        <section className="st-card ivj-talk" aria-label="Conversation" data-design-id="ivj-talk" data-design-name="Conversation">
          <ol aria-live="polite">{picks.map((choice, index) => <li key={choice.text}><p data-who={scenario.steps[index].who}>{scenario.steps[index].says}</p><p data-you>{choice.text}</p><em>{choice.result}</em></li>)}
            {step && <li><p data-who={step.who}>{step.says}</p></li>}</ol>
          {step ? <div className="ivj-choices"><h3>What do you do?</h3>{step.choices.map(choice => <button key={choice.text} type="button" onClick={() => setPicks([...picks, choice])}>{choice.text}</button>)}</div>
            : <div className="ivj-ending"><h3>Situation closed</h3><p>Now say your reasoning out loud, the way you would in an interview.</p><button type="button" className="st-primary" onClick={() => setPicks([])}><RotateCcw size={15} aria-hidden="true" /> Try another path</button></div>}
        </section>
        <aside className="st-card" data-design-id="ivj-effects" data-design-name="Effect of your choices">
          <h2>Effect of your choices</h2><p>Decision {Math.min(picks.length + 1, scenario.steps.length)} of {scenario.steps.length}</p>
          <dl>{scenario.measures.map((measure, index) => <div key={measure}><dt>{measure}</dt><dd>{score(index)} of {best(index)}</dd><dd className="st-bar" aria-hidden="true"><i style={{ width: `${(score(index) / best(index)) * 100}%` }} /></dd></div>)}</dl>
          <small>Sample scoring written for this preview. A real version would explain each score.</small>
        </aside>
      </div>
    </>
  );
}
