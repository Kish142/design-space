import { useEffect, useState } from "react";
import type { CharacterAction, CharacterLook } from "../../studio.types";
import { frameUrl, loops, still } from "./character-frames";
import type { Frame } from "./character-frames";
import "./character.css";

/** A rendered AI character that asks, listens, thinks and reacts. Without an action it stays still and smiles. */
export function Character({ look, action, bare = false }: { look: CharacterLook; action?: CharacterAction; bare?: boolean }) {
  const [step, setStep] = useState(0);
  const loop = action ? loops[action] : undefined;
  const calm = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const moving = Boolean(loop) && !calm;

  useEffect(() => {
    if (!loop || calm) return;
    const timer = window.setTimeout(() => setStep(value => value + 1), loop[step % loop.length][1]);
    return () => window.clearTimeout(timer);
  }, [loop, step, calm]);

  const current: Frame = !action ? "smile" : moving && loop ? loop[step % loop.length][0] : still[action];
  const frames = action ? [...new Set([...loops[action].map(([frame]) => frame), still[action]])] : (["smile"] as Frame[]);
  return <span className="st-portrait chr" data-look={look} data-bare={bare} aria-hidden="true">{frames.map(frame => <img key={frame} src={frameUrl(look, frame)} alt="" draggable={false} data-on={frame === current} />)}</span>;
}
