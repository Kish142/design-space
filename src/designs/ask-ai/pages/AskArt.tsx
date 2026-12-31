import { useId } from "react";

/* Hand-drawn style illustrations for Ask ResKit · Aurora (Design D). Pure SVG, token colours only. */
export type ArtKind = "explore" | "write" | "learn" | "code" | "ideas" | "career" | "recent" | "spark" | "interview" | "voice" | "empty" | "search" | "history" | "projects" | "prompts" | "documents";
const palette: Record<ArtKind, [string, string, string]> = {
  explore: ["var(--teal-100)", "var(--teal-200)", "var(--teal-300)"],
  write: ["var(--warning)", "var(--warning-200)", "var(--warning-300)"],
  learn: ["var(--info)", "var(--info-200)", "var(--info-300)"],
  code: ["var(--violet-100)", "var(--violet-200)", "var(--violet-300)"],
  ideas: ["var(--error)", "var(--error-200)", "var(--error-300)"],
  career: ["var(--primary)", "var(--primary-200)", "var(--primary-300)"],
  recent: ["var(--primary)", "var(--primary-200)", "var(--primary-300)"],
  spark: ["var(--violet-100)", "var(--violet-200)", "var(--violet-300)"],
  interview: ["var(--warning)", "var(--warning-200)", "var(--warning-300)"],
  voice: ["var(--violet-100)", "var(--violet-200)", "var(--violet-300)"],
  search: ["var(--teal-100)", "var(--teal-200)", "var(--teal-300)"],
  history: ["var(--primary)", "var(--primary-200)", "var(--primary-300)"],
  projects: ["var(--warning)", "var(--warning-200)", "var(--warning-300)"],
  prompts: ["var(--violet-100)", "var(--violet-200)", "var(--violet-300)"],
  documents: ["var(--info)", "var(--info-200)", "var(--info-300)"],
  empty: ["var(--secondary)", "var(--secondary-200)", "var(--secondary-300)"],
};

export function Art({ kind, className }: { kind: ArtKind; className?: string }) {
  const id = useId().replace(/:/g, "");
  const [c, mid, soft] = palette[kind];
  const g = `g${id}`, s = `s${id}`;
  const defs = <defs>
    <linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={mid} /><stop offset="1" stopColor={c} /></linearGradient>
    <radialGradient id={s} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor={soft} /><stop offset="1" stopColor={soft} stopOpacity="0" /></radialGradient>
  </defs>;
  const halo = <circle cx="60" cy="42" r="40" fill={`url(#${s})`} />;
  const common = { className, viewBox: "0 0 120 84", fill: "none", "aria-hidden": true, focusable: false } as const;
  switch (kind) {
    case "explore": return <svg {...common}>{defs}{halo}
      <ellipse cx="60" cy="44" rx="38" ry="12" stroke={mid} strokeWidth="1.5" strokeDasharray="3 4" transform="rotate(-14 60 44)" />
      <circle cx="60" cy="44" r="20" fill={`url(#${g})`} />
      <path d="M44 38c6 3 10-2 16 1s6 8 14 5M46 52c5-2 9 2 14 0" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M86 18c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" fill="#fff" stroke={c} strokeWidth="1.6" /><circle cx="86" cy="27" r="3" fill={c} />
      <circle cx="24" cy="62" r="3" fill={mid} /><path d="M30 20l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill={c} />
    </svg>;
    case "write": return <svg {...common}>{defs}{halo}
      <rect x="30" y="14" width="46" height="58" rx="6" fill="#fff" stroke={mid} strokeWidth="1.5" transform="rotate(-6 53 43)" />
      <g stroke={mid} strokeWidth="2.4" strokeLinecap="round" transform="rotate(-6 53 43)"><path d="M38 28h28M38 36h30M38 44h22M38 52h26" /></g>
      <path d="M72 62l22-30 7 5-22 30-9 3z" fill={`url(#${g})`} /><path d="M94 32l3-4 7 5-3 4z" fill={c} />
      <path d="M22 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={c} /><circle cx="98" cy="68" r="3" fill={mid} />
    </svg>;
    case "learn": return <svg {...common}>{defs}{halo}
      <path d="M60 36c-9-6-20-7-30-5v34c10-2 21-1 30 5 9-6 20-7 30-5V31c-10-2-21-1-30 5z" fill="#fff" stroke={mid} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M60 36v34" stroke={mid} strokeWidth="1.6" /><path d="M36 42c6-1 12 0 17 2M36 50c6-1 12 0 17 2M67 44c5-2 11-3 17-2M67 52c5-2 11-3 17-2" stroke={mid} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="16" r="9" fill={`url(#${g})`} /><path d="M57 25h6" stroke={c} strokeWidth="2" strokeLinecap="round" />
      <path d="M46 10l-4-3M74 10l4-3M44 18h-5M76 18h5" stroke={c} strokeWidth="1.6" strokeLinecap="round" />
    </svg>;
    case "code": return <svg {...common}>{defs}{halo}
      <rect x="20" y="16" width="80" height="54" rx="9" fill="#fff" stroke={mid} strokeWidth="1.5" />
      <path d="M20 26h80" stroke={mid} strokeWidth="1.5" /><circle cx="28" cy="21" r="2" fill="var(--error)" /><circle cx="35" cy="21" r="2" fill="var(--warning)" /><circle cx="42" cy="21" r="2" fill="var(--success)" />
      <path d="M46 38l-9 9 9 9M74 38l9 9-9 9" stroke={`url(#${g})`} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /><path d="M64 34l-8 26" stroke={c} strokeWidth="3" strokeLinecap="round" />
      <path d="M104 60l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill={c} />
    </svg>;
    case "ideas": return <svg {...common}>{defs}{halo}
      <path d="M60 14c-12 0-21 9-21 20 0 8 4 13 9 17 2 2 3 4 3 7h18c0-3 1-5 3-7 5-4 9-9 9-17 0-11-9-20-21-20z" fill={`url(#${g})`} />
      <rect x="51" y="61" width="18" height="5" rx="2.5" fill={mid} /><rect x="54" y="68" width="12" height="4" rx="2" fill={mid} />
      <path d="M53 36c2-5 6-8 11-8" stroke="#fff" strokeOpacity=".75" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="26" cy="30" r="6" fill="#fff" stroke={mid} strokeWidth="1.5" /><rect x="88" y="48" width="12" height="12" rx="3" fill="#fff" stroke={mid} strokeWidth="1.5" transform="rotate(18 94 54)" />
      <path d="M92 18l2 4 4 2-4 2-2 4-2-4-4-2 4-2zM26 58l1.5 3 3 1.5-3 1.5L26 67l-1.5-3-3-1.5 3-1.5z" fill={c} />
    </svg>;
    case "career": return <svg {...common}>{defs}{halo}
      <rect x="22" y="34" width="46" height="34" rx="7" fill={`url(#${g})`} /><path d="M37 34v-5a4 4 0 014-4h8a4 4 0 014 4v5" stroke={c} strokeWidth="2.4" />
      <path d="M22 46h46" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" /><rect x="41" y="43" width="8" height="7" rx="2" fill="#fff" />
      <g fill="#fff" stroke={mid} strokeWidth="1.5"><rect x="76" y="50" width="8" height="18" rx="2" /><rect x="88" y="40" width="8" height="28" rx="2" /><rect x="100" y="28" width="8" height="40" rx="2" /></g>
      <path d="M74 38l14-10 8 6 14-14m0 0h-7m7 0v7" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>;
    case "recent": return <svg {...common}>{defs}{halo}
      <rect x="24" y="18" width="52" height="30" rx="12" fill="#fff" stroke={mid} strokeWidth="1.5" /><path d="M36 30h28M36 37h18" stroke={mid} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="46" y="40" width="52" height="28" rx="12" fill={`url(#${g})`} /><circle cx="60" cy="54" r="2.6" fill="#fff" /><circle cx="70" cy="54" r="2.6" fill="#fff" /><circle cx="80" cy="54" r="2.6" fill="#fff" />
    </svg>;
    case "spark": return <svg {...common}>{defs}{halo}
      <path d="M60 10c2 14 10 22 24 24-14 2-22 10-24 24-2-14-10-22-24-24 14-2 22-10 24-24z" fill={`url(#${g})`} />
      <circle cx="60" cy="34" r="30" stroke={mid} strokeWidth="1.4" strokeDasharray="2 5" /><circle cx="90" cy="20" r="4" fill={mid} /><circle cx="28" cy="58" r="3" fill={c} />
      <path d="M92 60l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill={c} />
    </svg>;
    case "interview": return <svg {...common}>{defs}{halo}
      <rect x="30" y="16" width="60" height="54" rx="9" fill="#fff" stroke={mid} strokeWidth="1.5" /><rect x="30" y="16" width="60" height="14" rx="7" fill={`url(#${g})`} />
      <path d="M44 12v8M76 12v8" stroke={c} strokeWidth="2.4" strokeLinecap="round" /><g fill={mid}><circle cx="44" cy="42" r="3" /><circle cx="56" cy="42" r="3" /><circle cx="68" cy="42" r="3" /><circle cx="44" cy="56" r="3" /></g>
      <circle cx="76" cy="56" r="8" fill={c} /><path d="M72 56l3 3 5-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>;
    case "voice": return <svg {...common}>{defs}{halo}
      <circle cx="60" cy="42" r="24" fill={`url(#${g})`} /><g stroke="#fff" strokeWidth="3" strokeLinecap="round"><path d="M48 38v8M54 32v20M60 28v28M66 34v16M72 39v6" /></g>
      <circle cx="60" cy="42" r="32" stroke={mid} strokeWidth="1.4" /><circle cx="60" cy="42" r="39" stroke={mid} strokeOpacity=".5" strokeWidth="1.2" />
    </svg>;
    case "search": return <svg {...common}>{defs}{halo}
      <rect x="16" y="20" width="44" height="12" rx="6" fill="#fff" stroke={mid} strokeWidth="1.4" /><rect x="22" y="38" width="34" height="10" rx="5" fill="#fff" stroke={mid} strokeWidth="1.4" /><rect x="18" y="54" width="40" height="10" rx="5" fill="#fff" stroke={mid} strokeWidth="1.4" />
      <circle cx="78" cy="38" r="17" fill="#fff" stroke={`url(#${g})`} strokeWidth="5" /><path d="M90 51l13 13" stroke={c} strokeWidth="6" strokeLinecap="round" />
      <path d="M71 33c2-4 6-6 10-5" stroke={mid} strokeWidth="2.4" strokeLinecap="round" /><path d="M102 16l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill={c} />
    </svg>;
    case "history": return <svg {...common}>{defs}{halo}
      <circle cx="52" cy="44" r="26" fill="#fff" stroke={`url(#${g})`} strokeWidth="4" /><path d="M52 30v15l10 6" stroke={c} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 30a32 32 0 018-10" stroke={mid} strokeWidth="2.4" strokeLinecap="round" /><path d="M24 18l6 2-2 6" stroke={mid} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="78" y="18" width="30" height="16" rx="8" fill={`url(#${g})`} /><rect x="82" y="44" width="26" height="14" rx="7" fill="#fff" stroke={mid} strokeWidth="1.4" /><circle cx="89" cy="51" r="1.8" fill={mid} /><circle cx="95" cy="51" r="1.8" fill={mid} /><circle cx="101" cy="51" r="1.8" fill={mid} />
    </svg>;
    case "projects": return <svg {...common}>{defs}{halo}
      <path d="M26 30h18l5 6h34a5 5 0 015 5v26a5 5 0 01-5 5H26a5 5 0 01-5-5V35a5 5 0 015-5z" fill={mid} opacity=".6" transform="translate(10 -8)" />
      <path d="M22 34h20l6 7h40a5 5 0 015 5v22a5 5 0 01-5 5H22a5 5 0 01-5-5V39a5 5 0 015-5z" fill={`url(#${g})`} />
      <rect x="30" y="50" width="26" height="4" rx="2" fill="#fff" opacity=".8" /><rect x="30" y="58" width="16" height="4" rx="2" fill="#fff" opacity=".6" />
      <circle cx="96" cy="22" r="9" fill="#fff" stroke={c} strokeWidth="1.6" /><path d="M92 22l3 3 5-6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>;
    case "prompts": return <svg {...common}>{defs}{halo}
      <rect x="22" y="22" width="44" height="50" rx="8" fill="#fff" stroke={mid} strokeWidth="1.4" transform="rotate(-10 44 47)" />
      <rect x="44" y="14" width="46" height="54" rx="9" fill="#fff" stroke={mid} strokeWidth="1.5" />
      <rect x="44" y="14" width="46" height="16" rx="8" fill={`url(#${g})`} /><path d="M52 40h30M52 48h22M52 56h26" stroke={mid} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M96 52l3.5 7 7.5 1-5.5 5 1.5 7.5-7-3.6-7 3.6 1.5-7.5-5.5-5 7.5-1z" fill={c} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>;
    case "documents": return <svg {...common}>{defs}{halo}
      <path d="M30 20h26l14 14v36a5 5 0 01-5 5H30a5 5 0 01-5-5V25a5 5 0 015-5z" fill="#fff" stroke={mid} strokeWidth="1.5" transform="rotate(-8 47 47)" />
      <path d="M50 14h28l16 16v40a5 5 0 01-5 5H50a5 5 0 01-5-5V19a5 5 0 015-5z" fill="#fff" stroke={mid} strokeWidth="1.5" /><path d="M78 14v12a4 4 0 004 4h12" fill={soft} stroke={mid} strokeWidth="1.5" />
      <rect x="52" y="40" width="24" height="10" rx="3" fill={`url(#${g})`} /><path d="M54 58h30M54 64h20" stroke={mid} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M18 56l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill={c} />
    </svg>;
    case "empty": return <svg {...common}>{defs}{halo}
      <circle cx="54" cy="40" r="18" fill="#fff" stroke={mid} strokeWidth="2" /><path d="M67 53l14 14" stroke={`url(#${g})`} strokeWidth="5" strokeLinecap="round" />
      <path d="M46 40h16" stroke={mid} strokeWidth="2.4" strokeLinecap="round" />
    </svg>;
  }
}

/* The living backdrop: aurora light, a knowledge constellation and floating shapes. */
export function Backdrop() {
  const nodes: [number, number][] = [[80, 120], [170, 70], [260, 140], [350, 90], [440, 150], [980, 110], [1070, 60], [1150, 140], [1240, 80], [1010, 210], [130, 230]];
  const links: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 10], [10, 2], [5, 6], [6, 7], [7, 8], [5, 9], [9, 7]];
  return <div className="an-backdrop" aria-hidden="true">
    <i className="an-blob an-blob-1" /><i className="an-blob an-blob-2" /><i className="an-blob an-blob-3" />
    <div className="an-dots" />
    <svg className="an-constellation" viewBox="0 0 1320 300" preserveAspectRatio="xMidYMin slice">
      <g stroke="var(--primary-200)" strokeOpacity=".35" strokeWidth="1" strokeDasharray="2 4">{links.map(([a, b]) => <line key={a + "-" + b} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} />)}</g>
      {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 2.5 : 4} fill={i % 2 ? "var(--violet-200)" : "var(--primary-200)"} className={i % 4 === 0 ? "an-twinkle" : undefined} />)}
    </svg>
    <svg className="an-shape an-shape-ring" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" stroke="var(--violet-200)" strokeWidth="6" fill="none" /></svg>
    <svg className="an-shape an-shape-plus" viewBox="0 0 40 40"><path d="M20 6v28M6 20h28" stroke="var(--warning-200)" strokeWidth="7" strokeLinecap="round" /></svg>
    <svg className="an-shape an-shape-tri" viewBox="0 0 40 40"><path d="M20 6l15 26H5z" fill="var(--teal-200)" /></svg>
    <svg className="an-shape an-shape-squiggle" viewBox="0 0 90 30"><path d="M4 18c8-12 16-12 24 0s16 12 24 0 16-12 24 0" stroke="var(--info-200)" strokeWidth="5" strokeLinecap="round" fill="none" /></svg>
    <svg className="an-shape an-shape-pill" viewBox="0 0 60 30"><rect x="3" y="3" width="54" height="24" rx="12" fill="var(--error-200)" fillOpacity=".7" /></svg>
    <svg className="an-shape an-shape-half" viewBox="0 0 60 32"><path d="M2 30a28 28 0 0156 0z" fill="var(--primary-300)" /></svg>
  </div>;
}
