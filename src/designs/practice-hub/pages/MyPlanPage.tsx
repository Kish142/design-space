import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { Check } from "lucide-react";
import { Art } from "../components/Art";
import { Icon } from "../components/parts";
import { PlanList, PlanNow } from "../components/PlanList";
import { PlanSetup } from "../components/PlanSetup";
import { PracticeShell } from "../components/PracticeShell";
import { startAnswers } from "../data/answers";
import type { Interview } from "../data/answers";
import { checkForStep } from "../data/checks";
import { clock, daysLeft, formatDate, today } from "../data/dates";
import type { Handover } from "../data/home-state";
import { stepScreen } from "../data/plan";
import { addedText, arrange, cancelInterview, homeCase, interviewsOf, makePlan, minutesOn, openItems, outcomeText, saveInterview, startPlan, whenText } from "../data/schedule";
import type { PlanCase, PlanItem, PlanState } from "../data/schedule";
import { homeRoutes, skillRoutes, useHubNavigate } from "./routes";
import "./practice-home.css";
import "./my-plan.css";

type Notice = { id: number; title: string; description?: string };

/** The interview that ResKit finds in the "found" case. */
const found: Interview = { company: "Northstar Labs", role: "Senior Frontend Developer", round: "Technical round", date: "2026-11-02", time: "11:00" };
const dateText = (date: string) => formatDate(date, { weekday: "long", day: "numeric", month: "long" }).replace(",", "");

/** What a page assistant can read and change. */
export type PlanAssistantApi = { state: PlanState; /** Changes the plan and says so at the top of the page. */ replan: (title: string, text: string, edit: (draft: PlanState) => void) => void; /** The change that Undo takes back now. */ lastChange?: { title: string; undo: () => void }; start: (item: PlanItem) => void };

/** Practice plan: what to do today, and a simple list of what comes after it. */
export function MyPlanPage({ page, assistant }: { page: PlanCase; assistant?: (api: PlanAssistantApi) => ReactNode }) {
  const navigate = useHubNavigate(!!assistant);
  const made = (useLocation().state as Handover | null)?.plan;
  const [state, setState] = useState(() => made ?? startPlan(page));
  const [needsNotes, setNeedsNotes] = useState(page === "after" && !made);
  const [notice, setNotice] = useState<Notice>();
  /* A new user answers the questions first. Later, one question can open again. */
  const [asking, setAsking] = useState<"all" | "role" | "time" | "hard" | undefined>(page === "new" ? "all" : undefined);
  const [fresh, setFresh] = useState(page === "ready");
  const [suggested, setSuggested] = useState(page === "found" && !made);
  const [lastChange, setChange] = useState<{ title: string; text: string; undo: PlanState }>();
  const show = (title: string, description?: string) => setNotice(current => ({ id: (current?.id ?? 0) + 1, title, description }));
  const preview = (screen: string) => show(screen, "This screen is not designed yet.");
  const update = (change: (draft: PlanState) => void) => setState(current => { const next = structuredClone(current); change(next); return next; });
  const change = (item: PlanItem, values: Partial<PlanItem>) => update(draft => { Object.assign(draft.items.find(({ id }) => id === item.id) ?? {}, values); });

  /** Changes the plan, says what changed, and keeps the old plan for Undo. */
  const replan = (title: string, text: string | ((next: PlanState) => string), edit: (draft: PlanState) => void) => {
    const next = structuredClone(state);
    edit(next);
    setState(next);
    setChange({ title, text: typeof text === "string" ? text : text(next), undo: state });
  };
  const save = (interview: Interview, index?: number) => {
    setSuggested(false);
    if (index === undefined) replan(`${interview.round} with ${interview.company} is in your plan`, next => addedText(state, next, interview.company), draft => saveInterview(draft, interview));
    else replan(`${interview.round} with ${interview.company} is updated`, "Your steps fit the new details.", draft => saveInterview(draft, interview, index));
  };

  /* After the questions or a change, show the top of the page, where the plan says what is new. */
  useEffect(() => { document.querySelector(".phh-header")?.scrollIntoView({ block: "start" }); }, [asking, lastChange]);

  const finish = (item: PlanItem) => {
    const check = item.kind === "check" ? checkForStep(item.name) : undefined;
    if (check) { navigate(skillRoutes[homeCase(page)], { state: { check: { id: check.id, from: "Practice plan", step: item.id }, plan: state } satisfies Handover }); return; }
    if (item.kind === "speak") { navigate(skillRoutes[homeCase(page)], { state: { speak: { name: item.name, from: "Practice plan", step: item.id }, plan: state } satisfies Handover }); return; }
    setChange(undefined);
    change(item, { done: true, day: today, result: item.kind === "check" ? "8 of 10 right" : "All clear" });
    show("Sample result added", item.kind === "check" ? "This topic has no sample questions yet." : `${stepScreen[item.kind]} is not designed yet.`);
  };
  const writeNotes = () => {
    setNeedsNotes(false);
    setState(startPlan(page, true));
    show("Sample notes added", "Your plan now starts with them.");
  };

  const goHome = () => {
    if (homeCase(page) === "new" && !asking) navigate(homeRoutes.ready, { state: { plan: state } satisfies Handover });
    else navigate(homeRoutes[homeCase(page)]);
  };

  const undo = lastChange && (() => { setState(lastChange.undo); setChange(undefined); if (page === "found") setSuggested(true); });
  const open = openItems(state);
  const steps = open.filter(item => item.day === today);
  const later = open.find(item => item.day > today);
  const minutes = minutesOn(open, today);
  const meeting = interviewsOf(state).find(({ job }) => job.date === today && !job.finished)?.job;
  const [first, ...others] = steps;
  const count = `${steps.length} ${steps.length === 1 ? "step" : "steps"}, ${minutes} min`;
  const near = minutes > state.answers.pace && interviewsOf(state).some(({ job }) => daysLeft(job.date) === 1);
  const step = (item: PlanItem) => ({ art: item.art, name: item.name, note: item.why, minutes: item.minutes, start: () => finish(item) });

  const now = meeting ? { title: `${meeting.round} today${meeting.time ? ` at ${clock(meeting.time)}` : ""}`, note: "Only a short warm-up today. Your other steps start again tomorrow.", step: { art: "mic" as const, name: "Warm up your voice", note: "Say one answer out loud", minutes: 2, start: () => preview("The speaking practice") }, rest: [] }
    : needsNotes ? { title: "How did your interview go?", note: "Your next steps follow what they asked you.", step: { art: "note" as const, name: "Write down what they asked", note: "While you still remember it", minutes: 3, start: writeNotes }, rest: steps }
    : first ? { title: fresh ? "Your plan is ready" : `Today: ${count}`, note: near ? `This is more than ${state.answers.pace} min, because your interview is tomorrow.` : fresh ? `Today: ${count}. Start with this one.` : "Start with this one.", step: step(first), rest: others }
    : { title: "You are done for today", note: later ? `Your next step is ${whenText(later.day)}.` : "You finished every step in your plan.", rest: [] };

  return (
    <>
      <PracticeShell tab="Practice plan" overlay={!asking && assistant?.({ state, replan, lastChange: lastChange && undo && { title: lastChange.title, undo }, start: finish })} onTab={tab => (tab === "Home" ? goHome() : tab === "Skills" ? navigate(skillRoutes[homeCase(page)]) : preview(tab))}>
        <div className="phh-home">
          {asking ? (
            <PlanSetup answers={state.answers} jobs={state.jobs.filter(job => job.company)} only={asking === "all" ? undefined : asking}
              outcome={(answers, interview) => outcomeText(state, answers, interview)}
              leave={() => { if (asking === "all") { setFresh(true); update(draft => { draft.answers = startAnswers(10); makePlan(draft); }); } setAsking(undefined); }}
              finish={(answers, interview) => {
                const edit = (draft: PlanState) => { draft.answers = answers; draft.removed = []; if (interview) saveInterview(draft, interview); else makePlan(draft); };
                if (asking === "all") { setFresh(true); update(edit); } else replan("Your plan is updated", "Your steps fit your new answer. Finished steps stay finished.", edit);
                setAsking(undefined);
              }} />
          ) : (
            <>
              {suggested && (
                <section className="phh-found" data-design-id="phh-plan-found" data-design-name="New interview found" data-design-tokens="--surface-card --info">
                  <Art name="calendar" day={2} />
                  <div><h3>You have a new interview</h3><p><b>{found.round}</b> with {found.company}, {dateText(found.date)}, {clock(found.time)}. We found it in your Career Inbox.</p></div>
                  <button type="button" className="phh-link" onClick={() => setSuggested(false)}>Not now</button>
                  <button type="button" className="phh-btn-main" onClick={() => save(found)}>Add to my plan</button>
                </section>
              )}
              {lastChange && (
                <div className="phh-changed" role="status">
                  <Icon as={Check} />
                  <p><b>{lastChange.title}.</b> {lastChange.text}</p>
                  <button type="button" className="phh-link" onClick={undo}>Undo</button>
                  <button type="button" className="phh-link" onClick={() => setChange(undefined)}>OK</button>
                </div>
              )}
              <PlanNow state={state} {...now} plain={suggested} start={finish} />
              <PlanList state={state} ask={setAsking} suggestion={page === "found" && !interviewsOf(state).length ? found : undefined} save={save}
                cancel={index => { const { round, company } = state.jobs[index]; replan(`${round} with ${company} is out of your plan`, "Its steps are gone, and your other steps moved up.", draft => cancelInterview(draft, index)); }}
                move={(item, day) => change(item, { day, moved: true })}
                remove={item => update(draft => { draft.removed.push(item.id); draft.items = draft.items.filter(({ id }) => id !== item.id); arrange(draft); })} />
            </>
          )}
        </div>
      </PracticeShell>
      {notice && <div className="phh-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description={notice.description} duration={4000} onClose={() => setNotice(undefined)} /></div>}
    </>
  );
}
