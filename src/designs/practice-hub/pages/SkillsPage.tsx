import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { useLocation } from "react-router";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { HomeContext } from "../components/home-context";
import type { HomeActions } from "../components/home-context";
import { MyExamples } from "../components/MyExamples";
import { Icon } from "../components/parts";
import { PracticeShell } from "../components/PracticeShell";
import { SpeakingPractice } from "../components/SpeakingPractice";
import type { SpeakPhase } from "../components/SpeakingPractice";
import { SkillTest } from "../components/SkillTest";
import type { TestStart } from "../components/SkillTest";
import { SkillList, SkillTitle, TopicList } from "../components/SkillList";
import { TopicWheel } from "../components/TopicWheel";
import { checkForStep, getCheck, isRight, scoreTopics } from "../data/checks";
import { today } from "../data/dates";
import { startHome } from "../data/home-state";
import type { Handover, HomeCase } from "../data/home-state";
import { answersFor, partsDone, startAnswerResults, startExamples } from "../data/skills";
import type { Answer, Example, SpeakResult } from "../data/skills";
import { saveResult } from "../data/schedule";
import type { PlanState } from "../data/schedule";
import { answerForExample, answerForStep, recordingKey, sampleTries } from "../data/speaking";
import type { Recording } from "../data/speaking";
import { refit, saveTopics } from "../data/topic-sets";
import { homeRoutes, planRoutes, tabRoute, useHubNavigate } from "./routes";
import "./practice-home.css";
import "./skills.css";
import "./test.css";
import "./speaking.css";

type Notice = { id: number; title: string; description?: string };
/** What the page opens with: the list, one skill, or the user's examples. */
export type SkillsView = "skills" | "skill" | "examples" | "check" | "speak";
/** Where the speaking practice opens, and the results of the tries before it. */
export type SpeakStart = { phase: SpeakPhase; tries: SpeakResult[] };

/** What a page assistant can read and open. */
export type SkillsAssistantApi = { home: HomeActions; examples: Example[]; openSkill: (skill: string) => void; openExample: (index: number) => void };

/** Skills: what the user knows, what to practise next, and the examples they tell. */
export function SkillsPage({ page, start = "skills", checkId, test, speak, assistant }: { /** Shown on the lists only. A test and a recording stay free of help. */ assistant?: (api: SkillsAssistantApi) => ReactNode; page: HomeCase; start?: SkillsView; /** A test that is open, and where it opens. */ checkId?: string; test?: TestStart; speak?: SpeakStart }) {
  const navigate = useHubNavigate(!!assistant);
  const handover = useLocation().state as Handover | null;
  const [started, setStarted] = useState<{ from: "Home" | "Practice plan"; step?: string } | undefined>(handover?.check ?? handover?.speak);
  const [check, setCheck] = useState(() => getCheck(handover?.check?.id ?? checkId ?? ""));
  const [state, setState] = useState(() => {
    const first = startHome(page, page === "after" ? { asked: true } : {});
    if (test?.phase === "result" || test?.phase === "review") saveTopics(first, check.skill, scoreTopics(check, check.questions.map((question, i) => isRight(question, test.answers?.[i]))));
    return first;
  });
  const [plan, setPlan] = useState(handover?.plan);
  const [round, setRound] = useState(0);
  const [view, setView] = useState<SkillsView>(handover?.check ? "check" : handover?.speak ? "speak" : start);
  const [example, setExample] = useState<number>();
  const [asked, setAsked] = useState(0);
  const [examples, setExamples] = useState(() => startExamples(page));
  const [recordings, setRecordings] = useState<Record<string, Recording[]>>(() => (speak ? { "example-0": sampleTries(speak.tries) } : Object.fromEntries(Object.entries(startAnswerResults(page)).map(([id, result]) => [id, sampleTries([result])]))));
  const [speaking, setSpeaking] = useState<{ answer: Answer; /** The user chose it from the list, so there is a next question. */ listed?: boolean; phase?: SpeakPhase }>(() => ({ answer: (handover?.speak && answerForStep(state, handover.speak.name)) || answerForExample(examples, 0), phase: speak?.phase }));
  const [notice, setNotice] = useState<Notice>();
  const top = useRef<HTMLDivElement>(null);
  const opened = useRef(view);
  useEffect(() => { if (opened.current !== view) top.current?.closest(".phh-page")?.scrollIntoView({ block: "start" }); opened.current = view; }, [view]);
  const show = (title: string, description?: string) => setNotice(current => ({ id: (current?.id ?? 0) + 1, title, description }));
  const update: HomeActions["update"] = change => setState(current => { const next = structuredClone(current); change(next); return next; });
  const openCheck = (id: string) => { setCheck(getCheck(id)); setRound(round + 1); setView("check"); };
  const goBack = (plan?: PlanState) => {
    const home = page === "new" && plan ? "ready" : page;
    if (started) navigate((started.from === "Home" ? homeRoutes : planRoutes)[home], { state: { plan } satisfies Handover });
  };
  const actions: HomeActions = {
    state,
    update,
    selectJob: index => update(draft => { draft.current = index; refit(draft); }),
    preview: (screen, step) => {
      const found = screen === "The check" && step ? checkForStep(step) : undefined;
      if (found) openCheck(found.id);
      else show(screen, step ? "This topic has no sample questions yet." : "This screen is not designed yet.");
    },
    notify: message => show(message),
    openCase: next => navigate(homeRoutes[next]),
  };
  const openSkill = (skill: string) => { update(draft => { Object.assign(draft.wheel, { skill, picked: null, reasonFilter: null }); }); setView("skill"); };
  /* The questions of the list that the user can answer now. */
  const ready = answersFor(state).answers.filter(({ example }) => example === undefined || partsDone(examples[example]) === 3);
  const results = Object.fromEntries(answersFor(state).answers.flatMap(answer => { const last = recordings[recordingKey(answer)]?.at(-1); return last ? [[answer.id, last.result]] : []; }));
  const startSpeaking = (answer: Answer, listed: boolean, phase: SpeakPhase = "ready") => { setSpeaking({ answer, listed, phase }); setView("speak"); };
  const toast = notice && <div className="phh-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description={notice.description} duration={4000} onClose={() => setNotice(undefined)} /></div>;
  if (view === "check") return (
    <HomeContext value={actions}>
      <SkillTest key={`${check.id}-${round}`} check={check} start={round ? undefined : test} planned={!!started} openCheck={id => { setStarted(undefined); openCheck(id); }}
        back={{ label: !started ? check.skill : started.from, open: () => (started ? goBack(plan) : openSkill(check.skill)) }}
        finish={(right, topics) => {
          update(draft => saveTopics(draft, check.skill, topics));
          const step = started?.step;
          if (step && plan) setPlan(saveResult(plan, step, `${right.filter(Boolean).length} of ${right.length} right`, topics.every(({ strong }) => strong)));
        }} />
      {toast}
    </HomeContext>
  );
  if (view === "speak") {
    const { answer, listed, phase } = speaking;
    const key = recordingKey(answer);
    const tries = recordings[key] ?? [];
    const place = ready.findIndex(({ id }) => id === answer.id);
    const following = listed ? ready[place + 1] : undefined;
    const leave = () => {
      if (!started) { setView(listed ? "skills" : "examples"); return; }
      const last = tries.at(-1);
      goBack(started.step && plan && last?.date === today ? saveResult(plan, started.step, last.result, last.result === "Clear") : plan);
    };
    return (
      <HomeContext value={actions}>
        <SpeakingPractice key={`${answer.id}-${phase}`} answer={answer} examples={examples} start={phase} recordings={tries}
          change={next => {
            setRecordings({ ...recordings, [key]: next });
            const { example } = answer;
            if (example !== undefined && next.length > tries.length) setExamples(items => items.map((item, i) => (i === example ? { ...item, told: true } : item)));
          }}
          place={listed ? `Question ${place + 1} of ${ready.length}` : undefined} next={following && (() => startSpeaking(following, true))}
          back={{ label: started ? started.from : listed ? "Skills" : "My examples", open: leave }} />
        {toast}
      </HomeContext>
    );
  }
  return (
    <HomeContext value={actions}>
      <PracticeShell tab="Skills" overlay={assistant?.({ home: actions, examples, openSkill, openExample: index => { setExample(index); setAsked(asked + 1); setView("examples"); } })} onTab={tab => { const route = tabRoute(tab, page); if (route) navigate(route); else actions.preview(tab); }}>
        <div className="phh-home phs" ref={top}>
          {view === "skill" ? (
            <>
              <button type="button" className="phh-link phs-back" onClick={() => setView("skills")}><Icon as={ChevronLeft} />All skills</button>
              <SkillTitle skill={state.wheel.skill} />
              <TopicWheel solo />
              <TopicList key={state.wheel.skill} skill={state.wheel.skill} />
            </>
          ) : (
            <>
              <div className="phh-segment phs-switch" role="group" aria-label="Skills or examples">
                <button type="button" aria-pressed={view === "skills"} onClick={() => setView("skills")}>Skills</button>
                <button type="button" aria-pressed={view === "examples"} onClick={() => { setExample(undefined); setView("examples"); }}>My examples <em>{examples.filter(example => partsDone(example) === 3).length} of 5</em></button>
              </div>
              {view === "skills" ? (
                <SkillList open={openSkill} examples={examples} results={results} write={index => { setExample(index); setView("examples"); }}
                  practise={answer => startSpeaking(answer, true)} review={answer => startSpeaking(answer, true, "feedback")} />
              ) : (
                <MyExamples key={asked} start={example} examples={examples} speak={() => actions.preview("Speaking your example")}
                  save={(index, parts) => { setExamples(items => items.map((item, i) => (i === index ? { ...item, ...parts } : item))); show(partsDone(parts) === 3 ? "Your example is ready to use" : "Saved. You can finish it later."); }}
                  tell={index => { setExample(index); startSpeaking(answerForExample(examples, index), false); }} />
              )}
            </>
          )}
        </div>
      </PracticeShell>
      {toast}
    </HomeContext>
  );
}
