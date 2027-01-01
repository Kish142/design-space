import type { JourneyView } from "../../journey.types";
import { todayIso } from "../../journey-data";
import { areaLabels } from "../../prep-data";
import type { AreaId, PrepArea } from "../../prep.types";
import { inSentence } from "./skill-icons";

/** Where a task goes: one skill to practise, a page, or a rehearsal of the round. */
export type DayTask = { title: string; note: string; minutes: number; skill?: AreaId; view?: JourneyView; rehearse?: boolean };
export type PlanDay = { id: string; day: string; date: string; task?: DayTask; free?: number; interview?: boolean };

const dayAt = (offset: number) => new Date(Date.parse(todayIso) + offset * 86_400_000);
const name = (offset: number) => offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : dayAt(offset).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
const date = (offset: number) => dayAt(offset).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** One short task for each day until the round. The weakest skill comes first, and the last day is a rehearsal. */
export function planDays(days: number, areas: PrepArea[], gap?: string): PlanDay[] {
  const weak = [...areas].filter(area => area.level < 3).sort((a, b) => a.level - b.level).map(area => ({ title: `Practise ${inSentence(areaLabels[area.id])}`, note: area.checks, minutes: 10, skill: area.id }));
  const story = gap ? [{ title: "Write a story", note: gap, minutes: 5, view: "stories" as const }] : [];
  const tasks: DayTask[] = [...weak.slice(0, 1), ...story, ...weak.slice(1), { title: "Read the job description", note: "Match it to your proof", minutes: 5, view: "intelligence" }];
  const rehearsal: DayTask = { title: "Rehearse the round", note: "Say every answer out loud", minutes: 20, rehearse: true };
  // A long wait shows the first days, one gap and the last two days.
  const offsets = days <= 5 ? Array.from({ length: days }, (_, index) => index) : [0, 1, 2, days - 1];
  const list: PlanDay[] = offsets.map((offset, index) => ({ id: `day-${offset}`, day: name(offset), date: date(offset), task: index === offsets.length - 1 ? rehearsal : tasks[index % tasks.length] }));
  if (days > 5) list.splice(3, 0, { id: "free", day: `${days - 4} more days`, date: "", free: days - 4 });
  return [...list, { id: "interview", day: days === 0 ? "Today" : name(days), date: date(days), interview: true }];
}
