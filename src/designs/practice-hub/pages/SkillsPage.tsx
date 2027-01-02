import { useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { HomeContext } from "../components/home-context";
import type { HomeActions } from "../components/home-context";
import { MyExamples } from "../components/MyExamples";
import { Icon } from "../components/parts";
import { PracticeShell } from "../components/PracticeShell";
import { SkillTest } from "../components/SkillTest";
import type { TestStart } from "../components/SkillTest";
import { SkillList, SkillTitle, TopicList } from "../components/SkillList";
import { TopicWheel } from "../components/TopicWheel";
import { checkForStep, getCheck, isRight, scoreTopics } from "../data/checks";
import { startHome } from "../data/home-state";
import type { Handover, HomeCase } from "../data/home-state";
import { partsDone, startExamples, startAnswerResults } from "../data/skills";
import { saveCheck } from "../data/schedule";
import { refit, saveTopics } from "../data/topic-sets";
import { homeRoutes, planRoutes, tabRoute } from "./routes";
import "./practice-home.css";
import "./skills.css";
import "./test.css";

type Notice = { id: number; title: string; description?: string };
/** What the page opens with: the list, one skill, or the user's examples. */
export type SkillsView = "skills" | "skill" | "examples" | "check";

/** Skills: what the user knows, what to practise next, and the examples they tell. */
export function SkillsPage({ page, start = "skills", checkId, test }: { page: HomeCase; start?: SkillsView; /** A test that is open, and where it opens. */ checkId?: string; test?: TestStart }) {
  const navigate = useNavigate();
  const handover = useLocation().state as Handover | null;
  const [started, setStarted] = useState(handover?.check);
  const [check, setCheck] = useState(() => getCheck(handover?.check?.id ?? checkId ?? ""));
  const [state, setState] = useState(() => {
    const first = startHome(page, page === "after" ? { asked: true } : {});
    if (test?.phase === "result" || test?.phase === "review") saveTopics(first, check.skill, scoreTopics(check, check.questions.map((question, i) => isRight(question, test.answers?.[i]))));
    return first;
  });
  const [plan, setPlan] = useState(handover?.plan);
  const [round, setRound] = useState(0);
  const [view, setView] = useState<SkillsView>(handover?.check ? "check" : start);
  const [results, setResults] = useState(() => startAnswerResults(page));
  const [example, setExample] = useState<number>();
  const [examples, setExamples] = useState(() => startExamples(page));
  const [notice, setNotice] = useState<Notice>();
  const top = useRef<HTMLDivElement>(null);
  const opened = useRef(view);
  useEffect(() => { if (opened.current !== view) top.current?.closest(".phh-page")?.scrollIntoView({ block: "start" }); opened.current = view; }, [view]);
  const show = (title: string, description?: string) => setNotice(current => ({ id: (current?.id ?? 0) + 1, title, description }));
  const update: HomeActions["update"] = change => setState(current => { const next = structuredClone(current); change(next); return next; });
  const openCheck = (id: string) => { setCheck(getCheck(id)); setRound(round + 1); setView("check"); };
  const goBack = () => {
    if (!started) { openSkill(check.skill); return; }
    const home = page === "new" && plan ? "ready" : page;
    navigate((started.from === "Home" ? homeRoutes : planRoutes)[home], { state: { plan } satisfies Handover });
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
  const toast = notice && <div className="phh-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description={notice.description} duration={4000} onClose={() => setNotice(undefined)} /></div>;
  if (view === "check") return (
    <HomeContext value={actions}>
      <SkillTest key={`${check.id}-${round}`} check={check} start={round ? undefined : test} planned={!!started} openCheck={id => { setStarted(undefined); openCheck(id); }}
        back={{ label: !started ? check.skill : started.from, open: goBack }}
        finish={(right, topics) => {
          update(draft => saveTopics(draft, check.skill, topics));
          const step = started?.step;
          if (step && plan) setPlan(saveCheck(plan, step, `${right.filter(Boolean).length} of ${right.length} right`, topics.every(({ strong }) => strong)));
        }} />
      {toast}
    </HomeContext>
  );
  return (
    <HomeContext value={actions}>
      <PracticeShell tab="Skills" onTab={tab => { const route = tabRoute(tab, page); if (route) navigate(route); else actions.preview(tab); }}>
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
                  practise={({ id }) => { setResults({ ...results, [id]: results[id] ? "Clear" : "Nearly there" }); show("Sample result added", "The speaking practice is not designed yet."); }} />
              ) : (
                <MyExamples start={example} examples={examples} speak={() => actions.preview("Speaking your example")}
                  save={(index, parts) => { setExamples(items => items.map((item, i) => (i === index ? { ...item, ...parts } : item))); show(partsDone(parts) === 3 ? "Your example is ready to use" : "Saved. You can finish it later."); }}
                  tell={index => { setExamples(items => items.map((item, i) => (i === index ? { ...item, told: true } : item))); show("Sample result added", "The speaking practice is not designed yet."); }} />
              )}
            </>
          )}
        </div>
      </PracticeShell>
      {toast}
    </HomeContext>
  );
}
