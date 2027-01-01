import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { HomeContext } from "../components/home-context";
import type { HomeActions } from "../components/home-context";
import { InterviewHome } from "../components/InterviewHome";
import { NewUserHome, NoInterviewHome } from "../components/PracticeHome";
import { PracticeShell } from "../components/PracticeShell";
import { startHome } from "../data/home-state";
import type { Handover, HomeCase } from "../data/home-state";
import { refit } from "../data/topic-sets";
import "./practice-home.css";

const routes: Record<HomeCase, string> = {
  new: "home-new-user",
  none: "home-no-interview",
  soon: "home-interview-soon",
  today: "home-interview-today",
  after: "home-after-interview",
};

type Notice = { id: number; title: string; description?: string };

/** Practice Hub home for one kind of user. Everything is sample data, and nothing is recorded, sent or saved. */
export function PracticeHomePage({ page }: { page: HomeCase }) {
  const navigate = useNavigate();
  const handover = useLocation().state as Handover | null;
  const [state, setState] = useState(() => startHome(page, handover ?? {}));
  const [notice, setNotice] = useState<Notice | undefined>(() => (handover?.message ? { id: 0, title: handover.message } : undefined));
  const show = (title: string, description?: string) => setNotice(current => ({ id: (current?.id ?? 0) + 1, title, description }));

  const update: HomeActions["update"] = change => setState(current => {
    const next = structuredClone(current);
    change(next);
    return next;
  });
  const home: HomeActions = {
    state,
    update,
    selectJob: index => update(draft => { draft.current = index; draft.waiting = false; refit(draft); }),
    preview: screen => show(screen, "This screen is not designed yet."),
    notify: message => show(message),
    openCase: (next, details) => navigate(`/designs/practice-hub/${routes[next]}`, { state: details }),
  };

  return (
    <HomeContext value={home}>
      <PracticeShell tab="Home" onTab={home.preview}>
        {page === "new" ? <NewUserHome /> : page === "none" ? <NoInterviewHome /> : <InterviewHome />}
      </PracticeShell>
      {notice && <div className="phh-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description={notice.description} duration={4000} onClose={() => setNotice(undefined)} /></div>}
    </HomeContext>
  );
}
