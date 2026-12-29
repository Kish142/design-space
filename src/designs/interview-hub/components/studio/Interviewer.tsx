import { useContext } from "react";
import { InterviewerStyleContext } from "../../interviewer-style";
import type { InterviewerStyle } from "../../interviewer-style";
import type { PortraitLook } from "../../studio.types";
import { InterviewerArt } from "../home/InterviewerArt";
import type { InterviewerLook } from "../home/InterviewerArt";
import { Portrait } from "./Portrait";
import { Choice } from "./StudioParts";

const cartoons: Record<PortraitLook, InterviewerLook> = { slate: "violet", forest: "rose", plum: "teal", sand: "amber", brick: "plum", navy: "navy" };

/** A fictional interviewer, drawn in the style the user chose. */
export function Interviewer({ look }: { look: PortraitLook }) {
  const { style } = useContext(InterviewerStyleContext);
  if (style === "professional") return <Portrait look={look} />;
  return <div className="st-portrait st-cartoon" data-look={look}><InterviewerArt look={cartoons[look]} /></div>;
}

export function StyleChoice() {
  const { style, choosable, setStyle } = useContext(InterviewerStyleContext);
  if (!choosable) return null;
  return <Choice<InterviewerStyle> label="Interviewer style" value={style} onChange={setStyle} options={[{ id: "professional", label: "Professional" }, { id: "cartoon", label: "Cartoon" }]} />;
}
