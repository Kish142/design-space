import { BookOpen, BriefcaseBusiness, MessagesSquare, Puzzle, Scale, Target } from "lucide-react";
import type { AreaId } from "../../prep.types";

/** One icon for each skill, the same on every page. */
export const skillIcons: Record<AreaId, typeof BookOpen> = { knowledge: BookOpen, problem: Puzzle, communication: MessagesSquare, experience: BriefcaseBusiness, judgment: Scale, role: Target };
export const inSentence = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
