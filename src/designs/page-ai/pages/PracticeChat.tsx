import { CalendarDays, Layers, MessagesSquare } from "lucide-react";
import type { ComponentProps } from "react";
import { stepScreen } from "../../practice-hub/data/plan";
import { MyPlanPage } from "../../practice-hub/pages/MyPlanPage";
import type { PlanAssistantApi } from "../../practice-hub/pages/MyPlanPage";
import { PracticeHomePage } from "../../practice-hub/pages/PracticeHomePage";
import { SkillsPage } from "../../practice-hub/pages/SkillsPage";
import type { Reply } from "../page-chat";
import { freeDayTitle, freeToday, homeTopic, planTopic, skillsTopic, stepOf, stepsToday } from "../practice-chat";
import { ChangeCard, RowList } from "./ChatCards";
import { PageChat } from "./PageChat";
import { PageWithChat } from "./PageWithChat";

const back = { title: "Keep going next to your practice", label: "Continue in Practice Hub" };

/** The chat follows the chosen interview. Another one starts a new conversation. */
export function PracticeHomeChatPage({ page }: ComponentProps<typeof PracticeHomePage>) {
  return <PageWithChat {...back}>{frame => <PracticeHomePage page={page} assistant={(home, plan) => <PageChat {...frame} key={home.state.current} Icon={MessagesSquare} topic={homeTopic(home, plan)}
    renderExtra={({ rows }) => rows && <RowList rows={rows} onPick={id => {
      const { kind, name } = stepOf(id);
      if (kind in stepScreen) home.preview(stepScreen[kind], name);
      else home.preview("The Skills tab");
    }} />} />} />}</PageWithChat>;
}

function MoveCard({ move, api: { state, replan, lastChange } }: { move: NonNullable<Reply["move"]>; api: PlanAssistantApi }) {
  const undo = lastChange?.title === freeDayTitle ? lastChange.undo : undefined;
  return <ChangeCard before={move.before} after={move.after.join("\n")} applied={!!undo || !stepsToday(state).length} canApply applyLabel="Move these steps" doneLabel="Your plan is updated" staleLabel=""
    onApply={() => replan(freeDayTitle, "Your steps moved to days that still fit.", freeToday)} onUndo={undo} />;
}

export function PlanChatPage({ page }: ComponentProps<typeof MyPlanPage>) {
  return <PageWithChat {...back}>{frame => <MyPlanPage page={page} assistant={api => <PageChat {...frame} Icon={CalendarDays} topic={planTopic(api)} renderExtra={({ move }) => move && <MoveCard move={move} api={api} />} />} />}</PageWithChat>;
}

export function SkillsChatPage({ page, start }: Pick<ComponentProps<typeof SkillsPage>, "page" | "start">) {
  return <PageWithChat {...back}>{frame => <SkillsPage page={page} start={start} assistant={api => <PageChat {...frame} key={api.home.state.current} Icon={Layers} topic={skillsTopic(api)}
    renderExtra={({ rows }) => rows && <RowList rows={rows} onPick={id => (/^\d+$/.test(id) ? api.openExample(Number(id)) : api.openSkill(id.split(":")[0]))} />} />} />}</PageWithChat>;
}
