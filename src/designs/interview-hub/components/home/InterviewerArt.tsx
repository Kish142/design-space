import { useId } from "react";

export type InterviewerLook = "rose" | "teal" | "violet" | "amber" | "plum" | "navy";

type Shape = "rose" | "teal" | "violet";
const looks: Record<InterviewerLook, { shirt: [string, string]; skin: string; neck: string; hair: string; shape?: Shape; glasses?: boolean }> = {
  amber: { shirt: ["#E9B45A", "#A86F1C"], skin: "#F0C6A2", neck: "#D9A880", hair: "#8A6442", shape: "teal", glasses: true },
  plum: { shirt: ["#A4506A", "#5E2338"], skin: "#B57F5B", neck: "#A26E4C", hair: "#1E1613", shape: "violet" },
  navy: { shirt: ["#4A6496", "#1F2F52"], skin: "#F2CDB0", neck: "#DDB396", hair: "#77726D", shape: "rose", glasses: true },
  rose: { shirt: ["#EE8FA2", "#C2506A"], skin: "#EDBB94", neck: "#D9A07A", hair: "#3B2A24" },
  teal: { shirt: ["#2FA897", "#065F57"], skin: "#C98F68", neck: "#B57C57", hair: "#221A17" },
  violet: { shirt: ["#9B7BEA", "#55309F"], skin: "#F4C9A8", neck: "#E0AF8B", hair: "#8A5A3B" },
};

/** A fictional interviewer seated behind the table. */
export function InterviewerArt({ look }: { look: InterviewerLook }) {
  const id = useId().replace(/:/g, "");
  const { shirt, skin, neck, hair, shape = look as Shape, glasses = shape === "violet" && look === "violet" } = looks[look];
  return (
    <svg viewBox="0 0 160 150" fill="none" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor={shirt[0]} /><stop offset="1" stopColor={shirt[1]} /></linearGradient></defs>
      {shape === "rose" && <path d="M44 70c0-35 16-52 36-52s36 17 36 52v40H44z" fill={hair} />}
      <path d="M18 150c2-37 27-54 62-54s60 17 62 54z" fill={`url(#${id})`} />
      <path d="M68 80h24v22c0 7-5 11-12 11s-12-4-12-11z" fill={neck} />
      <path d="M62 98l18 22 18-22-7-6H69z" fill="#fff" />
      {shape === "teal" && <path d="M76 104h8l4 24-8 10-8-10z" fill="#F2C14E" />}
      <ellipse cx="80" cy="62" rx="27" ry="30" fill={skin} />
      {shape === "rose" && <path d="M52 62c0-26 14-36 28-36s27 9 28 34c-14-2-24-10-28-19-5 10-14 18-28 21z" fill={hair} />}
      {shape === "teal" && <path d="M52 56c-3-26 14-36 29-36 16 0 30 10 27 36-4-10-8-15-14-17-11 5-22 5-30 3-7 2-10 6-12 14z" fill={hair} />}
      {shape === "violet" && <><path d="M52 58c-4-24 11-37 29-37s31 12 27 37c-3-13-10-19-19-21-12 7-27 6-37 21z" fill={hair} /><circle cx="80" cy="22" r="11" fill={hair} /></>}
      <g fill="#2C211D"><circle cx="70" cy="64" r="2.6" /><circle cx="90" cy="64" r="2.6" /></g>
      {glasses && <g stroke="#3B2A6B" strokeWidth="2"><circle cx="70" cy="64" r="8" /><circle cx="90" cy="64" r="8" /><path d="M78 64h4" /></g>}
      <path d="M72 77c4 4.5 12 4.5 16 0" stroke="#8A4B35" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
