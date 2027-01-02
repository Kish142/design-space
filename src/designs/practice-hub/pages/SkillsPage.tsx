import { useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { HomeContext } from "../components/home-context";
import type { HomeActions } from "../components/home-context";
import { MyExamples } from "../components/MyExamples";
import { Icon } from "../components/parts";
import { PracticeShell } from "../components/PracticeShell";
import { SkillList, SkillTitle, TopicList } from "../components/SkillList";
import { TopicWheel } from "../components/TopicWheel";
import { startHome } from "../data/home-state";
import type { HomeCase } from "../data/home-state";
import { partsDone, startExamples, startAnswerResults } from "../data/skills";
import { refit } from "../data/topic-sets";
import { homeRoutes, tabRoute } from "./routes";
import "./practice-home.css";
import "./skills.css";

type Notice = { id: number; title: string; description?: string };
/** What the page opens with: the list, one skill, or the user's examples. */
export type SkillsView = "skills" | "skill" | "examples";

/** Skills: what the user knows, what to practise next, and the examples they tell. */
export function SkillsPage({ page, start = "skills" }: { page: HomeCase; start?: SkillsView }) {
  const navigate = useNavigate();
  const [state, setState] = useState(() => startHome(page, page === "after" ? { asked: true } : {}));
  const [view, setView] = useState(start);
  const [results, setResults] = useState(() => startAnswerResults(page));
  const [example, setExample] = useState<number>();
  const [examples, setExamples] = useState(() => startExamples(page));
  const [notice, setNotice] = useState<Notice>();
  const top = useRef<HTMLDivElement>(null);
  const opened = useRef(view);
  useEffect(() => { if (opened.current !== view) top.current?.closest(".phh-page")?.scrollIntoView({ block: "start" }); opened.current = view; }, [view]);
  const show = (title: string, description?: string) => setNotice(current => ({ id: (current?.id ?? 0) + 1, title, description }));
  const update: HomeActions["update"] = change => setState(current => { const next = structuredClone(current); change(next); return next; });
  const actions: HomeActions = {
    state,
    update,
    selectJob: index => update(draft => { draft.current = index; refit(draft); }),
    preview: screen => show(screen, "This screen is not designed yet."),
    notify: message => show(message),
    openCase: next => navigate(homeRoutes[next]),
  };
  const openSkill = (skill: string) => { update(draft => { Object.assign(draft.wheel, { skill, picked: null, reasonFilter: null }); }); setView("skill"); };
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
      {notice && <div className="phh-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description={notice.description} duration={4000} onClose={() => setNotice(undefined)} /></div>}
    </HomeContext>
  );
}
