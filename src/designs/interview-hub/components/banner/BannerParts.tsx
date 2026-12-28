import { Check, Play } from "lucide-react";
import { hubJobs } from "../../hub-data";
import { initials } from "./banner-data";
import type { BannerProps } from "./banner-data";

export function JobSwitch({ job, onJob }: Pick<BannerProps, "job" | "onJob">) {
  return (
    <div className="ihb-switch" role="group" aria-label="Choose a job to prepare for">
      {hubJobs.map(item => (
        <button key={item.id} type="button" aria-pressed={item.id === job.id} aria-label={`${item.company}, ${item.title}`} title={`${item.company} · ${item.title}`} onClick={() => onJob(item.id)}>
          <span aria-hidden="true">{initials(item.company)}</span>{item.id === job.id && item.company}
        </button>
      ))}
    </div>
  );
}

export function PlanSteps({ job, onStep }: Pick<BannerProps, "job" | "onStep">) {
  return (
    <ol className="ihb-plan">
      {job.plan.map((step, index) => (
        <li key={step.id} data-state={step.state}>
          <button type="button" onClick={() => onStep(step)} data-design-id={`ihb-step-${step.id}`}>
            <span className="ihb-plan-mark" aria-hidden="true">{step.state === "done" ? <Check size={15} strokeWidth={2.6} /> : step.state === "current" ? <Play size={13} fill="currentColor" /> : index + 1}</span>
            <span className="ihb-plan-copy"><strong>{step.title}</strong><span>{step.state === "done" ? `Done · ${step.detail}` : `${step.detail} · ${step.minutes} min`}</span></span>
          </button>
        </li>
      ))}
    </ol>
  );
}
