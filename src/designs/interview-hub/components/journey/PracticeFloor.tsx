import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import type { JourneyJob, JourneyView } from "../../journey.types";
import type { StudioJob } from "../../studio.types";
import type { Preview } from "../HubShell";
import { PracticeThumb } from "../studio/PracticeThumb";
import type { ThumbKind } from "../studio/PracticeThumb";

type Format = { kind: ThumbKind; title: string; text: string; meta: string; open: () => void };

export function PracticeFloor({ job, data, onView, preview }: { job: StudioJob; data: JourneyJob; onView: (view: JourneyView) => void; preview: Preview }) {
  const navigate = useNavigate();
  const developer = job.id === "developer";
  const prepPath = `/designs/interview-hub/resume-defence?variant=${job.id}`;
  const groups: { title: string; note: string; items: Format[] }[] = [
    { title: "Talk it through", note: "Video, voice or written", items: [
      { kind: "scene", title: "Mock interview", text: "One interviewer or a panel", meta: "10 to 45 min", open: () => onView("room") },
      { kind: "scene", title: "Scenario simulator", text: data.scenarios[0].title, meta: `${data.scenarios.length} ${data.scenarios.length === 1 ? "situation" : "situations"}`, open: () => onView("scenario") },
      { kind: "resume", title: "Resume Defence", text: "Prove what your resume says", meta: "4 lines", open: () => navigate(prepPath) },
    ] },
    { title: "Show your work", note: developer ? "Code, cases and talks" : "Cases and talks", items: [
      ...(developer ? [{ kind: "code" as const, title: "Coding", text: "Write code and run real tests", meta: `${job.coding.length} problems`, open: () => onView("coding") }] : []),
      { kind: "resume", title: "Case study", text: "Read a case and argue a decision", meta: "Not designed yet", open: () => preview("Case study") },
      { kind: "mcq", title: "Presentation", text: "Present a topic and take questions", meta: "Not designed yet", open: () => preview("Presentation") },
    ] },
    { title: "Check what you know", note: "Short and sharp", items: [
      { kind: "mcq", title: "Multiple choice", text: "From official sources", meta: `${job.mcq.length} questions`, open: () => onView("mcq") },
      { kind: "ai", title: "Be the boss of AI", text: "Find the mistakes AI makes", meta: "10 min", open: () => navigate(`/designs/interview-hub/boss-of-ai?variant=${developer ? "developer" : "support"}`) },
    ] },
  ];
  return (
    <div className="ivj-floor">
      {groups.map(group => <section key={group.title} data-design-name={group.title}>
        <header><h2>{group.title}</h2><p>{group.note}</p></header>
        <ul>{group.items.map(item => <li key={item.title}><button type="button" onClick={item.open}><PracticeThumb kind={item.kind} /><span><strong>{item.title}</strong>{item.text}<em>{item.meta}</em></span><ArrowRight size={17} aria-hidden="true" /></button></li>)}</ul>
      </section>)}
    </div>
  );
}
