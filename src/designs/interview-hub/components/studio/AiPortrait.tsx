import { useId } from "react";
import type { ReactNode } from "react";
import type { AiLook } from "../../studio.types";

const glow: Record<AiLook, [light: string, deep: string]> = {
  orbit: ["#C9B4FF", "#6D40CB"], pulse: ["#FFB3BC", "#B32D3A"], prism: ["#A9D3FF", "#1F659A"],
  echo: ["#FFD58A", "#A5660F"], atlas: ["#9FE3C4", "#0B6B4F"], calm: ["#A4EEE4", "#0A7C72"],
};
const bars = [14, 30, 52, 38, 62, 34, 48, 22, 12];
/** The light inside the head shows how the character asks. Drawn around 160,86. */
const signal: Record<AiLook, ReactNode> = {
  orbit: <><ellipse cx="160" cy="86" rx="30" ry="11" transform="rotate(-28 160 86)" /><ellipse cx="160" cy="86" rx="30" ry="11" transform="rotate(32 160 86)" /><ellipse cx="160" cy="86" rx="30" ry="11" transform="rotate(90 160 86)" /><circle cx="160" cy="86" r="6" fill="currentColor" /></>,
  pulse: <g strokeWidth="4">{bars.map((height, index) => <path key={index} d={`M${132 + index * 7} ${86 - height / 2}v${height}`} />)}</g>,
  prism: <><path d="M160 58l26 46h-52z" /><path d="M160 58v46M134 104l39-23M186 104l-39-23" opacity=".6" /></>,
  echo: <>{[7, 16, 25, 34].map((radius, index) => <circle key={radius} cx="160" cy="86" r={radius} opacity={1 - index * .22} />)}</>,
  atlas: <><circle cx="160" cy="86" r="29" /><ellipse cx="160" cy="86" rx="13" ry="29" /><path d="M131 86h58M135 71h50M135 101h50" /><circle cx="173" cy="71" r="4.5" fill="currentColor" /><circle cx="147" cy="101" r="4.5" fill="currentColor" /></>,
  calm: <g strokeWidth="3.5">{[70, 82, 94, 106].map((y, index) => <path key={y} d={`M126 ${y}c11-9 23-9 34 0s23 9 34 0`} opacity={1 - index * .2} />)}</g>,
};

/** An AI character: a glass head with no face, so nobody mistakes it for a person. */
export function AiPortrait({ look, bare }: { look: AiLook; bare: boolean }) {
  const id = useId().replace(/:/g, "");
  const [light, deep] = glow[look];
  const paint = (name: string) => `url(#${name}-${id})`;
  return (
    <svg className="st-portrait st-ai" viewBox="0 0 320 220" preserveAspectRatio="xMidYMax meet" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`room-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#24363F" /><stop offset="1" stopColor="#0F1C22" /></linearGradient>
        <linearGradient id={`body-${id}`} x1="0" y1="0" x2="1" y2=".8"><stop stopColor="#40545E" /><stop offset="1" stopColor="#16242B" /></linearGradient>
        <linearGradient id={`head-${id}`} x1=".1" y1="0" x2=".9" y2="1"><stop stopColor="#33454E" /><stop offset=".55" stopColor="#14222A" /><stop offset="1" stopColor={deep} /></linearGradient>
        <radialGradient id={`core-${id}`}><stop stopColor={light} stopOpacity=".5" /><stop offset="1" stopColor={light} stopOpacity="0" /></radialGradient>
      </defs>
      {!bare && <><rect x="-600" y="-400" width="1520" height="1020" fill={paint("room")} /><circle cx="160" cy="90" r="130" fill={paint("core")} opacity=".5" /></>}
      <path d="M62 220c3-46 30-62 70-70h56c40 8 67 24 70 70z" fill={paint("body")} />
      <path d="M144 122h32v26c0 8-32 8-32 0z" fill="#101C22" /><path d="M144 134c9 5 23 5 32 0" stroke={light} strokeWidth="2" opacity=".7" />
      <path d="M126 152c12 18 56 18 68 0" stroke={light} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M96 172c14 8 26 26 30 48M224 172c-14 8-26 26-30 48" stroke="#fff" strokeOpacity=".12" strokeWidth="2" />
      <path d="M160 34c27 0 42 19 42 48 0 32-17 53-42 53s-42-21-42-53c0-29 15-48 42-48z" fill={paint("head")} stroke={light} strokeOpacity=".55" strokeWidth="1.5" />
      <circle cx="160" cy="86" r="40" fill={paint("core")} />
      <g className="st-ai-signal" stroke="currentColor" color={light} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{signal[look]}</g>
      <path d="M130 62c5-12 14-19 26-20" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
