import type { FaceStyle, Person } from "../../journey.types";
import { VoiceWave } from "../boss/BossArt";
import { InterviewerArt } from "../home/InterviewerArt";
import { cartoons, isAi } from "./face-data";
import { Portrait } from "../studio/Portrait";

export function Face({ person, style }: { person: Person; style: FaceStyle }) {
  if (style === "cartoon" && !isAi(person.look)) return <div className="ivj-face ivj-cartoon" data-look={person.look}><InterviewerArt look={cartoons[person.look]} /></div>;
  if (style === "initials") return <div className="ivj-face ivj-initials" data-look={person.look} aria-hidden="true">{person.name.replace("Dr ", "").split(" ").map(part => part[0]).join("")}</div>;
  if (style === "voice") return <div className="ivj-face ivj-voice"><VoiceWave /></div>;
  return <div className="ivj-face"><Portrait look={person.look} /></div>;
}
