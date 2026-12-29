import type { Kind } from "../mail.types";

/** One small drawing per kind of email. Colours come from the kind's own tokens. */
export function KindArt({ kind }: { kind: Kind }) {
  const s = { fill: "var(--paper)", stroke: "var(--ink)", strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const line = { ...s, fill: "none" };
  return (
    <svg className="ci-art" viewBox="0 0 132 96" aria-hidden="true">
      <ellipse cx="68" cy="86" rx="48" ry="5" fill="var(--ink)" opacity=".1" />
      {kind === "interview" && <>
        <rect x="22" y="20" width="62" height="60" rx="9" {...s} /><path d="M22 29a9 9 0 0 1 9-9h44a9 9 0 0 1 9 9v7H22z" fill="var(--ink)" /><path d="M38 14v11M68 14v11" {...line} strokeWidth="3.5" />
        {[0, 1, 2, 3].map(i => <rect key={i} x={31 + (i % 4) * 12} y="45" width="8" height="8" rx="2.5" fill="var(--line)" />)}<rect x="31" y="60" width="8" height="8" rx="2.5" fill="var(--line)" /><rect x="41" y="57.5" width="13" height="13" rx="4" fill="var(--ink)" /><path d="m44.5 64 2.3 2.3 4-4.5" fill="none" stroke="var(--paper)" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M78 44h32a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8H98l-9 8v-8H78a8 8 0 0 1-8-8V52a8 8 0 0 1 8-8z" {...s} /><path d="M80 56h26M80 63h17" {...line} stroke="var(--line)" strokeWidth="3" />
      </>}
      {kind === "shortlisted" && <>
        <rect x="26" y="14" width="66" height="68" rx="9" {...s} />{[28, 46, 64].map((y, i) => <g key={y}><circle cx="40" cy={y} r="6" fill={i === 1 ? "var(--ink)" : "var(--line)"} /><path d={`M53 ${y}h${i === 1 ? 28 : 21}`} {...line} stroke={i === 1 ? "var(--ink)" : "var(--line)"} strokeWidth="4" /></g>)}<path d="m37.5 46 2 2 3.5-4" fill="none" stroke="var(--paper)" strokeWidth="1.8" strokeLinecap="round" />
        <path d="m104 34 4.5 9.2 10.2 1.5-7.4 7.1 1.8 10.1-9.1-4.8-9.1 4.8 1.7-10.1-7.3-7.1 10.2-1.500z" fill="var(--accent-yellow)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      </>}
      {kind === "opportunity" && <>
        <path d="M50 34v-7a7 7 0 0 1 7-7h18a7 7 0 0 1 7 7v7" {...line} strokeWidth="3" /><rect x="24" y="33" width="84" height="48" rx="10" {...s} /><path d="M24 43a10 10 0 0 1 10-10h64a10 10 0 0 1 10 10v6c-26 13-58 13-84 0z" fill="var(--line)" stroke="var(--ink)" strokeWidth="1.6" /><rect x="59" y="51" width="14" height="11" rx="3" fill="var(--ink)" />
        <path d="M108 10c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" fill="var(--accent-yellow)" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
      </>}
      {kind === "offer" && <>
        <path d="M22 40 66 14l44 26v34a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8z" fill="var(--line)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" /><rect x="36" y="8" width="60" height="58" rx="6" {...s} /><path d="M46 21h26M46 30h38M46 38h32" {...line} stroke="var(--line)" strokeWidth="3.5" /><path d="m22 42 44 27 44-27v32a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8z" {...s} />
        <circle cx="94" cy="26" r="11" fill="var(--accent-yellow)" stroke="var(--ink)" strokeWidth="1.6" /><path d="m89.5 26 3.2 3.2 5.8-6" {...line} strokeWidth="2" />
      </>}
      {kind === "received" && <>
        <path d="M10 70c18 4 22-14 38-10" {...line} stroke="var(--line)" strokeWidth="2.5" strokeDasharray="1 6" /><path d="M112 16 44 44l22 10 10 24z" {...s} /><path d="M112 16 66 54l-2 20 8-9" fill="var(--line)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      </>}
      {kind === "assessment" && <>
        <rect x="28" y="16" width="58" height="66" rx="9" {...s} /><rect x="43" y="10" width="28" height="13" rx="5" fill="var(--ink)" /><path d="M40 37h32M40 48h24M40 59h18" {...line} stroke="var(--line)" strokeWidth="4" />
        <circle cx="92" cy="58" r="21" {...s} /><path d="M92 58V37a21 21 0 0 1 21 21z" fill="var(--line)" /><circle cx="92" cy="58" r="21" {...line} /><path d="M92 46v12l8 5M88 32h8" {...line} strokeWidth="2.4" />
      </>}
      {kind === "question" && <>
        <rect x="16" y="22" width="48" height="40" rx="8" {...s} transform="rotate(-5 40 42)" /><rect x="72" y="22" width="48" height="40" rx="8" {...s} transform="rotate(5 96 42)" /><path d="M27 35h24M27 44h15M85 35h24M84 44h15" {...line} stroke="var(--line)" strokeWidth="3.5" />
        <circle cx="68" cy="62" r="19" fill="var(--ink)" /><path d="M62.5 57a5.7 5.7 0 1 1 8 5.2c-1.900.9-2.5 1.9-2.5 3.7" fill="none" stroke="var(--paper)" strokeWidth="2.8" strokeLinecap="round" /><circle cx="68" cy="71" r="1.9" fill="var(--paper)" />
      </>}
      {kind === "rejected" && <>
        <path d="M66 82V26M66 34H34l-10 9 10 9h32M66 50h30l10 9-10 9H66" {...s} fill="var(--line)" strokeWidth="1.8" /><path d="M66 82V22" {...line} strokeWidth="4" /><path d="M66 50h30l10 9-10 9H66z" {...s} /><path d="M75 59h16" {...line} stroke="var(--line)" strokeWidth="3" />
      </>}
    </svg>
  );
}
