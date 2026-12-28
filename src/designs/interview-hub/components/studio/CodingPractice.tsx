import { useState } from "react";
import { Check, Play, X } from "lucide-react";
import { runTests } from "../../code-runner";
import type { TestResult } from "../../code-runner";
import type { StudioJob } from "../../studio.types";
import { LevelChoice, PageTop } from "./StudioParts";

export function CodingPractice({ job, onBack }: { job: StudioJob; onBack: () => void }) {
  const [task, setTask] = useState(job.coding[0]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [results, setResults] = useState<TestResult[]>();
  const [running, setRunning] = useState(false);
  const code = drafts[task.id] ?? task.starter;
  const passed = results?.filter(result => result.pass).length ?? 0;

  async function run() {
    setRunning(true);
    setResults(await runTests(code, task.fn, task.tests));
    setRunning(false);
  }

  return (
    <div className="st">
      <PageTop title="Coding" note={job.role} onBack={onBack}>
        <LevelChoice value={task.level} onChange={level => { if (running) return; setTask(job.coding.find(item => item.level === level) ?? task); setResults(undefined); }} />
      </PageTop>
      <div className="st-coding">
        <section className="st-card st-brief" aria-labelledby="st-brief-title" data-design-id="st-brief" data-design-name="Problem">
          <h2 id="st-brief-title">{task.title}</h2><p>{task.brief}</p>
          <h3>Tests</h3>
          <ul>{task.tests.map((test, index) => { const result = results?.[index]; return <li key={test.label} data-pass={result?.pass}><i>{result ? (result.pass ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : <X size={13} strokeWidth={3} aria-hidden="true" />) : index + 1}</i><div><strong>{test.label}</strong><span>Expected {JSON.stringify(test.expected)}</span>{result && !result.pass && <span>Got {result.got}</span>}</div>{result && <em>{result.pass ? "Passed" : "Failed"}</em>}</li>; })}</ul>
        </section>
        <section className="st-editor" aria-label="Your code" data-design-id="st-editor" data-design-name="Code editor">
          <header>JavaScript</header>
          <textarea aria-label="Code" spellCheck={false} value={code} onChange={event => { setDrafts(current => ({ ...current, [task.id]: event.target.value })); setResults(undefined); }} />
          <footer><p role="status">{results ? `${passed} of ${task.tests.length} tests passed` : "Your code runs in this browser."}</p><button type="button" className="st-primary" disabled={running} onClick={run}><Play size={14} fill="currentColor" aria-hidden="true" /> {running ? "Running" : "Run tests"}</button></footer>
        </section>
      </div>
    </div>
  );
}
