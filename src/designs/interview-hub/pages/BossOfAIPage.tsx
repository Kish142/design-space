import { useState } from "react";
import { BadgeCheck, Bot, Check } from "lucide-react";
import type { BossScenarioId, BossStep, Explanation, Flags, ResumeLine } from "../boss.types";
import { bossScenarios, earnProof, proofProfiles } from "../boss-data";
import { CheckStep } from "../components/boss/CheckStep";
import { ExplainStep } from "../components/boss/ExplainStep";
import { ProofResume } from "../components/boss/ProofResume";
import { ResultStep } from "../components/boss/ResultStep";
import { HubShell } from "../components/HubShell";
import type { Preview } from "../components/HubShell";
import "../components/boss/boss.css";

const steps: { id: BossStep; label: string }[] = [
  { id: "check", label: "Check" },
  { id: "explain", label: "Explain" },
  { id: "result", label: "Result" },
];

const copy: Record<BossStep, { title: string; accent: string; text: string }> = {
  check: { title: "You're the boss.", accent: "Check your AI's work.", text: "Some lines may be wrong. Open any line you don't trust and fix it." },
  explain: { title: "Good bosses", accent: "can explain why.", text: "Answer by video, voice or text. You have one minute." },
  result: { title: "Here's how", accent: "you did.", text: "See what you caught, what you missed and why it matters." },
  proof: { title: "Don't just say it.", accent: "Prove it.", text: "Every line can open real work you did in ResKit." },
};

function BossFlow({ start, initialStep, preview }: { start: BossScenarioId; initialStep: BossStep; preview: Preview }) {
  const [scenarioId, setScenarioId] = useState(start);
  const [step, setStep] = useState(initialStep);
  const [flags, setFlags] = useState<Flags>({});
  const [explanation, setExplanation] = useState<Explanation>({ mode: "video" });
  const [earned, setEarned] = useState<ResumeLine>();
  const scenario = bossScenarios[scenarioId];
  const current = steps.findIndex(item => item.id === step);

  function restart(id: BossScenarioId, next: BossStep) {
    setScenarioId(id);
    setFlags({});
    setEarned(undefined);
    setStep(next);
  }

  return (
    <div className="boss-stage" data-step={step}>
      <div className="boss-top">
        <h1 className="ihf-pill">{step === "proof" ? <><BadgeCheck size={16} aria-hidden="true" /> Proof Resume</> : <><Bot size={16} aria-hidden="true" /> Be the boss of AI</>}</h1>
        {step !== "proof" && <ol className="boss-steps" aria-label="Progress">{steps.map((item, index) => <li key={item.id} aria-current={index === current ? "step" : undefined} data-done={index < current}><i>{index < current ? <Check size={12} strokeWidth={3} aria-hidden="true" /> : index + 1}</i>{item.label}</li>)}</ol>}
        <div className="ihf-jobs" role="group" aria-label="Choose a role">{Object.values(bossScenarios).map(item => <button key={item.id} type="button" aria-pressed={item.id === scenarioId} onClick={() => restart(item.id, step === "proof" ? "proof" : "check")}>{item.role}</button>)}</div>
      </div>
      <div className="boss-heading"><h2>{copy[step].title} <span>{copy[step].accent}</span></h2><p>{copy[step].text}</p></div>
      {step === "check" && <CheckStep key={scenarioId} scenario={scenario} flags={flags} onFlags={setFlags} onDone={() => setStep("explain")} />}
      {step === "explain" && <ExplainStep scenario={scenario} flags={flags} onBack={() => setStep("check")} onDone={value => { setExplanation(value); setStep("result"); }} />}
      {step === "result" && <ResultStep scenario={scenario} flags={flags} explanation={explanation} onRetry={() => restart(scenarioId, "check")} onAdd={() => { setEarned({ id: `earned-${scenarioId}`, text: scenario.earnedLine, proof: earnProof(scenario, flags, explanation) }); setStep("proof"); }} />}
      {step === "proof" && <ProofResume key={`${scenarioId}-${earned?.id}`} profile={proofProfiles[scenarioId]} earned={earned} preview={preview} />}
    </div>
  );
}

/** Practice where the user leads an AI helper, catches its hidden mistakes and turns the result into proof. */
export function BossOfAIPage({ scenario, step = "check" }: { scenario: BossScenarioId; step?: BossStep }) {
  return <HubShell>{preview => <BossFlow start={scenario} initialStep={step} preview={preview} />}</HubShell>;
}
