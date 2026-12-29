import type { FaceStyle, Person } from "../../journey.types";
import { VoiceWave } from "../boss/BossArt";
import { InterviewerArt } from "../home/InterviewerArt";
import type { InterviewerLook } from "../home/InterviewerArt";
import { Portrait } from "../studio/Portrait";

const cartoons: Record<Person["look"], InterviewerLook> = { slate: "violet", forest: "rose", plum: "teal", sand: "amber", brick: "plum", navy: "navy" };

export function Face({ person, style }: { person: Person; style: FaceStyle }) {
  if (style === "cartoon") return <div className="ivj-face ivj-cartoon" data-look={person.look}><InterviewerArt look={cartoons[person.look]} /></div>;
  if (style === "initials") return <div className="ivj-face ivj-initials" data-look={person.look} aria-hidden="true">{person.name.replace("Dr ", "").split(" ").map(part => part[0]).join("")}</div>;
  if (style === "voice") return <div className="ivj-face ivj-voice"><VoiceWave /></div>;
  return <div className="ivj-face"><Portrait look={person.look} /></div>;
}
