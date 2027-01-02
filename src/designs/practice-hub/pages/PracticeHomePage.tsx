import { useState } from "react";
import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { HomeContext } from "../components/home-context";
import type { HomeActions } from "../components/home-context";
import { InterviewHome } from "../components/InterviewHome";
import { NewUserHome, NoInterviewHome } from "../components/PracticeHome";
import { PracticeShell } from "../components/PracticeShell";
import { checkForStep } from "../data/checks";
import { startHome } from "../data/home-state";
import type { Handover, HomeCase } from "../data/home-state";
import { startPlan } from "../data/schedule";
import type { PlanState } from "../data/schedule";
import { refit } from "../data/topic-sets";
import { homeRoutes, planRoutes, skillRoutes, useHubNavigate } from "./routes";
import "./practice-home.css";

type Notice = { id: number; title: string; description?: string };

/** Practice Hub home for one kind of user. Everything is sample data, and nothing is recorded, sent or saved. */
export function PracticeHomePage({ page, assistant }: { page: HomeCase | "ready"; assistant?: (home: HomeActions, plan?: PlanState) => ReactNode }) {
  const navigate = useHubNavigate(!!assistant);
  const handover = useLocation().state as Handover | null;
  const [state, setState] = useState(() => startHome(page === "ready" ? "new" : page, handover ?? {}))
  /* On the "ready" page a new user has answered the questions of the Practice plan. */
  const [plan] = useState(() => (page === "ready" ? handover?.plan ?? startPlan("ready") : undefined));;
  const [notice, setNotice] = useState<Notice | undefined>(() => (handover?.message ? { id: 0, title: handover.message } : undefined));
  const show = (title: string, description?: string) => setNotice(current => ({ id: (current?.id ?? 0) + 1, title, description }));

  const update: HomeActions["update"] = change => setState(current => {
    const next = structuredClone(current);
    change(next);
    return next;
  });
  const openSkills = () => navigate(skillRoutes[state.page]);
  const home: HomeActions = {
    state,
    update,
    selectJob: index => update(draft => { draft.current = index; draft.waiting = false; refit(draft); }),
    preview: (screen, step) => {
      const check = screen === "The check" && step ? checkForStep(step) : undefined;
      if (screen === "The speaking practice" && step) navigate(skillRoutes[state.page], { state: { speak: { name: step, from: "Home" }, plan } satisfies Handover });
      else if (check) navigate(skillRoutes[state.page], { state: { check: { id: check.id, from: "Home" }, plan } satisfies Handover });
      else if (screen === "The Skills tab") openSkills();
      else show(screen, "This screen is not designed yet.");
    },
    notify: message => show(message),
    openCase: (next, details) => navigate(homeRoutes[next], { state: details }),
  };

  const openPlan = () => navigate(planRoutes[page], { state: plan ? { plan } satisfies Handover : undefined });

  return (
    <HomeContext value={home}>
      <PracticeShell tab="Home" overlay={assistant?.(home, plan)} onTab={tab => (tab === "Practice plan" ? openPlan() : tab === "Skills" ? openSkills() : home.preview(tab))}>
        {page === "new" || page === "ready" ? <NewUserHome plan={plan} openPlan={openPlan} /> : page === "none" ? <NoInterviewHome /> : <InterviewHome />}
      </PracticeShell>
      {notice && <div className="phh-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description={notice.description} duration={4000} onClose={() => setNotice(undefined)} /></div>}
    </HomeContext>
  );
}
