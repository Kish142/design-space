import { useId } from "react";
import type { PortraitLook } from "../../studio.types";

type Pair = [light: string, dark: string];
const glasses: PortraitLook[] = ["sand", "navy"];
const looks: Record<PortraitLook, { room: Pair; suit: Pair; skin: Pair; hair: Pair; cut: "up" | "long" | "short" }> = {
  sand: { room: ["#EFE9DC", "#CDBFA4"], suit: ["#4B5A52", "#2A3630"], skin: ["#F0C6A2", "#C9936C"], hair: ["#8A6442", "#4E3520"], cut: "short" },
  brick: { room: ["#EBDDD8", "#C6A9A0"], suit: ["#6B2F35", "#3F181D"], skin: ["#C68B65", "#8F5B3D"], hair: ["#231915", "#0E0907"], cut: "up" },
  navy: { room: ["#DDE3EC", "#A9B6CB"], suit: ["#1F2F52", "#0F1A33"], skin: ["#F2CDB0", "#CC9C7C"], hair: ["#6E6A66", "#3D3A37"], cut: "long" },
  slate: { room: ["#DCE6EA", "#9DB4BC"], suit: ["#2C4A57", "#16303B"], skin: ["#E9BE9B", "#C08C68"], hair: ["#4A342B", "#241814"], cut: "up" },
  forest: { room: ["#E9E1D6", "#BFAE98"], suit: ["#0B5B46", "#033D2E"], skin: ["#D9A27C", "#A86F4C"], hair: ["#2E2320", "#120D0B"], cut: "long" },
  plum: { room: ["#DAD9E6", "#A09FBC"], suit: ["#3D3A5C", "#211F38"], skin: ["#B57F5B", "#7D5237"], hair: ["#1E1917", "#0B0908"], cut: "short" },
};
const face = "M129 88c0-26 13-42 31-42s31 16 31 42c0 27-15 47-31 47s-31-20-31-47z";
const fringe = {
  up: "M127 90c-4-32 12-50 33-50s37 18 33 50c-4-18-12-28-24-32-14 8-32 10-42 32z",
  long: "M127 96c-4-36 12-54 33-54s37 18 33 54c-3-20-12-32-26-38-8 14-24 24-40 38z",
  short: "M128 84c-5-30 10-46 33-46 22 0 37 15 31 46-2-10-5-16-9-20-14 3-32 3-45-1-6 5-8 12-10 21z",
};

/** An illustrated, fictional interviewer in an office, framed like a video call. */
export function Portrait({ look, bare = false }: { look: PortraitLook; bare?: boolean }) {
  const id = useId().replace(/:/g, "");
  const { room, suit, skin, hair, cut } = looks[look];
  const gradients: [string, Pair][] = [["room", room], ["suit", suit], ["skin", skin], ["hair", hair]];
  const paint = (name: string) => `url(#${name}-${id})`;
  return (
    <svg className="st-portrait" viewBox="0 0 320 220" preserveAspectRatio="xMidYMax meet" fill="none" aria-hidden="true">
      <defs>
        {gradients.map(([name, [light, dark]]) => <linearGradient key={name} id={`${name}-${id}`} x1="0" y1="0" x2="1" y2=".7"><stop offset={name === "skin" ? ".25" : "0"} stopColor={light} /><stop offset="1" stopColor={dark} /></linearGradient>)}
        <filter id={`blur-${id}`}><feGaussianBlur stdDeviation="7" /></filter>
        <filter id={`shade-${id}`}><feGaussianBlur stdDeviation="3" /></filter>
        <clipPath id={`face-${id}`}><path d={face} /></clipPath>
      </defs>
      {!bare && <>
      <rect x="-600" y="-400" width="1520" height="1020" fill={paint("room")} />
      <g filter={paint("blur")} fill="#fff" opacity=".5"><path d="M22-10h46v150H22zM78-10h46v150H78zM250 30h60v8h-60zM250 70h60v8h-60z" /></g>
      </>}
      {cut === "long" && <path d="M118 92c-2-38 16-58 42-58s44 20 42 58c-1 26 4 44 8 58H110c4-14 9-32 8-58z" fill={paint("hair")} />}
      {cut === "up" && <ellipse cx="160" cy="36" rx="17" ry="12" fill={paint("hair")} />}
      <path d="M62 220c3-46 30-64 72-72h52c42 8 69 26 72 72z" fill={paint("suit")} />
      <path d="M141 120h38v32l-19 20-19-20z" fill={paint("skin")} /><path d="M141 128c10 12 28 12 38 0v10c-10 12-28 12-38 0z" fill="#000" opacity=".16" />
      <path d="M136 146l24 40 24-40 8 6-32 68-32-68z" fill="#F9F7F2" />
      <path d="M134 147l-16 10 10 24-8 6 34 33h6zM186 147l16 10-10 24 8 6-34 33h-6z" fill={paint("suit")} stroke="#fff" strokeOpacity=".14" />
      {cut === "short" && <><path d="M155 184h10l4 36h-18z" fill="#274B5C" /><path d="M153 176h14l-3 10h-8z" fill="#315C70" /></>}
      <path d={face} fill={paint("skin")} />
      <g clipPath={paint("face")} strokeLinecap="round">
        <path d="M166 40c30 20 22 70-8 100h40V40z" fill="#000" opacity=".1" filter={paint("shade")} />
        <path d="M138 81c6-4 12-4 17-1M165 80c5-3 11-3 17 1" stroke={hair[1]} strokeWidth="2.6" opacity=".75" />
        <path d="M141.5 90.5c3.5-3.4 8.5-3.4 12 0-3.5 2-8.5 2-12 0zM166.5 90.5c3.5-3.4 8.5-3.4 12 0-3.5 2-8.5 2-12 0z" fill="#F1E8E2" />
        <circle cx="147.8" cy="89.9" r="2.3" fill="#2A1C16" /><circle cx="172.8" cy="89.9" r="2.3" fill="#2A1C16" />
        <path d="M141 90.2c3.8-3.7 9-3.7 13 0M166 90.2c3.8-3.7 9-3.7 13 0" stroke="#231815" strokeWidth="1.3" />
        <path d="M161 90c1 8 4 11 3 15-2 2-5 2-7 1" stroke={skin[1]} strokeWidth="2" /><path d="M150 116c6 3.5 14 3.5 20 0" stroke="#84463A" strokeWidth="2.5" />
      </g>
      <path d={fringe[cut]} fill={paint("hair")} />
      {glasses.includes(look) && <g stroke="#2B2B30" strokeWidth="1.6"><rect x="138" y="83.5" width="18" height="13" rx="6" /><rect x="164" y="83.5" width="18" height="13" rx="6" /><path d="M156 88q4-3 8 0" /></g>}
    </svg>
  );
}
