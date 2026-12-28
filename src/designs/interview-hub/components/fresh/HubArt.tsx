import { useId } from "react";
import type { PracticeType } from "../../hub.types";

export type HubArtKind = PracticeType | "calendar" | "resume" | "target" | "defence" | "scenario";

const tones: Record<HubArtKind, [strong: string, mid: string, soft: string]> = {
  mcq: ["var(--violet-100)", "var(--violet-200)", "var(--violet-300)"],
  written: ["var(--info)", "var(--info-200)", "var(--info-300)"],
  interview: ["var(--teal-100)", "var(--teal-200)", "var(--teal-300)"],
  coding: ["var(--warning)", "var(--warning-200)", "var(--warning-300)"],
  calendar: ["var(--warning)", "var(--warning-200)", "var(--warning-300)"],
  resume: ["var(--primary)", "var(--primary-200)", "var(--primary-300)"],
  target: ["var(--error)", "var(--error-200)", "var(--error-300)"],
  defence: ["var(--primary)", "var(--primary-200)", "var(--primary-300)"],
  scenario: ["var(--error)", "var(--error-200)", "var(--error-300)"],
};

/** Decorative illustrations in the same style as the Ask ResKit topic art. */
export function HubArt({ kind, className }: { kind: HubArtKind; className?: string }) {
  const id = useId().replace(/:/g, "");
  const [strong, mid, soft] = tones[kind];
  const fill = `url(#fill-${id})`;
  return (
    <svg className={className} viewBox="0 0 140 96" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={mid} /><stop offset="1" stopColor={strong} /></linearGradient>
        <radialGradient id={`halo-${id}`}><stop stopColor={soft} /><stop offset="1" stopColor={soft} stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="70" cy="50" rx="66" ry="46" fill={`url(#halo-${id})`} />
      {kind === "mcq" && <>
        <rect x="30" y="16" width="62" height="66" rx="10" fill="#fff" stroke={mid} strokeWidth="1.6" transform="rotate(-7 61 49)" />
        <rect x="42" y="13" width="66" height="70" rx="11" fill="#fff" stroke={mid} strokeWidth="1.6" />
        <rect x="51" y="22" width="34" height="5" rx="2.5" fill={mid} />
        <rect x="49" y="34" width="52" height="12" rx="6" fill={soft} /><circle cx="56" cy="40" r="3" fill="#fff" stroke={mid} strokeWidth="1.4" /><path d="M64 40h26" stroke={mid} strokeWidth="2.6" strokeLinecap="round" />
        <rect x="45" y="49" width="66" height="15" rx="7.5" fill={fill} /><circle cx="54" cy="56.5" r="4.5" fill="#fff" /><path d="M52 56.5l1.5 1.7 3-3.4" stroke={strong} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M64 56.5h34" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="56" cy="73" r="3" stroke={mid} strokeWidth="1.4" /><path d="M64 73h20" stroke={mid} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M119 22l2.5 5.5 5.5 2.5-5.5 2.5L119 38l-2.5-5.5L111 30l5.5-2.5z" fill={strong} />
      </>}
      {kind === "written" && <>
        <rect x="34" y="12" width="60" height="72" rx="9" fill="#fff" stroke={mid} strokeWidth="1.6" transform="rotate(-5 64 48)" />
        <g stroke={mid} strokeWidth="2.8" strokeLinecap="round" transform="rotate(-5 64 48)"><path d="M44 27h26" stroke={strong} /><path d="M44 38h40M44 47h36M44 56h40M44 65h20" /></g>
        <path d="M80 70l28-38 10 7-28 38-13 5z" fill={fill} /><path d="M108 32l4-5 10 7-4 5z" fill={strong} /><path d="M80 70l-3 12 13-5z" fill="#fff" stroke={strong} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M22 26l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2z" fill={strong} /><circle cx="120" cy="72" r="3.5" fill={mid} />
      </>}
      {kind === "interview" && <>
        <rect x="24" y="14" width="78" height="56" rx="10" fill="#fff" stroke={mid} strokeWidth="1.6" /><path d="M54 80h18M63 70v10" stroke={mid} strokeWidth="3" strokeLinecap="round" />
        <circle cx="63" cy="35" r="10" fill={fill} /><path d="M42 69c0-12 9-20 21-20s21 8 21 20z" fill={fill} /><path d="M58 50l5 7 5-7" fill="#fff" />
        <path d="M92 28h30a7 7 0 017 7v14a7 7 0 01-7 7h-16l-8 7v-7h-6a7 7 0 01-7-7V35a7 7 0 017-7z" fill={strong} /><g fill="#fff"><circle cx="97" cy="42" r="2.6" /><circle cx="107" cy="42" r="2.6" /><circle cx="117" cy="42" r="2.6" /></g>
        <circle cx="33" cy="23" r="3" fill="var(--error)" /><path d="M14 58l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z" fill={strong} />
      </>}
      {kind === "coding" && <>
        <rect x="24" y="14" width="88" height="62" rx="10" fill="#fff" stroke={mid} strokeWidth="1.6" /><path d="M24 27h88" stroke={mid} strokeWidth="1.6" />
        <circle cx="33" cy="20.5" r="2.3" fill="var(--error)" /><circle cx="41" cy="20.5" r="2.3" fill="var(--warning)" /><circle cx="49" cy="20.5" r="2.3" fill="var(--success)" />
        <path d="M56 40L44 51l12 11M80 40l12 11-12 11" stroke={fill} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M72 36l-8 30" stroke={strong} strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="112" cy="72" r="12" fill="var(--success)" stroke="#fff" strokeWidth="3" /><path d="M107 72l3.5 4 6.5-7.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </>}
      {kind === "defence" && <>
        <rect x="34" y="12" width="60" height="72" rx="9" fill="#fff" stroke={mid} strokeWidth="1.6" />
        <circle cx="47" cy="27" r="6" fill={soft} stroke={mid} strokeWidth="1.4" /><path d="M59 24h24M59 31h16" stroke={mid} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="42" y="42" width="44" height="9" rx="4.5" fill="#FFE3A6" /><path d="M43 61h42M43 71h28" stroke={mid} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M101 40l19 7v13c0 12-8 20-19 24-11-4-19-12-19-24V47z" fill={fill} stroke="#fff" strokeWidth="3" /><path d="M93 62l6 6 11-12" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </>}
      {kind === "scenario" && <>
        <path d="M22 18h52a9 9 0 019 9v20a9 9 0 01-9 9H42l-13 11V56h-7a9 9 0 01-9-9V27a9 9 0 019-9z" fill="#fff" stroke={mid} strokeWidth="1.6" />
        <path d="M27 31h40M27 42h26" stroke={mid} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M70 40h46a9 9 0 019 9v18a9 9 0 01-9 9h-6v11L97 76H70a9 9 0 01-9-9V49a9 9 0 019-9z" fill={fill} stroke="#fff" strokeWidth="3" />
        <g fill="#fff"><circle cx="79" cy="58" r="3" /><circle cx="93" cy="58" r="3" /><circle cx="107" cy="58" r="3" /></g>
        <path d="M112 12l2.5 5.5 5.5 2.5-5.5 2.5L112 28l-2.5-5.5L104 20l5.5-2.5z" fill={strong} />
      </>}
      {kind === "calendar" && <>
        <rect x="36" y="18" width="68" height="62" rx="11" fill="#fff" stroke={mid} strokeWidth="1.6" /><path d="M36 38V29a11 11 0 0111-11h46a11 11 0 0111 11v9z" fill={fill} />
        <path d="M54 12v12M86 12v12" stroke={strong} strokeWidth="3.4" strokeLinecap="round" /><g fill={mid}><circle cx="52" cy="50" r="3.6" /><circle cx="66" cy="50" r="3.6" /><circle cx="80" cy="50" r="3.6" /><circle cx="52" cy="65" r="3.6" /></g>
        <circle cx="88" cy="66" r="11" fill={strong} stroke="#fff" strokeWidth="2.5" /><path d="M88 60v6l4 3" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      </>}
      {kind === "resume" && <>
        <circle cx="70" cy="48" r="31" stroke={mid} strokeWidth="7" opacity=".45" /><path d="M70 17a31 31 0 11-29.5 21.5" stroke={fill} strokeWidth="7" strokeLinecap="round" />
        <circle cx="70" cy="48" r="19" fill="#fff" stroke={mid} strokeWidth="1.4" /><path d="M65 39.5l13 8.5-13 8.5z" fill={strong} stroke={strong} strokeWidth="2.5" strokeLinejoin="round" />
      </>}
      {kind === "target" && <>
        <circle cx="66" cy="50" r="33" fill="#fff" stroke={mid} strokeWidth="1.6" /><circle cx="66" cy="50" r="22" fill={soft} stroke={mid} strokeWidth="1.6" /><circle cx="66" cy="50" r="11" fill={fill} />
        <path d="M66 50l36-32" stroke={strong} strokeWidth="3.4" strokeLinecap="round" /><path d="M96 23l2-12 8 5 9 1-9 9-9 1z" fill={strong} />
      </>}
    </svg>
  );
}
