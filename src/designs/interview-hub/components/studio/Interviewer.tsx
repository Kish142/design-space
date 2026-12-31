import { useContext } from "react";
import { InterviewerStyleContext } from "../../interviewer-style";
import type { InterviewerStyle } from "../../interviewer-style";
import type { CharacterAction, PortraitLook } from "../../studio.types";
import { InterviewerArt } from "../home/InterviewerArt";
import { cartoons, isAi } from "../journey/face-data";
import { Portrait } from "./Portrait";
import { Choice } from "./StudioParts";

/** A fictional interviewer, drawn in the style the user chose. */
export function Interviewer({ look, name = "", action }: { look: PortraitLook; name?: string; action?: CharacterAction }) {
  const { style } = useContext(InterviewerStyleContext);
  if (style === "monogram") return <div className="st-portrait st-monogram" data-look={look}><span aria-hidden="true">{name.replace("Dr ", "").split(" ").map(part => part[0]).join("")}</span></div>;
  if (style === "professional" || isAi(look)) return <Portrait look={look} action={action} />;
  return <div className="st-portrait st-cartoon" data-look={look}><InterviewerArt look={cartoons[look]} /></div>;
}

export function StyleChoice() {
  const { style, choosable, setStyle } = useContext(InterviewerStyleContext);
  if (!choosable) return null;
  return <Choice<InterviewerStyle> label="Interviewer style" value={style} onChange={setStyle} options={[{ id: "professional", label: "Professional" }, { id: "cartoon", label: "Cartoon" }]} />;
}
